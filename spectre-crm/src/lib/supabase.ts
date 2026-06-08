import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Lead = {
  id: string
  created_at: string
  name: string
  email: string
  company: string
  market: 'CA' | 'DE' | 'AU'
  package: 'Starter' | 'Growth' | 'Infrastructure'
  stage: 'Inbound' | 'Qualified' | 'Proposal' | 'Won' | 'Lost'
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
  type: 'score' | 'stage_change' | 'booking' | 'proposal' | 'close' | 'webhook'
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
  status: 'building' | 'review' | 'delivered' | 'active'
  notes: string | null
}
