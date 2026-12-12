'use client'

import { useState } from 'react'
import Topbar from '@/components/Topbar'
import Sidebar from '@/components/Sidebar'
import StatCard from '@/components/StatCard'
import { useLeads } from '@/lib/hooks'
import { marketFlag, scoreBg, stageColor, timeAgo } from '@/lib/utils'
import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function LeadsPage() {
  const router = useRouter()
  const { leads, error, isLoading } = useLeads()
  const [search, setSearch] = useState('')
  const [filterStage, setFilterStage] = useState('All')
  const [filterMarket, setFilterMarket] = useState('All')

  const filtered = leads.filter(l => {
    const matchSearch = search === '' ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase()) ||
      l.company.toLowerCase().includes(search.toLowerCase())
    const matchStage = filterStage === 'All' || l.stage === filterStage
    const matchMarket = filterMarket === 'All' || l.market === filterMarket
    return matchSearch && matchStage && matchMarket
  })

  const highIntent = leads.filter(l => l.ai_score >= 8).length
  const needsFollowup = leads.filter(l => l.stage === 'Qualified' && !l.call_booked_at).length
  const won = leads.filter(l => l.stage === 'Won').length
  const convRate = leads.length ? Math.round((won / leads.length) * 100) : 0

  const pill = "mono text-[9px] font-bold px-2 py-1 rounded cursor-pointer transition-all border"

  return (
    <>
      <Topbar />
      <div className="flex h-[calc(100vh-57px)]">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 bg-[#0a0a0a]">

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-[22px] font-extrabold">All Leads</h1>
              <p className="mono text-[11px] text-[#555] mt-1">Complete lead registry · Upstash Redis · live</p>
            </div>
            <button
              onClick={() => router.push('/pipeline')}
              className="bg-[#e8ff47] text-black px-4 py-2 rounded text-[11px] font-bold uppercase tracking-wide hover:bg-[#b8cc2a] transition-colors"
            >
              + Add Lead
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3 mb-6">
            <StatCard label="Total Leads" value={String(leads.length)} sub="↑ 3 this week" subUp />
            <StatCard label="High Intent (8+)" value={String(highIntent)} sub={`${leads.length ? Math.round(highIntent / leads.length * 100) : 0}% of total`} valueColor="text-[#47ff8a]" />
            <StatCard label="Needs Follow-up" value={String(needsFollowup)} sub="Action required" subWarn valueColor="text-[#ff4757]" />
            <StatCard label="Conversion Rate" value={`${convRate}%`} sub="Industry avg: 3%" valueColor="text-[#e8ff47]" />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555]" />
              <input
                className="w-full bg-[#111111] border border-[#2a2a2a] rounded px-3 py-2 pl-8 text-[13px] text-[#f0f0f0] focus:outline-none focus:border-[#e8ff47] transition-colors placeholder:text-[#555]"
                placeholder="Search leads..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5">
              {['All','Inbound','Qualified','Proposal','Won','Lost'].map(s => (
                <button
                  key={s}
                  onClick={() => setFilterStage(s)}
                  className={`${pill} ${filterStage === s ? 'bg-[#e8ff47]/10 text-[#e8ff47] border-[#e8ff47]/30' : 'bg-transparent text-[#555] border-[#2a2a2a] hover:text-[#888]'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              {['All','CA','DE','AU'].map(m => (
                <button
                  key={m}
                  onClick={() => setFilterMarket(m)}
                  className={`${pill} ${filterMarket === m ? 'bg-[#4a9eff]/10 text-[#4a9eff] border-[#4a9eff]/30' : 'bg-transparent text-[#555] border-[#2a2a2a] hover:text-[#888]'}`}
                >
                  {m === 'All' ? 'All' : marketFlag(m) + ' ' + m}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="bg-[#111111] border border-[#2a2a2a] rounded-lg overflow-hidden">
            <div className="grid grid-cols-[1.8fr_1fr_0.8fr_0.8fr_0.8fr_0.7fr_0.7fr] px-5 py-2.5 border-b border-[#2a2a2a] bg-[#181818]">
              {['Contact','Company','Market','Package','AI Score','Stage','Last Touch'].map(h => (
                <span key={h} className="mono text-[10px] tracking-[0.1em] text-[#555] uppercase">{h}</span>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-[#555] mono text-[12px]">
                {error ? 'Could not load leads' : isLoading ? 'Loading...' : 'No leads match filters'}
              </div>
            )}
            {filtered.map((lead, i) => (
              <div
                key={lead.id}
                onClick={() => router.push(`/leads/${lead.id}`)}
                className={`grid grid-cols-[1.8fr_1fr_0.8fr_0.8fr_0.8fr_0.7fr_0.7fr] px-5 py-3.5 ${i < filtered.length - 1 ? 'border-b border-[#1a1a1a]' : ''} hover:bg-[#181818] cursor-pointer transition-colors`}
              >
                <div>
                  <div className="text-[13px] font-semibold">{lead.name}</div>
                  <div className="mono text-[11px] text-[#555]">{lead.email}</div>
                </div>
                <div className="text-[12px] text-[#888] self-center">{lead.company}</div>
                <div className="text-[13px] self-center">{marketFlag(lead.market)} {lead.market}</div>
                <div className="text-[12px] text-[#888] self-center">{lead.package}</div>
                <div className={`mono text-[13px] font-bold self-center ${lead.ai_score >= 8 ? 'text-[#47ff8a]' : lead.ai_score >= 6 ? 'text-[#ffb347]' : 'text-[#ff4757]'}`}>
                  {lead.ai_score.toFixed(1)}
                </div>
                <div className="self-center">
                  <span className={`text-[9px] mono font-bold px-2 py-1 rounded-full ${stageColor(lead.stage)}`}>
                    {lead.stage}
                  </span>
                </div>
                <div className="mono text-[10px] text-[#555] self-center">{timeAgo(lead.created_at)}</div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </>
  )
}
