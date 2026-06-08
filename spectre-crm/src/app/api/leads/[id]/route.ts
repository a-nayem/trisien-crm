import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const { stage, ai_score, notes, call_booked_at } = body

    const updates: Record<string, unknown> = {}
    if (stage) updates.stage = stage
    if (ai_score !== undefined) updates.ai_score = ai_score
    if (notes !== undefined) updates.notes = notes
    if (call_booked_at !== undefined) updates.call_booked_at = call_booked_at

    const { data: lead, error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single()

    if (error) throw error

    // Log stage change
    if (stage) {
      await supabase.from('activities').insert({
        lead_id: params.id,
        type: 'stage_change',
        message: `**${lead.name}** moved to ${stage}`,
        agent: 'CRM'
      })
    }

    return NextResponse.json({ success: true, lead })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
