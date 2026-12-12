import { NextResponse } from 'next/server'
import { z } from 'zod'
import { listActivities } from '@/lib/db'
import { route } from '@/lib/http'
import { ensureSeeded } from '@/lib/seed'

export const dynamic = 'force-dynamic'

const Query = z.object({
  lead_id: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const GET = route(async (req) => {
  const q = Query.parse(Object.fromEntries(req.nextUrl.searchParams))
  await ensureSeeded()
  return NextResponse.json({ activities: await listActivities({ leadId: q.lead_id, limit: q.limit }) })
})
