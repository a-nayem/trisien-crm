import { NextResponse } from 'next/server'
import { rateLimit, requireSecret, route } from '@/lib/http'
import { resetAndSeed } from '@/lib/seed'

export const dynamic = 'force-dynamic'

/** POST with header `x-admin-secret`. Wipes every `crm:*` key and reloads the demo dataset. */
export const POST = route(async (req) => {
  await rateLimit(req, 'admin', 5, '60 s')
  requireSecret(req, 'x-admin-secret', 'ADMIN_SECRET')
  const removed = await resetAndSeed()
  return NextResponse.json({ success: true, removed })
})
