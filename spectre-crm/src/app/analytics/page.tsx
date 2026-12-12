'use client'

import Topbar from '@/components/Topbar'
import Sidebar from '@/components/Sidebar'
import { useLeads } from '@/lib/hooks'

export default function AnalyticsPage() {
  const { leads } = useLeads()
  const byMarket = ['CA','DE','AU'].map(m => ({
    market: m,
    count: leads.filter(l => l.market === m).length,
    value: leads.filter(l => l.market === m).reduce((s, l) => s + l.value, 0),
  }))

  const byPkg = ['Starter','Growth','Infrastructure'].map(p => ({
    pkg: p,
    count: leads.filter(l => l.package === p).length,
    value: leads.filter(l => l.package === p).reduce((s, l) => s + l.value, 0),
  }))

  const byStage = ['Inbound','Qualified','Proposal','Won','Lost'].map(s => ({
    stage: s,
    count: leads.filter(l => l.stage === s).length,
  }))

  const totalValue = leads.reduce((s, l) => s + l.value, 0)
  const avgScore = (leads.reduce((s, l) => s + l.ai_score, 0) / Math.max(leads.length, 1)).toFixed(1)
  const maxCount = Math.max(...byMarket.map(m => m.count), 1)

  const barColors: Record<string, string> = {
    CA: '#4a9eff', DE: '#a855f7', AU: '#47ff8a',
    Starter: '#ffb347', Growth: '#e8ff47', Infrastructure: '#47ff8a',
    Inbound: '#4a9eff', Qualified: '#47ff8a', Proposal: '#e8ff47', Won: '#a855f7', Lost: '#ff4757',
  }

  return (
    <>
      <Topbar />
      <div className="flex h-[calc(100vh-57px)]">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 bg-[#0a0a0a]">

          <div className="mb-6">
            <h1 className="text-[22px] font-extrabold">Analytics</h1>
            <p className="mono text-[11px] text-[#555] mt-1">Pipeline intelligence · AI-driven insights</p>
          </div>

          {/* KPI row */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Total Pipeline', value: `$${totalValue.toLocaleString()}`, color: 'text-[#e8ff47]' },
              { label: 'Avg AI Score', value: avgScore, color: 'text-[#47ff8a]' },
              { label: 'Leads This Week', value: '3', color: 'text-[#4a9eff]' },
              { label: 'Close Rate', value: '14%', color: 'text-[#a855f7]' },
            ].map(s => (
              <div key={s.label} className="bg-[#111111] border border-[#2a2a2a] rounded-lg p-4">
                <div className="mono text-[10px] tracking-[0.1em] text-[#555] uppercase mb-2">{s.label}</div>
                <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">

            {/* By Market */}
            <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-5">
              <div className="text-[13px] font-bold mb-4">Leads by Market</div>
              <div className="space-y-4">
                {byMarket.map(m => (
                  <div key={m.market}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-[12px] text-[#888]">{m.market === 'CA' ? '🇨🇦' : m.market === 'DE' ? '🇩🇪' : '🇦🇺'} {m.market}</span>
                      <span className="mono text-[11px] text-[#555]">{m.count} leads · ${m.value}</span>
                    </div>
                    <div className="score-bar">
                      <div className="score-bar-fill" style={{ width: `${(m.count / maxCount) * 100}%`, background: barColors[m.market] }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* By Package */}
            <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-5">
              <div className="text-[13px] font-bold mb-4">Leads by Package</div>
              <div className="space-y-4">
                {byPkg.map(p => (
                  <div key={p.pkg}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-[12px] text-[#888]">{p.pkg}</span>
                      <span className="mono text-[11px] text-[#555]">{p.count} leads</span>
                    </div>
                    <div className="score-bar">
                      <div className="score-bar-fill" style={{ width: `${(p.count / Math.max(leads.length, 1)) * 100}%`, background: barColors[p.pkg] }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* By Stage */}
            <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-5">
              <div className="text-[13px] font-bold mb-4">Pipeline Funnel</div>
              <div className="space-y-4">
                {byStage.map(s => (
                  <div key={s.stage}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-[12px] text-[#888]">{s.stage}</span>
                      <span className="mono text-[11px] text-[#555]">{s.count}</span>
                    </div>
                    <div className="score-bar">
                      <div className="score-bar-fill" style={{ width: `${(s.count / Math.max(leads.length, 1)) * 100}%`, background: barColors[s.stage] }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Score distribution */}
          <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-5">
            <div className="text-[13px] font-bold mb-4">AI Score Distribution</div>
            <div className="flex items-end gap-2 h-24">
              {[1,2,3,4,5,6,7,8,9,10].map(score => {
                const count = leads.filter(l => Math.round(l.ai_score) === score).length
                const maxC = Math.max(...[1,2,3,4,5,6,7,8,9,10].map(s => leads.filter(l => Math.round(l.ai_score) === s).length), 1)
                const h = count === 0 ? 4 : Math.max((count / maxC) * 80, 8)
                const color = score >= 8 ? '#47ff8a' : score >= 6 ? '#ffb347' : '#ff4757'
                return (
                  <div key={score} className="flex-1 flex flex-col items-center gap-1">
                    <div style={{ height: `${h}px`, background: color, width: '100%', borderRadius: '2px', opacity: count === 0 ? 0.15 : 1 }} />
                    <div className="mono text-[9px] text-[#555]">{score}</div>
                  </div>
                )
              })}
            </div>
          </div>

        </main>
      </div>
    </>
  )
}
