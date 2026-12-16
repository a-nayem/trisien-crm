import { NextResponse } from 'next/server'
import { deleteLead, getLead, NotFoundError, updateLead } from '@/lib/db'
import { readJson, rateLimit, requirePublicWrites, route } from '@/lib/http'
import { LeadPatchSchema } from '@/lib/schemas'

export const dynamic = 'force-dynamic'

type Ctx = { params: { id: string } }

export const GET = route<Ctx>(async (_req, { params }) => {
  const lead = await getLead(params.id)
  if (!lead) throw new NotFoundError('Lead not found')
  return NextResponse.json({ lead })
})

export const PATCH = route<Ctx>(async (req, { params }) => {
  requirePublicWrites()
  await rateLimit(req, 'lead-update', 60, '60 s')
  const patch = LeadPatchSchema.parse(await readJson(req))
  const lead = await updateLead(params.id, patch)
  if (!lead) throw new NotFoundError('Lead not found')
  return NextResponse.json({ success: true, lead })
})

export const DELETE = route<Ctx>(async (req, { params }) => {
  requirePublicWrites()
  await rateLimit(req, 'lead-delete', 20, '60 s')
  if (!(await deleteLead(params.id))) throw new NotFoundError('Lead not found')
  return NextResponse.json({ success: true })
})
