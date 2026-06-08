import { formatDistanceToNow } from 'date-fns'

export function timeAgo(date: string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function scoreColor(score: number): string {
  if (score >= 8) return 'text-[#47ff8a]'
  if (score >= 6) return 'text-[#ffb347]'
  return 'text-[#ff4757]'
}

export function scoreBg(score: number): string {
  if (score >= 8) return 'bg-[#47ff8a]/10 text-[#47ff8a]'
  if (score >= 6) return 'bg-[#ffb347]/10 text-[#ffb347]'
  return 'bg-[#ff4757]/10 text-[#ff4757]'
}

export function scoreBorder(score: number): string {
  if (score >= 8) return 'border-l-[#47ff8a]'
  if (score >= 6) return 'border-l-[#ffb347]'
  return 'border-l-[#ff4757]'
}

export function stageColor(stage: string): string {
  const map: Record<string, string> = {
    Inbound: 'bg-[#4a9eff]/10 text-[#4a9eff]',
    Qualified: 'bg-[#47ff8a]/10 text-[#47ff8a]',
    Proposal: 'bg-[#e8ff47]/10 text-[#b8cc2a]',
    Won: 'bg-[#a855f7]/10 text-[#a855f7]',
    Lost: 'bg-[#ff4757]/10 text-[#ff4757]',
  }
  return map[stage] || 'bg-white/5 text-white/50'
}

export function marketFlag(market: string): string {
  const flags: Record<string, string> = { CA: '🇨🇦', DE: '🇩🇪', AU: '🇦🇺' }
  return flags[market] || '🌐'
}

export function packageValue(pkg: string): number {
  const vals: Record<string, number> = { Starter: 297, Growth: 997, Infrastructure: 2500 }
  return vals[pkg] || 0
}

export function activityDot(type: string): string {
  const map: Record<string, string> = {
    score: 'bg-[#47ff8a]',
    webhook: 'bg-[#4a9eff]',
    booking: 'bg-[#ffb347]',
    proposal: 'bg-[#e8ff47]',
    close: 'bg-[#a855f7]',
    stage_change: 'bg-white/50',
  }
  return map[type] || 'bg-white/30'
}

export function buildProgress(buildStart: string, totalDays: number): number {
  const elapsed = (Date.now() - new Date(buildStart).getTime()) / (1000 * 60 * 60 * 24)
  return Math.min(Math.round((elapsed / totalDays) * 100), 100)
}
