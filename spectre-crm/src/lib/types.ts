export const MARKETS = ['CA', 'DE', 'AU'] as const
export const PACKAGES = ['Starter', 'Growth', 'Infrastructure'] as const
export const STAGES = ['Inbound', 'Qualified', 'Proposal', 'Won', 'Lost'] as const
export const ACTIVITY_TYPES = ['score', 'stage_change', 'booking', 'proposal', 'close', 'webhook'] as const
export const CLIENT_STATUSES = ['building', 'review', 'delivered', 'active'] as const

export type Market = (typeof MARKETS)[number]
export type Package = (typeof PACKAGES)[number]
export type Stage = (typeof STAGES)[number]
export type ActivityType = (typeof ACTIVITY_TYPES)[number]
export type ClientStatus = (typeof CLIENT_STATUSES)[number]

export const PACKAGE_VALUE: Record<Package, number> = {
  Starter: 297,
  Growth: 997,
  Infrastructure: 2500,
}

export type Lead = {
  id: string
  created_at: string
  name: string
  email: string
  company: string
  market: Market
  package: Package
  stage: Stage
  ai_score: number
  source: string
  notes: string | null
  call_booked_at: string | null
  value: number
}

export type Activity = {
  id: string
  created_at: string
  lead_id: string
  type: ActivityType
  message: string
  agent: string
}

export type Client = {
  id: string
  lead_id: string
  name: string
  email: string
  company: string
  market: string
  package: string
  value: number
  build_start: string
  build_days_total: number
  status: ClientStatus
  notes: string | null
}
