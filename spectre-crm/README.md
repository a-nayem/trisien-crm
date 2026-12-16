# Spectre CRM

Custom agentic lead pipeline CRM for Spectre Flow. Built with Next.js 14, Upstash Redis and n8n.

## Stack

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS, SWR for data fetching
- **Database**: Upstash Redis (serverless, REST based, free tier is enough for the demo)
- **Automation bridge**: n8n webhooks
- **Hosting**: Vercel

## Pages

| Route | Description |
|-------|-------------|
| `/pipeline` | Kanban board: Inbound, Qualified, Proposal, Won. Drag to change stage |
| `/leads` | Full lead table with search and filters |
| `/leads/[id]` | Lead detail: AI score, stage progress, activity log, stage actions |
| `/clients` | Active builds, created automatically when a lead moves to Won |
| `/analytics` | Charts by market, package, funnel and score |

## API

| Route | Method | Auth | Description |
|-------|--------|------|-------------|
| `/api/webhook/lead` | POST | `x-webhook-secret` | n8n intake. Idempotent on email: a retry updates the existing lead |
| `/api/leads` | GET | none | List (`?stage=&limit=`). POST creates a lead but is disabled unless `ALLOW_PUBLIC_WRITES=true` |
| `/api/leads/[id]` | GET | none | Read one lead. PATCH and DELETE are disabled unless `ALLOW_PUBLIC_WRITES=true` |
| `/api/activities` | GET | none | Newest activity (`?lead_id=&limit=`) |
| `/api/clients` | GET | none | Clients |
| `/api/admin/seed` | POST | `x-admin-secret` | Wipe all `crm:*` keys and reload the demo dataset |
| `/api/health` | GET | none | Redis connectivity check |

All inputs are validated with zod. Errors come back as JSON with a status code and never include stack traces.

## Setup on Vercel

1. Deploy the `spectre-crm` folder to Vercel (set it as the Root Directory)
2. In the project go to **Storage**, create an **Upstash Redis** database and connect it. Vercel injects `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (the `KV_REST_API_*` names also work)
3. Add `N8N_WEBHOOK_SECRET` and `ADMIN_SECRET` in the project environment variables
4. Open the app. The first request on an empty database loads the demo leads automatically

Point n8n at `POST https://<your-app>/api/webhook/lead` with the header `x-webhook-secret`. Body:

```json
{
  "name": "Jane Smith",
  "email": "jane@company.com",
  "company": "Acme",
  "market": "CA",
  "package": "Growth",
  "source": "Form",
  "ai_score": 8.5,
  "notes": "optional"
}
```

## Local development

```bash
cd spectre-crm
npm install
cp .env.example .env.local   # fill in the Upstash values and secrets
npm run dev
```

Reset the demo data at any time:

```bash
curl -X POST https://<your-app>/api/admin/seed -H "x-admin-secret: $ADMIN_SECRET"
```

## Data model

Every key is prefixed `crm:` so a reset can never touch anything else in the database.

| Key | Type | Purpose |
|-----|------|---------|
| `crm:lead:{id}` | hash | Lead fields |
| `crm:leads` | sorted set | All lead ids, scored by creation time |
| `crm:leads:stage:{Stage}` | sorted set | Lead ids per stage, so stage filters need no scan |
| `crm:lead:email:{email}` | string | Email to lead id. Enforces uniqueness and makes the webhook idempotent |
| `crm:act:{id}` | hash | Activity entry, expires after 30 days |
| `crm:acts` | sorted set | Newest 200 activity ids |
| `crm:acts:lead:{id}` | sorted set | Activity ids for one lead |
| `crm:client:{id}` | hash | Client, created once when a lead is Won |
| `crm:clients` | sorted set | Client ids |

Multi-key writes use `MULTI/EXEC`. Client creation uses `ZADD NX` so repeated Won moves cannot create duplicates.

## Sandbox mode (how visitors see it)

The shared demo data lives in Redis and is read-only for visitors. Anything a visitor does (add a lead, drag a card, move a lead to Won) is kept in their browser tab only, layered on top of the Redis data, and shows on every page until they reload. A reload resets to the original demo data. Nothing a visitor does is written to Redis, so the showcase can never be filled with junk.

Leads sent by n8n through the webhook are the exception: they are written to Redis and appear for everyone.

Code: `src/lib/store.tsx` (the in-memory overlay) and `src/lib/hooks.ts` (merges Redis data with the overlay).

## Notes and limits

- **Refresh**: the shared data is re-read every 30 seconds by default (paused when the tab is hidden, set `NEXT_PUBLIC_POLL_MS` to change it). This only matters for leads arriving through the webhook
- **No user auth.** The read endpoints are open, which is fine for a demo with fake data. Add auth before storing real client data
- **Rate limits** (per IP, sliding window): webhook 60 per minute, admin 5 (lead create, update and delete 20, 60 and 20 when writes are enabled). If Redis is unreachable the limiter fails open
- **Concurrency**: simultaneous stage moves on the same lead are last-write-wins and can briefly leave the stage index out of step with the lead hash. Acceptable at demo scale
- **Capacity**: the list endpoints load up to 500 leads in one pipelined round trip. Beyond that, paginate by score range
