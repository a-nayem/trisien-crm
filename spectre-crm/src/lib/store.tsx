'use client'

import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import type { Activity, Client, Lead } from './types'

/**
 * Per-visitor sandbox. Everything a visitor adds or changes lives here, in memory only,
 * layered on top of the shared demo data read from Redis. A page reload discards it,
 * and nothing a visitor does is ever written to the shared database.
 */
export type SandboxState = {
  leads: Lead[]
  patches: Record<string, Partial<Lead>>
  activities: Activity[]
  clients: Client[]
}

export type SandboxAction =
  | { type: 'add'; lead: Lead; activity: Activity }
  | { type: 'patch'; id: string; patch: Partial<Lead>; activities: Activity[]; client?: Client }

const empty: SandboxState = { leads: [], patches: {}, activities: [], clients: [] }

function reducer(state: SandboxState, action: SandboxAction): SandboxState {
  switch (action.type) {
    case 'add':
      return {
        ...state,
        leads: [action.lead, ...state.leads],
        activities: [action.activity, ...state.activities],
      }
    case 'patch':
      return {
        ...state,
        patches: { ...state.patches, [action.id]: { ...state.patches[action.id], ...action.patch } },
        activities: [...action.activities, ...state.activities],
        clients: action.client ? [action.client, ...state.clients] : state.clients,
      }
  }
}

const Ctx = createContext<{ state: SandboxState; dispatch: Dispatch<SandboxAction> } | null>(null)

export function SandboxProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, empty)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSandbox() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useSandbox must be used inside <SandboxProvider>')
  return ctx
}
