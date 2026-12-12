'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Topbar from '@/components/Topbar'
import Sidebar from '@/components/Sidebar'
import { moveLead, useActivities, useLead } from '@/lib/hooks'
import { Stage } from '@/lib/types'
import { marketFlag, scoreBg, stageColor, timeAgo } from '@/lib/utils'
import { ArrowLeft, Mail, Building2, Globe, Package, Calendar } from 'lucide-react'

export default function LeadDetailPage() {
  const params = useParams()
  const id = String(params.id)
  const router = useRouter()
  const { lead, isLoading } = useLead(id)
  const { activities } = useActivities(id)
  const [busy, setBusy] = useState(false)

  async function go(stage: Stage) {
    setBusy(true)
    try { await moveLead(id, stage) } catch (e) { console.error(e) } finally { setBusy(false) }
  }

  if (!lead) return (
    <>
      <Topbar />
      <div className="flex h-[calc(100vh-57px)]">
        <Sidebar />
        <main className="flex-1 p-6 bg-[#0a0a0a] flex items-center justify-center">
          <div className="text-[#555] mono">{isLoading ? 'Loading...' : 'Lead not found'}</div>
        </main>
      </div>
    </>
  )

  const barW = `${lead.ai_score * 10}%`
  const barC = lead.ai_score >= 8 ? '#47ff8a' : lead.ai_score >= 6 ? '#ffb347' : '#ff4757'

  const stages: Array<typeof lead.stage> = ['Inbound','Qualified','Proposal','Won']
  const stageIdx = stages.indexOf(lead.stage)

  return (
    <>
      <Topbar />
      <div className="flex h-[calc(100vh-57px)]">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 bg-[#0a0a0a]">

          {/* Back */}
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[#555] hover:text-[#f0f0f0] transition-colors mb-6 mono text-[11px]">
            <ArrowLeft size={13} /> Back to leads
          </button>

          <div className="grid grid-cols-[1fr_340px] gap-5">
            <div className="space-y-4">

              {/* Lead header card */}
              <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#e8ff47]/10 border border-[#e8ff47]/20 flex items-center justify-center text-[14px] font-bold text-[#e8ff47]">
                      {lead.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h1 className="text-[18px] font-extrabold">{lead.name}</h1>
                      <div className="text-[12px] text-[#888] mt-0.5">{lead.company} · {marketFlag(lead.market)} {lead.market}</div>
                    </div>
                  </div>
                  <span className={`mono text-[11px] font-bold px-2.5 py-1 rounded ${stageColor(lead.stage)}`}>
                    {lead.stage}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-[12px] text-[#888]"><Mail size={12} className="text-[#555]" />{lead.email}</div>
                  <div className="flex items-center gap-2 text-[12px] text-[#888]"><Package size={12} className="text-[#555]" />{lead.package} · ${lead.value}</div>
                  <div className="flex items-center gap-2 text-[12px] text-[#888]"><Globe size={12} className="text-[#555]" />via {lead.source}</div>
                  <div className="flex items-center gap-2 text-[12px] text-[#888]"><Calendar size={12} className="text-[#555]" />{timeAgo(lead.created_at)}</div>
                </div>

                {lead.notes && (
                  <div className="bg-[#181818] border border-[#2a2a2a] rounded-lg p-3 text-[12px] text-[#888]">{lead.notes}</div>
                )}
              </div>

              {/* AI Score */}
              <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-[13px] font-bold">AI Lead Score</div>
                  <span className={`mono text-[20px] font-extrabold ${lead.ai_score >= 8 ? 'text-[#47ff8a]' : lead.ai_score >= 6 ? 'text-[#ffb347]' : 'text-[#ff4757]'}`}>
                    {lead.ai_score}/10
                  </span>
                </div>
                <div className="score-bar mb-3">
                  <div className="score-bar-fill" style={{ width: barW, background: barC }} />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: 'Intent', val: lead.ai_score >= 8 ? 'High' : 'Med' },
                    { label: 'Fit', val: lead.package !== 'Starter' ? 'Strong' : 'Good' },
                    { label: 'Urgency', val: lead.stage === 'Proposal' ? 'Hot' : 'Warm' },
                  ].map(item => (
                    <div key={item.label} className="bg-[#181818] border border-[#2a2a2a] rounded p-2">
                      <div className="mono text-[9px] text-[#555] mb-1 uppercase">{item.label}</div>
                      <div className="text-[12px] font-bold text-[#f0f0f0]">{item.val}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pipeline progress */}
              <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-5">
                <div className="text-[13px] font-bold mb-4">Pipeline Stage</div>
                <div className="flex items-center gap-0">
                  {stages.map((s, i) => (
                    <div key={s} className="flex items-center flex-1">
                      <div className={`flex flex-col items-center flex-1`}>
                        <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-all ${
                          i <= stageIdx
                            ? 'border-[#e8ff47] bg-[#e8ff47]/10 text-[#e8ff47]'
                            : 'border-[#2a2a2a] bg-transparent text-[#555]'
                        }`}>
                          {i < stageIdx ? '✓' : i + 1}
                        </div>
                        <div className={`mono text-[9px] mt-1.5 ${i <= stageIdx ? 'text-[#e8ff47]' : 'text-[#555]'}`}>{s}</div>
                      </div>
                      {i < stages.length - 1 && (
                        <div className={`h-0.5 flex-1 mb-4 ${i < stageIdx ? 'bg-[#e8ff47]/40' : 'bg-[#2a2a2a]'}`} />
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right panel */}
            <div className="space-y-4">
              {/* Quick actions */}
              <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-4">
                <div className="text-[13px] font-bold mb-3">Quick Actions</div>
                <div className="space-y-2">
                  {([
                    { label: 'Send Proposal', stage: 'Proposal', color: 'bg-[#e8ff47] text-black hover:bg-[#b8cc2a]' },
                    { label: 'Book Discovery Call', stage: null, color: 'bg-[#4a9eff]/10 text-[#4a9eff] border border-[#4a9eff]/20 hover:bg-[#4a9eff]/20' },
                    { label: 'Move to Qualified', stage: 'Qualified', color: 'bg-[#47ff8a]/10 text-[#47ff8a] border border-[#47ff8a]/20 hover:bg-[#47ff8a]/20' },
                    { label: 'Mark as Lost', stage: 'Lost', color: 'bg-[#ff4757]/10 text-[#ff4757] border border-[#ff4757]/20 hover:bg-[#ff4757]/20' },
                  ] as { label: string; stage: Stage | null; color: string }[]).map(action => (
                    <button
                      key={action.label}
                      disabled={busy || (action.stage !== null && action.stage === lead.stage)}
                      onClick={() => action.stage && go(action.stage)}
                      className={`w-full py-2.5 px-3 rounded text-[12px] font-bold uppercase tracking-wide transition-colors disabled:opacity-40 ${action.color}`}>
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity */}
              <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-4">
                <div className="text-[13px] font-bold mb-3">Activity</div>
                {activities.length === 0 ? (
                  <div className="mono text-[11px] text-[#555] text-center py-4">No activity yet</div>
                ) : activities.map((a, i) => (
                  <div key={a.id} className={`flex gap-2.5 py-2.5 ${i < activities.length - 1 ? 'border-b border-[#1f1f1f]' : ''}`}>
                    <div className="w-1.5 h-1.5 rounded-full bg-[#e8ff47] mt-1.5 flex-shrink-0" />
                    <div>
                      <div className="text-[11px] text-[#888]">{a.message}</div>
                      <div className="mono text-[10px] text-[#555] mt-0.5">{timeAgo(a.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}
