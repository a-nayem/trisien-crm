import { randomUUID } from 'crypto'
import { k, redis } from './redis'
import type { LeadCreateInput, LeadPatchInput } from './schemas'
import {
  PACKAGE_VALUE,
  type Activity,
  type ActivityType,
  type Client,
  type Lead,
  type Stage,
} from './types'

/*
 * Redis data model (all keys prefixed `crm:`)
 *
 *   crm:lead:{id}               hash   lead fields
 *   crm:leads                   zset   all lead ids, score = created_at ms
 *   crm:leads:stage:{Stage}     zset   lead ids per stage, score = created_at ms
 *   crm:lead:email:{email}      string email -> lead id (uniqueness + webhook idempotency)
 *   crm:act:{id}                hash   activity (30 day TTL)
 *   crm:acts                    zset   newest 200 activity ids
 *   crm:acts:lead:{leadId}      zset   activity ids for one lead
 *   crm:client:{leadId}         hash   client created when a lead is Won
 *   crm:clients                 zset   client ids
 */

export class NotFoundError extends Error {}
export class ConflictError extends Error {}

const ACTIVITY_TTL_SECONDS = 60 * 60 * 24 * 30
const GLOBAL_ACTIVITY_CAP = 200

type Hash = Record<string, string>

// ---------- serialization ----------

const str = (v: unknown) => (v === null || v === undefined ? '' : String(v))
const num = (v: string | undefined, fallback = 0) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}
const toHash = (o: object): Hash =>
  Object.fromEntries(Object.entries(o).map(([key, v]) => [key, str(v)]))

const toLead = (h: Hash | null): Lead | null =>
  !h || !h.id
    ? null
    : {
        id: h.id,
        created_at: h.created_at,
        name: h.name,
        email: h.email,
        company: h.company ?? '',
        market: h.market as Lead['market'],
        package: h.package as Lead['package'],
        stage: h.stage as Lead['stage'],
        ai_score: num(h.ai_score),
        source: h.source ?? '',
        notes: h.notes || null,
        call_booked_at: h.call_booked_at || null,
        value: num(h.value),
      }

const toActivity = (h: Hash | null): Activity | null =>
  !h || !h.id
    ? null
    : {
        id: h.id,
        created_at: h.created_at,
        lead_id: h.lead_id,
        type: h.type as ActivityType,
        message: h.message,
        agent: h.agent,
      }

const toClient = (h: Hash | null): Client | null =>
  !h || !h.id
    ? null
    : {
        id: h.id,
        lead_id: h.lead_id,
        name: h.name,
        email: h.email,
        company: h.company ?? '',
        market: h.market,
        package: h.package,
        value: num(h.value),
        build_start: h.build_start,
        build_days_total: num(h.build_days_total, 7),
        status: h.status as Client['status'],
        notes: h.notes || null,
      }

/** Names come from webhooks; strip markdown bold markers so they can't forge formatting. */
const safe = (s: string) => s.replace(/\*+/g, '')
const ts = (iso: string) => Date.parse(iso)

// ---------- low-level writers (also used by the seeder) ----------

async function writeLead(lead: Lead) {
  const tx = redis().multi()
  tx.hset(k.lead(lead.id), toHash(lead))
  tx.zadd(k.leadsAll, { score: ts(lead.created_at), member: lead.id })
  tx.zadd(k.leadsByStage(lead.stage), { score: ts(lead.created_at), member: lead.id })
  await tx.exec()
}

async function writeActivity(a: Activity) {
  const tx = redis().multi()
  tx.hset(k.activity(a.id), toHash(a))
  tx.expire(k.activity(a.id), ACTIVITY_TTL_SECONDS)
  tx.zadd(k.activitiesAll, { score: ts(a.created_at), member: a.id })
  tx.zadd(k.activitiesByLead(a.lead_id), { score: ts(a.created_at), member: a.id })
  tx.zremrangebyrank(k.activitiesAll, 0, -(GLOBAL_ACTIVITY_CAP + 1))
  await tx.exec()
}

async function writeClient(c: Client) {
  const tx = redis().multi()
  tx.hset(k.client(c.id), toHash(c))
  tx.zadd(k.clientsAll, { score: ts(c.build_start), member: c.id })
  await tx.exec()
}

export async function logActivity(leadId: string, type: ActivityType, message: string, agent: string) {
  const a: Activity = {
    id: randomUUID(),
    created_at: new Date().toISOString(),
    lead_id: leadId,
    type,
    message,
    agent,
  }
  await writeActivity(a)
  return a
}

// ---------- leads ----------

export async function getLead(id: string): Promise<Lead | null> {
  return toLead(await redis().hgetall<Hash>(k.lead(id)))
}

async function loadHashes<T>(keys: string[], parse: (h: Hash | null) => T | null): Promise<T[]> {
  if (keys.length === 0) return []
  const p = redis().pipeline()
  keys.forEach((key) => p.hgetall(key))
  const rows = await p.exec<(Hash | null)[]>()
  return rows.map(parse).filter((x): x is T => x !== null)
}

export async function listLeads(opts: { stage?: Stage; limit?: number } = {}): Promise<Lead[]> {
  const { stage, limit = 200 } = opts
  const key = stage ? k.leadsByStage(stage) : k.leadsAll
  const ids = await redis().zrange<string[]>(key, 0, limit - 1, { rev: true })
  return loadHashes(ids.map(k.lead), toLead)
}

type CreateOpts = {
  /** 'reject' -> ConflictError on a known email (manual add). 'update' -> merge into it (webhook retries). */
  onDuplicate: 'reject' | 'update'
  agent: string
  message?: string
}

export async function createLead(
  input: LeadCreateInput,
  opts: CreateOpts,
  attempt = 0,
): Promise<{ lead: Lead; created: boolean }> {
  const r = redis()
  const id = randomUUID()
  const claimed = await r.set(k.leadByEmail(input.email), id, { nx: true })

  if (!claimed) {
    if (opts.onDuplicate === 'reject') throw new ConflictError('A lead with this email already exists')
    const existingId = await r.get<string>(k.leadByEmail(input.email))
    const existing = existingId ? await getLead(existingId) : null
    if (!existing) {
      // Orphaned email key (a previous write failed midway): clear it and retry once
      await r.del(k.leadByEmail(input.email))
      if (attempt > 0) throw new Error('Could not claim email key')
      return createLead(input, opts, attempt + 1)
    }
    const patch: LeadPatchInput = {}
    if (input.ai_score > 0) patch.ai_score = input.ai_score
    if (input.notes) patch.notes = input.notes
    const lead = Object.keys(patch).length ? ((await updateLead(existing.id, patch, opts.agent)) ?? existing) : existing
    await logActivity(existing.id, 'webhook', `**${safe(existing.name)}** re-submitted via ${safe(input.source)}`, opts.agent)
    return { lead, created: false }
  }

  const lead: Lead = {
    id,
    created_at: new Date().toISOString(),
    name: input.name,
    email: input.email,
    company: input.company,
    market: input.market,
    package: input.package,
    stage: 'Inbound',
    ai_score: input.ai_score,
    source: input.source,
    notes: input.notes,
    call_booked_at: null,
    value: PACKAGE_VALUE[input.package],
  }

  try {
    await writeLead(lead)
  } catch (e) {
    await r.del(k.leadByEmail(input.email)).catch(() => {})
    throw e
  }

  await logActivity(
    id,
    'webhook',
    opts.message ?? `**${safe(lead.name)}** entered pipeline via ${safe(lead.source)}`,
    opts.agent,
  )
  if (lead.ai_score > 0) {
    await logActivity(id, 'score', `**${safe(lead.name)}** scored ${lead.ai_score}/10 by AI agent`, 'Lead Intelligence Engine')
  }
  return { lead, created: true }
}

export async function updateLead(id: string, patch: LeadPatchInput, agent = 'CRM'): Promise<Lead | null> {
  const existing = await getLead(id)
  if (!existing) return null

  const updates: Hash = {}
  const next: Lead = { ...existing }
  if (patch.stage !== undefined) { next.stage = patch.stage; updates.stage = patch.stage }
  if (patch.ai_score !== undefined) { next.ai_score = patch.ai_score; updates.ai_score = String(patch.ai_score) }
  if (patch.notes !== undefined) { next.notes = patch.notes || null; updates.notes = patch.notes ?? '' }
  if (patch.call_booked_at !== undefined) {
    next.call_booked_at = patch.call_booked_at
    updates.call_booked_at = patch.call_booked_at ?? ''
  }
  if (Object.keys(updates).length === 0) return existing

  const stageChanged = next.stage !== existing.stage
  const tx = redis().multi()
  tx.hset(k.lead(id), updates)
  if (stageChanged) {
    tx.zrem(k.leadsByStage(existing.stage), id)
    tx.zadd(k.leadsByStage(next.stage), { score: ts(existing.created_at), member: id })
  }
  await tx.exec()

  const name = safe(existing.name)
  if (stageChanged) {
    await logActivity(id, 'stage_change', `**${name}** moved to ${next.stage}`, agent)
    if (next.stage === 'Won') {
      const added = await ensureClient(next)
      if (added) await logActivity(id, 'close', `**${name}** converted · ${next.package} build started`, 'Pipeline close')
    }
  }
  if (patch.ai_score !== undefined && patch.ai_score !== existing.ai_score) {
    await logActivity(id, 'score', `**${name}** scored ${patch.ai_score}/10`, agent)
  }
  if (patch.call_booked_at) {
    await logActivity(id, 'booking', `Discovery call booked with **${name}**`, agent)
  }
  return next
}

export async function deleteLead(id: string): Promise<boolean> {
  const r = redis()
  const lead = await getLead(id)
  if (!lead) return false
  const actIds = await r.zrange<string[]>(k.activitiesByLead(id), 0, -1)
  const tx = r.multi()
  tx.del(k.lead(id), k.leadByEmail(lead.email), k.activitiesByLead(id), ...actIds.map(k.activity))
  tx.zrem(k.leadsAll, id)
  tx.zrem(k.leadsByStage(lead.stage), id)
  if (actIds.length) tx.zrem(k.activitiesAll, ...(actIds as [string, ...string[]]))
  await tx.exec()
  return true
}

// ---------- activities ----------

export async function listActivities(opts: { leadId?: string; limit?: number } = {}): Promise<Activity[]> {
  const { leadId, limit = 20 } = opts
  const key = leadId ? k.activitiesByLead(leadId) : k.activitiesAll
  const ids = await redis().zrange<string[]>(key, 0, limit - 1, { rev: true })
  return loadHashes(ids.map(k.activity), toActivity)
}

// ---------- clients ----------

/** Idempotent: ZADD NX tells us atomically whether this call created the client. */
async function ensureClient(lead: Lead): Promise<boolean> {
  const buildStart = new Date().toISOString()
  const added = await redis().zadd(k.clientsAll, { nx: true }, { score: ts(buildStart), member: lead.id })
  if (!added) return false
  const client: Client = {
    id: lead.id,
    lead_id: lead.id,
    name: lead.name,
    email: lead.email,
    company: lead.company,
    market: lead.market,
    package: lead.package,
    value: lead.value,
    build_start: buildStart,
    build_days_total: 7,
    status: 'building',
    notes: lead.notes,
  }
  await redis().hset(k.client(client.id), toHash(client))
  return true
}

export async function listClients(): Promise<Client[]> {
  const ids = await redis().zrange<string[]>(k.clientsAll, 0, -1, { rev: true })
  return loadHashes(ids.map(k.client), toClient)
}

// ---------- ops ----------

export async function ping() {
  return (await redis().ping()) === 'PONG'
}

/** Deletes every `crm:*` key. Nothing outside the prefix is touched. */
export async function resetAll(): Promise<number> {
  const r = redis()
  let cursor: string | number = 0
  let removed = 0
  do {
    const [next, keys]: [string | number, string[]] = await r.scan(cursor, { match: k.prefix, count: 200 })
    cursor = next
    if (keys.length) removed += await r.del(...keys)
  } while (String(cursor) !== '0')
  return removed
}
