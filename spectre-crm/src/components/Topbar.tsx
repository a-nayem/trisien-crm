'use client'

export default function Topbar() {
  return (
    <header className="flex items-center justify-between px-6 py-3.5 border-b border-[#2a2a2a] bg-[#111111] sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 bg-[#e8ff47] rounded flex items-center justify-center flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M3 8L7 4L13 10M7 12L13 6" stroke="#000" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <div className="text-[13px] font-bold tracking-[0.12em] uppercase">Spectre CRM</div>
          <div className="mono text-[10px] text-[#555]">Agentic Pipeline — Live</div>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <div className="live-dot" />
          <span className="mono text-[11px] text-[#47ff8a] tracking-[0.06em]">Pipeline Active</span>
        </div>
        <div className="mono text-[11px] text-[#555]">n8n ⟶ Upstash</div>
        <div className="mono text-[10px] text-[#ffb347] border border-[#ffb347]/30 bg-[#ffb347]/10 rounded px-2 py-1" title="Changes you make are kept in this browser tab only">
          Sandbox · resets on reload
        </div>
        <div className="w-[30px] h-[30px] rounded-full bg-[#e8ff47] flex items-center justify-center text-[11px] font-bold text-black">
          SF
        </div>
      </div>
    </header>
  )
}
