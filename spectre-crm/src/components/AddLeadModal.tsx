'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { useLeadActions } from '@/lib/hooks'

type Props = {
  onClose: () => void
  onAdded: () => void
}

export default function AddLeadModal({ onClose, onAdded }: Props) {
  const [form, setForm] = useState({
    name: '', email: '', company: '', market: 'CA', package: 'Growth', source: 'Form', notes: ''
  })
  const { addLead } = useLeadActions()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    try {
      addLead(form)
      onAdded()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add lead')
    } finally {
      setLoading(false)
    }
  }

  const input = "w-full bg-[#1f1f1f] border border-[#2a2a2a] rounded px-3 py-2 text-[13px] text-[#f0f0f0] focus:outline-none focus:border-[#e8ff47] transition-colors"
  const label = "block mono text-[10px] tracking-[0.08em] text-[#555] uppercase mb-1.5"

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-[#2a2a2a]">
          <div>
            <div className="text-[15px] font-bold">Add Lead</div>
            <div className="mono text-[11px] text-[#555] mt-0.5">Manual entry → n8n will score</div>
          </div>
          <button onClick={onClose} className="text-[#555] hover:text-[#f0f0f0] transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Full Name</label>
              <input className={input} value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Jane Smith" />
            </div>
            <div>
              <label className={label}>Email</label>
              <input className={input} type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="jane@company.com" />
            </div>
          </div>
          <div>
            <label className={label}>Company</label>
            <input className={input} value={form.company} onChange={e => setForm(f => ({...f, company: e.target.value}))} placeholder="Acme Corp" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={label}>Market</label>
              <select className={input} value={form.market} onChange={e => setForm(f => ({...f, market: e.target.value}))}>
                <option value="CA">🇨🇦 Canada</option>
                <option value="DE">🇩🇪 Germany</option>
                <option value="AU">🇦🇺 Australia</option>
              </select>
            </div>
            <div>
              <label className={label}>Package</label>
              <select className={input} value={form.package} onChange={e => setForm(f => ({...f, package: e.target.value}))}>
                <option>Starter</option>
                <option>Growth</option>
                <option>Infrastructure</option>
              </select>
            </div>
            <div>
              <label className={label}>Source</label>
              <select className={input} value={form.source} onChange={e => setForm(f => ({...f, source: e.target.value}))}>
                <option>Form</option>
                <option>WhatsApp</option>
                <option>Cal.com</option>
                <option>Referral</option>
                <option>LinkedIn</option>
              </select>
            </div>
          </div>
          <div>
            <label className={label}>Notes</label>
            <textarea className={input + ' resize-none h-16'} value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} placeholder="Any context..." />
          </div>
        </div>

        {error && <div className="mono text-[11px] text-[#ff4757] px-5 pb-3">{error}</div>}

        <div className="flex gap-3 p-5 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 text-[13px] border border-[#2a2a2a] rounded text-[#888] hover:text-[#f0f0f0] hover:border-[#333] transition-all font-semibold uppercase tracking-wide">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !form.name || !form.email}
            className="flex-1 py-2.5 text-[13px] bg-[#e8ff47] text-black rounded font-bold uppercase tracking-wide hover:bg-[#b8cc2a] transition-colors disabled:opacity-40"
          >
            {loading ? 'Adding...' : 'Add Lead →'}
          </button>
        </div>
      </div>
    </div>
  )
}
