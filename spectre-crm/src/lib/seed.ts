import { randomUUID } from 'crypto'
import { k, redis } from './redis'
import * as db from './db'
import { PACKAGE_VALUE, type Activity, type ActivityType, type Lead } from './types'

const MIN = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000
const ago = (ms: number) => new Date(Date.now() - ms).toISOString()

type SeedLead = Omit<Lead, 'id' | 'created_at' | 'value'> & { ageMs: number }

const LEADS: SeedLead[] = [
  { ageMs: 2 * MIN, name: 'James Okafor', email: 'james@ecomstore.ca', company: 'EcomStore', market: 'CA', package: 'Growth', stage: 'Inbound', ai_score: 9, source: 'Form', notes: null, call_booked_at: null },
  { ageMs: 18 * MIN, name: 'Priya Mehta', email: 'priya@coach.au', company: 'Coaching Studio', market: 'AU', package: 'Starter', stage: 'Inbound', ai_score: 6, source: 'Form', notes: null, call_booked_at: null },
  { ageMs: 60 * MIN, name: 'Felix Wagner', email: 'felix@wagnerco.de', company: 'Wagner Co.', market: 'DE', package: 'Infrastructure', stage: 'Inbound', ai_score: 8, source: 'WhatsApp', notes: null, call_booked_at: null },
  { ageMs: 3 * HOUR, name: 'Sara Lindqvist', email: 'sara@realty.ca', company: 'Realty Group', market: 'CA', package: 'Growth', stage: 'Qualified', ai_score: 9, source: 'Form', notes: 'Call booked Thu 3pm', call_booked_at: new Date(Date.now() + 2 * DAY).toISOString() },
  { ageMs: 5 * HOUR, name: 'Tariq Hassan', email: 'tariq@recr.au', company: 'Recruit AU', market: 'AU', package: 'Growth', stage: 'Qualified', ai_score: 7, source: 'Form', notes: null, call_booked_at: null },
  { ageMs: 2 * DAY, name: 'Mei Lin', email: 'mei@studypath.ca', company: 'StudyPath', market: 'CA', package: 'Growth', stage: 'Proposal', ai_score: 10, source: 'Form', notes: 'Proposal sent', call_booked_at: null },
  { ageMs: 3 * DAY, name: 'Ahmad Karimi', email: 'ahmad@healthde.eu', company: 'Health Clinic Berlin', market: 'DE', package: 'Starter', stage: 'Won', ai_score: 8.5, source: 'Cal.com', notes: 'Build in progress', call_booked_at: null },
]

// [lead index, type, message, agent, age]
const ACTIVITIES: [number, ActivityType, string, string, number][] = [
  [0, 'score', '**James Okafor** scored 9/10 by AI agent', 'Lead Intelligence Engine', 2 * MIN],
  [2, 'webhook', '**Felix Wagner** entered pipeline via WhatsApp trigger', 'n8n webhook', 60 * MIN],
  [3, 'booking', 'Booking confirmation sent to **Sara Lindqvist**', 'AI Booking Agent', 3 * HOUR],
  [5, 'proposal', 'Proposal auto-drafted for **Mei Lin** · $997 Growth', 'AI agent', 2 * DAY],
  [6, 'close', '**Ahmad Karimi** converted · Starter build started', 'Pipeline close', 3 * DAY],
]

/** Writes the demo dataset. Uses the same key schema as the app; timestamps are relative to now. */
export async function seedDemoData() {
  const r = redis()
  const leads: Lead[] = LEADS.map(({ ageMs, ...l }) => ({
    ...l,
    id: randomUUID(),
    created_at: ago(ageMs),
    value: PACKAGE_VALUE[l.package],
  }))

  for (const lead of leads) {
    const tx = r.multi()
    tx.hset(k.lead(lead.id), Object.fromEntries(Object.entries(lead).map(([key, v]) => [key, v === null ? '' : String(v)])))
    tx.set(k.leadByEmail(lead.email), lead.id)
    tx.zadd(k.leadsAll, { score: Date.parse(lead.created_at), member: lead.id })
    tx.zadd(k.leadsByStage(lead.stage), { score: Date.parse(lead.created_at), member: lead.id })
    await tx.exec()
  }

  for (const [i, type, message, agent, age] of ACTIVITIES) {
    const a: Activity = { id: randomUUID(), created_at: ago(age), lead_id: leads[i].id, type, message, agent }
    const tx = r.multi()
    tx.hset(k.activity(a.id), a as unknown as Record<string, string>)
    tx.expire(k.activity(a.id), 60 * 60 * 24 * 30)
    tx.zadd(k.activitiesAll, { score: Date.parse(a.created_at), member: a.id })
    tx.zadd(k.activitiesByLead(a.lead_id), { score: Date.parse(a.created_at), member: a.id })
    await tx.exec()
  }

  const won = leads[6]
  const buildStart = ago(3 * DAY)
  await r.zadd(k.clientsAll, { score: Date.parse(buildStart), member: won.id })
  await r.hset(k.client(won.id), {
    id: won.id, lead_id: won.id, name: won.name, email: won.email, company: won.company,
    market: won.market, package: won.package, value: String(won.value), build_start: buildStart,
    build_days_total: '7', status: 'building', notes: 'GDPR-native · Self-hosted n8n',
  })
}

let checked = false

/**
 * First request against an empty database seeds the demo data (set DEMO_AUTOSEED=false to disable).
 * SET NX makes exactly one instance the seeder, so concurrent cold starts can't double-seed.
 */
export async function ensureSeeded() {
  if (checked || process.env.DEMO_AUTOSEED === 'false') return
  const r = redis()
  const won = await r.set(k.seeded, '1', { nx: true })
  if (won) {
    try {
      await seedDemoData()
    } catch (e) {
      await r.del(k.seeded).catch(() => {})
      throw e
    }
  }
  checked = true
}

export async function resetAndSeed() {
  const removed = await db.resetAll()
  await redis().set(k.seeded, '1')
  await seedDemoData()
  return removed
}
