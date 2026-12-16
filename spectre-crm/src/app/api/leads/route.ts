import { NextResponse } from 'next/server'
import { createLead, listLeads } from '@/lib/db'
import { readJson, rateLimit, requirePublicWrites, route } from '@/lib/http'
import { LeadCreateSchema, ListQuerySchema } from '@/lib/schemas'
import { ensureSeeded } from '@/lib/seed'

export const dynamic = 'force-dynamic'

export const GET = route(async (req) => {
  const query = ListQuerySchema.parse(Object.fromEntries(req.nextUrl.searchParams))
  await ensureSeeded()
  return NextResponse.json({ leads: await listLeads(query) })
})

export const POST = route(async (req) => {
  requirePublicWrites()
  await rateLimit(req, 'lead-create', 20, '60 s')
  const input = LeadCreateSchema.parse(await readJson(req))
  const { lead } = await createLead(input, {
    onDuplicate: 'reject',
    agent: 'CRM',
    message: `**${input.name.replace(/\*+/g, '')}** added manually`,
  })
  return NextResponse.json({ success: true, lead }, { status: 201 })
})
