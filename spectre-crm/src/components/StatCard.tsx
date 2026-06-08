import clsx from 'clsx'

type Props = {
  label: string
  value: string
  sub?: string
  subUp?: boolean
  subWarn?: boolean
  valueColor?: string
}

export default function StatCard({ label, value, sub, subUp, subWarn, valueColor = 'text-[#f0f0f0]' }: Props) {
  return (
    <div className="bg-[#111111] border border-[#2a2a2a] rounded-lg p-4">
      <div className="mono text-[10px] tracking-[0.1em] text-[#555] uppercase mb-2">{label}</div>
      <div className={clsx('text-2xl font-extrabold leading-none', valueColor)}>{value}</div>
      {sub && (
        <div className={clsx(
          'text-[11px] mono mt-1.5',
          subUp ? 'text-[#47ff8a]' : subWarn ? 'text-[#ffb347]' : 'text-[#555]'
        )}>
          {sub}
        </div>
      )}
    </div>
  )
}
