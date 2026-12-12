import { NextResponse } from 'next/server'
import { createLead } from '@/lib/db'
import { readJson, rateLimit, requireSecret, route } from '@/lib/http'
import { WebhookLeadSchema } from '@/lib/schemas'

export const dynamic = 'force-dynamic'

/**
 * n8n -> CRM. Idempotent on email: a retry or duplicate submission updates the existing
 * lead instead of creating a second one.
 */
export const POST = route(async (req) => {
  // Limit first so a wrong-secret flood is throttled before it reaches anything else
  await rateLimit(req, 'webhook', 60, '60 s')
  requireSecret(req, 'x-webhook-secret', 'N8N_WEBHOOK_SECRET')

  const input = WebhookLeadSchema.parse(await readJson(req))
  const { lead, created } = await createLead(input, { onDuplicate: 'update', agent: 'n8n webhook' })
  return NextResponse.json({ success: true, lead_id: lead.id, created }, { status: created ? 201 : 200 })
})
