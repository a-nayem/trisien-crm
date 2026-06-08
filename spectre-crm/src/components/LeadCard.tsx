'use client'

import { Lead } from '@/lib/supabase'
import { scoreBg, scoreBorder, marketFlag, timeAgo } from '@/lib/utils'
import clsx from 'clsx'
import { useRouter } from 'next/navigation'

export default function LeadCard({ lead }: { lead: Lead }) {
  const router = useRouter()

  const barWidth = `${lead.ai_score * 10}%`
  const barColor = lead.ai_score >= 8 ? '#47ff8a' : lead.ai_score >= 6 ? '#ffb347' : '#ff4757'

  return (
    <div
      onClick={() => router.push(`/leads/${lead.id}`)}
      className={clsx(
        'bg-[#181818] border border-[#2a2a2a] border-l-2 rounded-md p-3 mb-2 cursor-pointer',
        'hover:border-[#333] hover:-translate-y-px transition-all fade-up',
        scoreBorder(lead.ai_score)
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-[13px] font-bold">{lead.name}</div>
          <div className="text-[11px] text-[#888] mt-0.5">{lead.company} · {lead.market}</div>
        </div>
        <span className={clsx('mono text-[11px] font-bold px-1.5 py-0.5 rounded', scoreBg(lead.ai_score))}>
          {lead.ai_score}/10
        </span>
      </div>

      <div className="flex gap-1.5 flex-wrap mb-2">
        <span className="text-[9px] mono px-1.5 py-0.5 rounded bg-[#4a9eff]/10 text-[#4a9eff] border border-[#4a9eff]/20">
          {marketFlag(lead.market)} {lead.market}
        </span>
        <span className="text-[9px] mono px-1.5 py-0.5 rounded bg-[#a855f7]/10 text-[#a855f7] border border-[#a855f7]/20">
          {lead.package}
        </span>
      </div>

      <div className="score-bar mb-2">
        <div className="score-bar-fill" style={{ width: barWidth, background: barColor }} />
      </div>

      <div className="mono text-[10px] text-[#555]">
        {lead.call_booked_at
          ? `Call booked · ${new Date(lead.call_booked_at).toLocaleDateString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}`
          : timeAgo(lead.created_at) + ' · via ' + lead.source
        }
      </div>
    </div>
  )
}
