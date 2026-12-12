import { NextResponse } from 'next/server'
import { ping } from '@/lib/db'
import { route } from '@/lib/http'

export const dynamic = 'force-dynamic'

export const GET = route(async () => {
  const t = Date.now()
  const ok = await ping()
  return NextResponse.json({ ok, redis_ms: Date.now() - t }, { status: ok ? 200 : 503 })
})
