# Spectre CRM

Custom agentic lead pipeline CRM for Spectre Flow. Built with Next.js 14, Supabase, and n8n.

## Stack

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Database**: Supabase (PostgreSQL + Realtime)
- **Automation bridge**: n8n webhooks
- **Hosting**: Vercel

## Pages

| Route | Description |
|-------|-------------|
| `/pipeline` | Kanban board — Inbound → Qualified → Proposal → Won |
| `/leads` | Full lead table with search + filters |
| `/leads/[id]` | Lead detail — AI score, stage progress, activity log |
| `/clients` | Active builds with progress tracking |
| `/analytics` | Pipeline charts — by market, package, funnel, score |

## API Routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/webhook/lead` | POST | Receives leads from n8n, writes to Supabase |
| `/api/leads/[id]` | PATCH | Update lead stage/score/notes |

## Deploy to Vercel

1. Push to GitHub
2. Import repo in Vercel
3. Set environment variables (see `.env.local.example`)
4. Deploy

## Supabase Setup

1. Create a new Supabase project
2. Go to SQL Editor → run `supabase-schema.sql`
3. Copy your project URL + anon key + service role key into `.env.local`

## n8n Webhook Integration

Point your n8n "HTTP Request" node at:

```
POST https://your-crm.vercel.app/api/webhook/lead
Headers:
  x-webhook-secret: your-secret
  Content-Type: application/json

Body:
{
  "name": "{{lead_name}}",
  "email": "{{lead_email}}",
  "company": "{{company}}",
  "market": "CA",
  "package": "Growth",
  "source": "Form",
  "ai_score": 8.5,
  "notes": "{{notes}}"
}
```

The CRM will auto-log the activity and it will appear in the live pipeline.

## Local Dev

```bash
npm install
cp .env.local.example .env.local
# fill in your Supabase keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)
