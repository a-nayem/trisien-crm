'use client'

import Topbar from '@/components/Topbar'
import Sidebar from '@/components/Sidebar'
import { useClients, useLeads } from '@/lib/hooks'
import { buildProgress, marketFlag } from '@/lib/utils'

const statusColor: Record<string, string> = {
  building: 'bg-[#a855f7]/10 text-[#a855f7] border border-[#a855f7]/20',
  review: 'bg-[#ffb347]/10 text-[#ffb347] border border-[#ffb347]/20',
  delivered: 'bg-[#47ff8a]/10 text-[#47ff8a] border border-[#47ff8a]/20',
  active: 'bg-[#e8ff47]/10 text-[#b8cc2a] border border-[#e8ff47]/20',
}

const statusBar: Record<string, string> = {
  building: '#a855f7',
  review: '#ffb347',
  delivered: '#47ff8a',
  active: '#e8ff47',
}

export default function ClientsPage() {
  const { clients } = useClients()
  const { leads } = useLeads()
  const building = clients.filter(c => c.status === 'building').length
  const delivered = clients.filter(c => c.status === 'delivered').length
  const revenue = clients.reduce((s, c) => s + c.value, 0)
  const avgDays = clients.length ? Math.round(clients.reduce((s, c) => s + c.build_days_total, 0) / clients.length) : 0

  return (
    <>
      <Topbar />
      <div className="flex h-[calc(100vh-57px)]">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 bg-[#0a0a0a]">

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-[22px] font-extrabold">Active Clients</h1>
              <p className="mono text-[11px] text-[#555] mt-1">Build status · Delivery tracking</p>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Active Builds', value: String(building), color: 'text-[#a855f7]' },
              { label: 'Delivered', value: String(delivered), color: 'text-[#47ff8a]' },
              { label: 'Revenue Collected', value: `$${revenue.toLocaleString()}`, color: 'text-[#e8ff47]' },
              { label: 'Avg Build Days', value: String(avgDays), color: 'text-[#4a9eff]' },
            ].map(s => (
              <div key={s.label} className="bg-[#111111] border border-[#2a2a2a] rounded-lg p-4">
                <div className="mono text-[10px] tracking-[0.1em] text-[#555] uppercase mb-2">{s.label}</div>
                <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {clients.map(client => {
              const progress = buildProgress(client.build_start, client.build_days_total)
              const dayElapsed = Math.floor((Date.now() - new Date(client.build_start).getTime()) / (1000 * 60 * 60 * 24))
              return (
                <div key={client.id} className="bg-[#111111] border border-[#2a2a2a] rounded-xl p-5 border-l-2 border-l-[#a855f7]">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#a855f7]/10 border border-[#a855f7]/20 flex items-center justify-center text-[12px] font-bold text-[#a855f7]">
                        {client.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="text-[14px] font-bold">{client.name}</div>
                        <div className="text-[11px] text-[#888] mt-0.5">{client.company} · {marketFlag(client.market)} {client.market}</div>
                      </div>
                    </div>
                    <span className={`mono text-[9px] font-bold px-2 py-1 rounded ${statusColor[client.status]}`}>
                      {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                    </span>
                  </div>

                  <div className="mono text-[11px] text-[#555] mb-3">
                    {client.package.toUpperCase()} · ${client.value} · Day {dayElapsed} of {client.build_days_total}
                  </div>

                  <div className="mb-3">
                    <div className="flex justify-between mono text-[10px] text-[#555] mb-1.5">
                      <span>Build Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="score-bar">
                      <div className="score-bar-fill" style={{ width: `${progress}%`, background: statusBar[client.status] }} />
                    </div>
                  </div>

                  {client.notes && (
                    <div className="text-[11px] text-[#555] mono">{client.notes}</div>
                  )}

                  <div className="flex gap-2 mt-4">
                    <button className="flex-1 py-2 text-[11px] font-bold uppercase tracking-wide border border-[#2a2a2a] rounded text-[#888] hover:text-[#f0f0f0] hover:border-[#333] transition-all">
                      View Build
                    </button>
                    <button className="flex-1 py-2 text-[11px] font-bold uppercase tracking-wide bg-[#e8ff47]/10 text-[#b8cc2a] border border-[#e8ff47]/20 rounded hover:bg-[#e8ff47]/20 transition-all">
                      Send Update
                    </button>
                  </div>
                </div>
              )
            })}

            {/* Empty slot */}
            <div className="bg-[#111111] border border-dashed border-[#2a2a2a] rounded-xl p-5 flex flex-col items-center justify-center min-h-[200px]">
              <div className="text-[13px] text-[#555] mono mb-3">Next client slot open</div>
              <div className="text-[11px] text-[#333] mono mb-4">{leads.length} leads in pipeline</div>
              <button className="bg-[#e8ff47] text-black px-4 py-2 rounded text-[11px] font-bold uppercase tracking-wide hover:bg-[#b8cc2a] transition-colors">
                View Pipeline →
              </button>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}
