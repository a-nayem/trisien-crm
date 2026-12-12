'use client'

import { useState } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import Topbar from '@/components/Topbar'
import Sidebar from '@/components/Sidebar'
import StatCard from '@/components/StatCard'
import LeadCard from '@/components/LeadCard'
import ActivityFeed from '@/components/ActivityFeed'
import AddLeadModal from '@/components/AddLeadModal'
import { moveLead, useActivities, useLeads } from '@/lib/hooks'
import { Lead } from '@/lib/types'

const STAGES: { key: Lead['stage']; color: string; bar: string }[] = [
  { key: 'Inbound',   color: 'text-[#4a9eff]', bar: 'bg-[#4a9eff]/40' },
  { key: 'Qualified', color: 'text-[#47ff8a]', bar: 'bg-[#47ff8a]/40' },
  { key: 'Proposal',  color: 'text-[#b8cc2a]', bar: 'bg-[#e8ff47]/40' },
  { key: 'Won',       color: 'text-[#a855f7]', bar: 'bg-[#a855f7]/40' },
]

export default function PipelinePage() {
  const { leads, error, isLoading } = useLeads()
  const { activities } = useActivities()
  const [showModal, setShowModal] = useState(false)
  const [moveError, setMoveError] = useState<string | null>(null)

  const totalValue = leads.filter(l => l.stage !== 'Lost').reduce((s, l) => s + l.value, 0)
  const avgScore = leads.length ? (leads.reduce((s, l) => s + l.ai_score, 0) / leads.length).toFixed(1) : '-'

  function onDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result
    if (!destination) return
    if (source.droppableId === destination.droppableId) return

    setMoveError(null)
    moveLead(draggableId, destination.droppableId as Lead['stage']).catch(e =>
      setMoveError(e instanceof Error ? e.message : 'Could not move lead')
    )
  }

  return (
    <>
      <Topbar />
      <div className="flex h-[calc(100vh-57px)]">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 bg-[#0a0a0a]">

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 mb-7">
            <StatCard label="Total Leads" value={String(leads.length)} sub={`↑ 3 this week`} subUp />
            <StatCard label="Avg AI Score" value={avgScore} sub="out of 10" valueColor="text-[#e8ff47]" />
            <StatCard label="Pipeline Value" value={`$${(totalValue / 1000).toFixed(1)}K`} sub="↑ Growth pkg focus" subUp valueColor="text-[#47ff8a]" />
            <StatCard label="Avg Response" value="23s" sub="Lead → AI analysis" valueColor="text-[#4a9eff]" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-[15px] font-bold">Live Pipeline</h1>
              <p className="mono text-[11px] text-[#555] mt-0.5">Agentic scoring · Auto-updated via n8n</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="bg-[#e8ff47] text-black px-4 py-2 rounded text-[11px] font-bold uppercase tracking-wide hover:bg-[#b8cc2a] transition-colors"
            >
              + New Lead
            </button>
          </div>

          {(error || moveError) && (
            <div className="mono text-[11px] text-[#ff4757] bg-[#ff4757]/10 border border-[#ff4757]/20 rounded px-3 py-2 mb-4">
              {moveError ?? 'Could not load leads. Check the Upstash connection.'}
            </div>
          )}
          {isLoading && <div className="mono text-[11px] text-[#555] mb-4">Loading pipeline...</div>}

          {/* Kanban */}
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid grid-cols-4 gap-3 mb-8">
              {STAGES.map(stage => {
                const stageLeads = leads.filter(l => l.stage === stage.key)
                return (
                  <Droppable droppableId={stage.key} key={stage.key}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`bg-[#111111] border rounded-lg p-3.5 transition-colors ${
                          snapshot.isDraggingOver ? 'border-[#444]' : 'border-[#2a2a2a]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className={`mono text-[11px] font-bold tracking-[0.1em] uppercase ${stage.color}`}>
                            {stage.key}
                          </span>
                          <span className="bg-[#1f1f1f] text-[#888] text-[10px] px-2 py-0.5 rounded-full mono">
                            {stageLeads.length}
                          </span>
                        </div>
                        <div className={`h-0.5 rounded-full ${stage.bar} mb-3.5`} />
                        {stageLeads.map((lead, index) => (
                          <Draggable key={lead.id} draggableId={String(lead.id)} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                style={{
                                  ...provided.draggableProps.style,
                                  opacity: snapshot.isDragging ? 0.85 : 1,
                                }}
                              >
                                <LeadCard lead={lead} />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                        {stageLeads.length === 0 && (
                          <div className="text-[11px] text-[#555] mono text-center py-4">Empty</div>
                        )}
                      </div>
                    )}
                  </Droppable>
                )
              })}
            </div>
          </DragDropContext>

          {/* Bottom split */}
          <div className="grid grid-cols-[1fr_340px] gap-4">
            {/* Recent leads table */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-[15px] font-bold">Recent Leads</h2>
                  <p className="mono text-[11px] text-[#555] mt-0.5">All pipeline entries · n8n auto-log</p>
                </div>
              </div>
              <div className="bg-[#111111] border border-[#2a2a2a] rounded-lg overflow-hidden">
                <div className="grid grid-cols-[1.8fr_1fr_0.8fr_0.8fr_0.8fr_0.8fr] px-4 py-2.5 border-b border-[#2a2a2a] bg-[#181818]">
                  {['Contact','Market','Package','Score','Stage','Source'].map(h => (
                    <span key={h} className="mono text-[10px] tracking-[0.1em] text-[#555] uppercase">{h}</span>
                  ))}
                </div>
                {leads.slice(0, 7).map((lead, i) => (
                  <div key={lead.id} className={`grid grid-cols-[1.8fr_1fr_0.8fr_0.8fr_0.8fr_0.8fr] px-4 py-3 ${i < leads.length - 1 ? 'border-b border-[#1a1a1a]' : ''} hover:bg-[#181818] cursor-pointer transition-colors`}>
                    <div>
                      <div className="text-[13px] font-semibold">{lead.name}</div>
                      <div className="mono text-[11px] text-[#555]">{lead.email}</div>
                    </div>
                    <div className="text-[12px] text-[#888] self-center">
                      {lead.market === 'CA' ? '🇨🇦' : lead.market === 'DE' ? '🇩🇪' : '🇦🇺'} {lead.market}
                    </div>
                    <div className="text-[12px] text-[#888] self-center">{lead.package}</div>
                    <div className={`mono text-[12px] font-bold self-center ${lead.ai_score >= 8 ? 'text-[#47ff8a]' : lead.ai_score >= 6 ? 'text-[#ffb347]' : 'text-[#ff4757]'}`}>
                      {lead.ai_score.toFixed(1)}
                    </div>
                    <div className="self-center">
                      <span className={`text-[9px] mono font-bold px-2 py-1 rounded-full ${
                        lead.stage === 'Inbound' ? 'bg-[#4a9eff]/15 text-[#4a9eff]' :
                        lead.stage === 'Qualified' ? 'bg-[#47ff8a]/15 text-[#47ff8a]' :
                        lead.stage === 'Proposal' ? 'bg-[#e8ff47]/15 text-[#b8cc2a]' :
                        lead.stage === 'Won' ? 'bg-[#a855f7]/15 text-[#a855f7]' :
                        'bg-[#ff4757]/10 text-[#ff4757]'
                      }`}>{lead.stage}</span>
                    </div>
                    <div className="mono text-[10px] text-[#555] self-center">{lead.source}</div>
                  </div>
                ))}
              </div>
            </div>

            <ActivityFeed activities={activities} />
          </div>
        </main>
      </div>

      {showModal && (
        <AddLeadModal
          onClose={() => setShowModal(false)}
          onAdded={() => {}}
        />
      )}
    </>
  )
}
