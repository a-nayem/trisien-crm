import { Lead, Activity, Client } from './supabase'

export const mockLeads: Lead[] = [
  { id: '1', created_at: new Date(Date.now() - 2 * 60000).toISOString(), name: 'James Okafor', email: 'james@ecomstore.ca', company: 'EcomStore', market: 'CA', package: 'Growth', stage: 'Inbound', ai_score: 9.0, source: 'Form', notes: null, call_booked_at: null, value: 997 },
  { id: '2', created_at: new Date(Date.now() - 18 * 60000).toISOString(), name: 'Priya Mehta', email: 'priya@coach.au', company: 'Coaching Studio', market: 'AU', package: 'Starter', stage: 'Inbound', ai_score: 6.0, source: 'Form', notes: null, call_booked_at: null, value: 297 },
  { id: '3', created_at: new Date(Date.now() - 60 * 60000).toISOString(), name: 'Felix Wagner', email: 'felix@wagnerco.de', company: 'Wagner Co.', market: 'DE', package: 'Infrastructure', stage: 'Inbound', ai_score: 8.0, source: 'WhatsApp', notes: null, call_booked_at: null, value: 2500 },
  { id: '4', created_at: new Date(Date.now() - 3 * 3600000).toISOString(), name: 'Sara Lindqvist', email: 'sara@realty.ca', company: 'Realty Group', market: 'CA', package: 'Growth', stage: 'Qualified', ai_score: 9.0, source: 'Form', notes: 'Call booked Thu 3pm', call_booked_at: new Date(Date.now() + 2 * 86400000).toISOString(), value: 997 },
  { id: '5', created_at: new Date(Date.now() - 5 * 3600000).toISOString(), name: 'Tariq Hassan', email: 'tariq@recr.au', company: 'Recruit AU', market: 'AU', package: 'Growth', stage: 'Qualified', ai_score: 7.0, source: 'Form', notes: null, call_booked_at: null, value: 997 },
  { id: '6', created_at: new Date(Date.now() - 2 * 86400000).toISOString(), name: 'Mei Lin', email: 'mei@studypath.ca', company: 'StudyPath', market: 'CA', package: 'Growth', stage: 'Proposal', ai_score: 10.0, source: 'Form', notes: 'Proposal sent', call_booked_at: null, value: 997 },
  { id: '7', created_at: new Date(Date.now() - 3 * 86400000).toISOString(), name: 'Ahmad Karimi', email: 'ahmad@healthde.eu', company: 'Health Clinic Berlin', market: 'DE', package: 'Starter', stage: 'Won', ai_score: 8.5, source: 'Cal.com', notes: 'Build in progress', call_booked_at: null, value: 297 },
]

export const mockActivities: Activity[] = [
  { id: '1', created_at: new Date(Date.now() - 2 * 60000).toISOString(), lead_id: '1', type: 'score', message: 'James Okafor scored 9/10 by AI agent', agent: 'Lead Intelligence Engine' },
  { id: '2', created_at: new Date(Date.now() - 60 * 60000).toISOString(), lead_id: '3', type: 'webhook', message: 'Felix Wagner entered pipeline via WhatsApp trigger', agent: 'n8n webhook' },
  { id: '3', created_at: new Date(Date.now() - 3 * 3600000).toISOString(), lead_id: '4', type: 'booking', message: 'Booking confirmation sent to Sara Lindqvist', agent: 'AI Booking Agent' },
  { id: '4', created_at: new Date(Date.now() - 2 * 86400000).toISOString(), lead_id: '6', type: 'proposal', message: 'Proposal auto-drafted for Mei Lin · $997 Growth', agent: 'AI agent' },
  { id: '5', created_at: new Date(Date.now() - 3 * 86400000).toISOString(), lead_id: '7', type: 'close', message: 'Ahmad Karimi converted · Starter build started', agent: 'Pipeline close' },
]

export const mockClients: Client[] = [
  { id: '1', lead_id: '7', name: 'Ahmad Karimi', email: 'ahmad@healthde.eu', company: 'Health Clinic Berlin', market: 'DE', package: 'Starter', value: 297, build_start: new Date(Date.now() - 3 * 86400000).toISOString(), build_days_total: 7, status: 'building', notes: 'GDPR-native · Self-hosted n8n' },
]
