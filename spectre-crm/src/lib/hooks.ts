'use client'

import useSWR, { mutate as globalMutate } from 'swr'
import type { Activity, Client, Lead, Stage } from './types'

type LeadsResponse = { leads: Lead[] }

const LEADS = '/api/leads'
const ACTIVITIES = '/api/activities?limit=20'
const CLIENTS = '/api/clients'
// Each poll costs ~20 Redis commands (the free tier allows 500K/month), so default to 15s.
// Override with NEXT_PUBLIC_POLL_MS (milliseconds). SWR pauses polling while the tab is hidden.
const POLL_MS = Number(process.env.NEXT_PUBLIC_POLL_MS) || 15000

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}

async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`)
  return json
}

// Polling replaces Supabase Realtime: cheap, works on serverless, and pauses when the tab is hidden.
const live = { refreshInterval: POLL_MS, keepPreviousData: true } as const

export function useLeads() {
  const { data, error, isLoading } = useSWR<LeadsResponse>(LEADS, fetcher, live)
  return { leads: data?.leads ?? [], error, isLoading }
}

export function useLead(id: string) {
  const { data, error, isLoading } = useSWR<{ lead: Lead }>(`/api/leads/${id}`, fetcher, live)
  return { lead: data?.lead, error, isLoading }
}

export function useActivities(leadId?: string) {
  const url = leadId ? `/api/activities?lead_id=${leadId}&limit=50` : ACTIVITIES
  const { data } = useSWR<{ activities: Activity[] }>(url, fetcher, live)
  return { activities: data?.activities ?? [] }
}

export function useClients() {
  const { data, error, isLoading } = useSWR<{ clients: Client[] }>(CLIENTS, fetcher, live)
  return { clients: data?.clients ?? [], error, isLoading }
}

/** Optimistic stage move: the card jumps immediately and rolls back if the server rejects it. */
export async function moveLead(id: string, stage: Stage) {
  await globalMutate<LeadsResponse>(
    LEADS,
    async (current) => {
      await send(`/api/leads/${id}`, 'PATCH', { stage })
      return current
    },
    {
      optimisticData: (current) => ({
        leads: (current?.leads ?? []).map((l) => (l.id === id ? { ...l, stage } : l)),
      }),
      rollbackOnError: true,
      populateCache: false,
      revalidate: true,
    },
  )
  void globalMutate(ACTIVITIES)
  void globalMutate(`/api/leads/${id}`)
  void globalMutate(CLIENTS)
}

export async function addLead(input: Record<string, unknown>) {
  await send(LEADS, 'POST', input)
  await Promise.all([globalMutate(LEADS), globalMutate(ACTIVITIES)])
}
