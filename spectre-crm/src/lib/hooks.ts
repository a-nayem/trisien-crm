'use client'

import { useCallback, useMemo } from 'react'
import useSWR from 'swr'
import { useSandbox } from './store'
import { PACKAGE_VALUE, MARKETS, PACKAGES, type Activity, type ActivityType, type Client, type Lead, type Stage } from './types'

/*
 * Data = shared demo baseline (Redis, via the API) + this visitor's in-memory sandbox changes.
 * Reads go to the API; writes stay in the browser and vanish on reload.
 */

const LEADS = '/api/leads'
const ACTIVITIES = '/api/activities?limit=20'
const CLIENTS = '/api/clients'

// Baseline refresh only matters for leads arriving via the n8n webhook, so poll slowly.
// Each poll costs ~20 Redis commands (free tier: 500K/month). Override with NEXT_PUBLIC_POLL_MS.
const POLL_MS = Number(process.env.NEXT_PUBLIC_POLL_MS) || 30000
const live = { refreshInterval: POLL_MS, keepPreviousData: true, revalidateOnFocus: false } as const

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}

const byNewest = <T extends { created_at: string }>(a: T, b: T) => Date.parse(b.created_at) - Date.parse(a.created_at)
const uid = () =>
  `local-${typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`
const clean = (s: string) => s.replace(/\*+/g, '')

function activity(leadId: string, type: ActivityType, message: string, agent: string): Activity {
  return { id: uid(), created_at: new Date().toISOString(), lead_id: leadId, type, message, agent }
}

export function useLeads() {
  const { data, error, isLoading } = useSWR<{ leads: Lead[] }>(LEADS, fetcher, live)
  const { state } = useSandbox()
  const leads = useMemo(
    () =>
      [...state.leads, ...(data?.leads ?? [])]
        .map((l) => ({ ...l, ...state.patches[l.id] }))
        .sort(byNewest),
    [data, state.leads, state.patches],
  )
  return { leads, error, isLoading }
}

export function useLead(id: string) {
  const { leads, error, isLoading } = useLeads()
  return { lead: leads.find((l) => l.id === id), error, isLoading }
}

export function useActivities(leadId?: string) {
  const { state } = useSandbox()
  const isLocal = !!leadId && leadId.startsWith('local-')
  // Lead pages fetch their own history once (no polling); local leads have none on the server
  const key = leadId ? (isLocal ? null : `/api/activities?lead_id=${leadId}&limit=50`) : ACTIVITIES
  const { data } = useSWR<{ activities: Activity[] }>(key, fetcher, leadId ? { revalidateOnFocus: false } : live)
  const activities = useMemo(
    () =>
      [...state.activities.filter((a) => !leadId || a.lead_id === leadId), ...(data?.activities ?? [])]
        .sort(byNewest)
        .slice(0, leadId ? 50 : 20),
    [data, state.activities, leadId],
  )
  return { activities }
}

export function useClients() {
  const { data, error, isLoading } = useSWR<{ clients: Client[] }>(CLIENTS, fetcher, live)
  const { state } = useSandbox()
  const clients = useMemo(() => [...state.clients, ...(data?.clients ?? [])], [data, state.clients])
  return { clients, error, isLoading }
}

export type NewLeadInput = {
  name: string
  email: string
  company?: string
  market?: string
  package?: string
  source?: string
  notes?: string
}

/** Sandbox writes. Synchronous, so drag-and-drop never flickers. Nothing here touches the server. */
export function useLeadActions() {
  const { dispatch } = useSandbox()
  const { leads } = useLeads()
  const { clients } = useClients()

  const addLead = useCallback(
    (input: NewLeadInput) => {
      const name = input.name.trim()
      const email = input.email.trim().toLowerCase()
      if (!name || !email) throw new Error('Name and email are required')
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email address')
      if (leads.some((l) => l.email.toLowerCase() === email)) throw new Error('A lead with this email already exists')

      const market = (MARKETS as readonly string[]).includes(input.market ?? '') ? (input.market as Lead['market']) : 'CA'
      const pkg = (PACKAGES as readonly string[]).includes(input.package ?? '') ? (input.package as Lead['package']) : 'Growth'
      const lead: Lead = {
        id: uid(),
        created_at: new Date().toISOString(),
        name,
        email,
        company: (input.company ?? '').trim(),
        market,
        package: pkg,
        stage: 'Inbound',
        ai_score: 0,
        source: input.source?.trim() || 'Form',
        notes: input.notes?.trim() || null,
        call_booked_at: null,
        value: PACKAGE_VALUE[pkg],
      }
      dispatch({
        type: 'add',
        lead,
        activity: activity(lead.id, 'webhook', `**${clean(name)}** added manually`, 'CRM'),
      })
    },
    [dispatch, leads],
  )

  const moveLead = useCallback(
    (id: string, stage: Stage) => {
      const lead = leads.find((l) => l.id === id)
      if (!lead || lead.stage === stage) return
      const name = clean(lead.name)
      const acts = [activity(id, 'stage_change', `**${name}** moved to ${stage}`, 'CRM')]
      let client: Client | undefined
      if (stage === 'Won' && !clients.some((c) => c.lead_id === id)) {
        client = {
          id: `local-client-${id}`,
          lead_id: id,
          name: lead.name,
          email: lead.email,
          company: lead.company,
          market: lead.market,
          package: lead.package,
          value: lead.value,
          build_start: new Date().toISOString(),
          build_days_total: 7,
          status: 'building',
          notes: lead.notes,
        }
        acts.unshift(activity(id, 'close', `**${name}** converted · ${lead.package} build started`, 'Pipeline close'))
      }
      dispatch({ type: 'patch', id, patch: { stage }, activities: acts, client })
    },
    [dispatch, leads, clients],
  )

  return { addLead, moveLead }
}
