import { createHash, timingSafeEqual } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { Ratelimit } from '@upstash/ratelimit'
import { ZodError } from 'zod'
import { ConflictError, NotFoundError } from './db'
import { ConfigError, limiterRedis } from './redis'

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

/** Wraps a route handler: consistent JSON errors, no stack traces or internals leaked to clients. */
export function route<C = unknown>(handler: (req: NextRequest, ctx: C) => Promise<NextResponse>) {
  return async (req: NextRequest, ctx: C): Promise<NextResponse> => {
    try {
      return await handler(req, ctx)
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status })
      if (e instanceof NotFoundError) return NextResponse.json({ error: e.message || 'Not found' }, { status: 404 })
      if (e instanceof ConflictError) return NextResponse.json({ error: e.message }, { status: 409 })
      if (e instanceof ZodError) {
        return NextResponse.json(
          { error: 'Invalid request', issues: e.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) },
          { status: 400 },
        )
      }
      if (e instanceof ConfigError) {
        console.error('[config]', e.message)
        return NextResponse.json({ error: 'Service not configured' }, { status: 503 })
      }
      console.error('[api]', req.method, req.nextUrl.pathname, e)
      return NextResponse.json({ error: 'Internal error' }, { status: 500 })
    }
  }
}

/**
 * The demo UI keeps visitor changes in the browser (see lib/store.tsx), so the lead write
 * endpoints are off unless ALLOW_PUBLIC_WRITES=true. The n8n webhook and admin routes stay
 * protected by their own secrets.
 */
export function requirePublicWrites() {
  if (process.env.ALLOW_PUBLIC_WRITES !== 'true') {
    throw new HttpError(403, 'Writes are disabled in demo mode. Use the webhook with its secret.')
  }
}

const MAX_BODY_BYTES = 32 * 1024

export async function readJson(req: NextRequest): Promise<unknown> {
  const declared = Number(req.headers.get('content-length') ?? 0)
  if (declared > MAX_BODY_BYTES) throw new HttpError(413, 'Payload too large')
  const text = await req.text()
  if (text.length > MAX_BODY_BYTES) throw new HttpError(413, 'Payload too large')
  try {
    return JSON.parse(text)
  } catch {
    throw new HttpError(400, 'Body must be valid JSON')
  }
}

/** Constant-time string comparison (hashing first makes the lengths equal). */
export function safeEqual(a: string, b: string) {
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

export function requireSecret(req: NextRequest, header: string, envName: string) {
  const expected = process.env[envName]
  if (!expected) throw new ConfigError(`${envName} is not set`)
  const given = req.headers.get(header) ?? ''
  if (!safeEqual(given, expected)) throw new HttpError(401, 'Unauthorized')
}

const clientIp = (req: NextRequest) =>
  req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'anon'

const limiters = new Map<string, Ratelimit>()

type Window = Parameters<typeof Ratelimit.slidingWindow>[1]

/** Sliding-window limit per IP. Fails open if Redis is unreachable so an outage can't lock everyone out. */
export async function rateLimit(req: NextRequest, bucket: string, max: number, window: Window) {
  let ok = true
  try {
    let limiter = limiters.get(bucket)
    if (!limiter) {
      limiter = new Ratelimit({
        redis: limiterRedis(),
        limiter: Ratelimit.slidingWindow(max, window),
        prefix: `crm:rl:${bucket}`,
      })
      limiters.set(bucket, limiter)
    }
    ok = (await limiter.limit(clientIp(req))).success
  } catch (e) {
    console.warn('[ratelimit] skipped:', (e as Error).message)
  }
  if (!ok) throw new HttpError(429, 'Too many requests')
}
