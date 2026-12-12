import { z } from 'zod'
import { MARKETS, PACKAGES, STAGES } from './types'

const round1 = (n: number) => Math.round(n * 10) / 10
const score = z.coerce.number().min(0).max(10).transform(round1)
const upper = (v: unknown) => (typeof v === 'string' ? v.trim().toUpperCase() : v)

export const LeadCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(120).default(''),
  market: z.preprocess(upper, z.enum(MARKETS)).default('CA'),
  package: z.enum(PACKAGES).default('Growth'),
  source: z.string().trim().min(1).max(40).default('Form'),
  ai_score: score.default(0),
  notes: z.string().trim().max(2000).nullish().transform((v) => v || null),
})
export type LeadCreateInput = z.infer<typeof LeadCreateSchema>

// n8n is the only caller of the webhook, so its default source differs
export const WebhookLeadSchema = LeadCreateSchema.extend({
  source: z.string().trim().min(1).max(40).default('n8n'),
})

export const LeadPatchSchema = z
  .object({
    stage: z.enum(STAGES).optional(),
    ai_score: score.optional(),
    notes: z.string().trim().max(2000).nullable().optional(),
    call_booked_at: z.string().datetime({ offset: true }).nullable().optional(),
  })
  .refine((o) => Object.values(o).some((v) => v !== undefined), {
    message: 'Provide at least one of: stage, ai_score, notes, call_booked_at',
  })
export type LeadPatchInput = z.infer<typeof LeadPatchSchema>

export const ListQuerySchema = z.object({
  stage: z.enum(STAGES).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(200),
})
