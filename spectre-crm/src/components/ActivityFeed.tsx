import { Activity } from '@/lib/types'
import { activityDot, timeAgo } from '@/lib/utils'
import clsx from 'clsx'

/** Renders **bold** segments as elements. Never touches innerHTML, so lead-supplied text can't inject markup. */
function Message({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 === 1 ? <strong key={i} className="text-[#f0f0f0] font-semibold">{part}</strong> : part
      )}
    </>
  )
}

export default function ActivityFeed({ activities }: { activities: Activity[] }) {
  return (
    <div className="bg-[#111111] border border-[#2a2a2a] rounded-lg p-4">
      <div className="text-[15px] font-bold mb-0.5">Pipeline Activity</div>
      <div className="mono text-[11px] text-[#555] mb-4">Live agentic log</div>
      <div>
        {activities.length === 0 && <div className="mono text-[11px] text-[#555] py-4 text-center">No activity yet</div>}
        {activities.map((a, i) => (
          <div key={a.id} className={clsx('flex gap-3 py-2.5', i < activities.length - 1 && 'border-b border-[#1f1f1f]')}>
            <div className={clsx('w-2 h-2 rounded-full mt-1.5 flex-shrink-0 shadow-sm', activityDot(a.type))} />
            <div>
              <div className="text-[12px] text-[#888] leading-relaxed">
                <Message text={a.message} />
              </div>
              <div className="mono text-[10px] text-[#555] mt-0.5">
                {timeAgo(a.created_at)} · {a.agent}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
