import { Redis } from '@upstash/redis'

export class ConfigError extends Error {}

// Vercel's Upstash integration exposes both naming schemes depending on how it was created
const url = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
const token = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN

let client: Redis | undefined

/**
 * Raw-string client: automatic JSON (de)serialization is off so a company called "123"
 * or a name of "true" is never silently turned into a number or boolean.
 */
export function redis(): Redis {
  if (!client) {
    const u = url()
    const t = token()
    if (!u || !t) {
      throw new ConfigError('Upstash Redis is not configured (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)')
    }
    client = new Redis({ url: u, token: t, automaticDeserialization: false })
  }
  return client
}

/** Separate default-config client: @upstash/ratelimit relies on automatic deserialization. */
let limiterClient: Redis | undefined
export function limiterRedis(): Redis {
  if (!limiterClient) {
    const u = url()
    const t = token()
    if (!u || !t) throw new ConfigError('Upstash Redis is not configured')
    limiterClient = new Redis({ url: u, token: t })
  }
  return limiterClient
}

// Every key lives under one prefix so a demo reset can never touch anything else
export const k = {
  lead: (id: string) => `crm:lead:${id}`,
  leadsAll: 'crm:leads',
  leadsByStage: (stage: string) => `crm:leads:stage:${stage}`,
  leadByEmail: (email: string) => `crm:lead:email:${email}`,
  activity: (id: string) => `crm:act:${id}`,
  activitiesAll: 'crm:acts',
  activitiesByLead: (leadId: string) => `crm:acts:lead:${leadId}`,
  client: (id: string) => `crm:client:${id}`,
  clientsAll: 'crm:clients',
  seeded: 'crm:meta:seeded',
  prefix: 'crm:*',
} as const
