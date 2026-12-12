import { NextResponse } from 'next/server'
import { listClients } from '@/lib/db'
import { route } from '@/lib/http'
import { ensureSeeded } from '@/lib/seed'

export const dynamic = 'force-dynamic'

export const GET = route(async () => {
  await ensureSeeded()
  return NextResponse.json({ clients: await listClients() })
})
