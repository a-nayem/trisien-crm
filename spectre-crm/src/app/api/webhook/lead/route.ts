import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Verify webhook secret
    const secret = req.headers.get('x-webhook-secret')
    if (secret !== process.env.N8N_WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, email, company, market, package: pkg, source, ai_score, notes } = body

    if (!name || !email) {
      return NextResponse.json({ error: 'name and email required' }, { status: 400 })
    }

    const value = pkg === 'Starter' ? 297 : pkg === 'Growth' ? 997 : 2500

    // Insert lead
    const { data: lead, error } = await supabase
      .from('leads')
      .insert({
        name, email, company, market: market || 'CA',
        package: pkg || 'Growth', source: source || 'n8n',
        stage: 'Inbound', ai_score: ai_score || 0,
        notes: notes || null, value
      })
      .select()
      .single()

    if (error) throw error

    // Log activity
    await supabase.from('activities').insert({
      lead_id: lead.id,
      type: 'webhook',
      message: `**${name}** entered pipeline via ${source || 'n8n webhook'}`,
      agent: 'n8n webhook'
    })

    // If AI score provided, log it
    if (ai_score) {
      await supabase.from('activities').insert({
        lead_id: lead.id,
        type: 'score',
        message: `**${name}** scored ${ai_score}/10 by AI agent`,
        agent: 'Lead Intelligence Engine'
      })
    }

    return NextResponse.json({ success: true, lead_id: lead.id })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
