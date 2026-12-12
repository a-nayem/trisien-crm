'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'

type NavItem = { href: string; label: string; icon: JSX.Element; badge?: string; badgeRed?: boolean; live?: boolean }
type NavSection = { label: string; items: NavItem[] }

const nav: NavSection[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/pipeline', label: 'Pipeline', badge: '7', icon: (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <rect x="1" y="2" width="3" height="11" rx="1" fill="currentColor"/>
          <rect x="6" y="5" width="3" height="8" rx="1" fill="currentColor"/>
          <rect x="11" y="1" width="3" height="12" rx="1" fill="currentColor" opacity="0.5"/>
        </svg>
      )},
      { href: '/leads', label: 'All Leads', badge: '2', badgeRed: true, icon: (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <circle cx="7.5" cy="5" r="3" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M2 13c0-3.3 2.5-5 5.5-5s5.5 1.7 5.5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
      )},
      { href: '/clients', label: 'Clients', icon: (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
          <rect x="9" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
          <rect x="1" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
          <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" opacity="0.4"/>
        </svg>
      )},
    ]
  },
  {
    label: 'Intelligence',
    items: [
      { href: '/analytics', label: 'Analytics', icon: (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <path d="M1 11L5 7L8 10L12 4L14 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )},
    ]
  },
  {
    label: 'Integrations',
    items: [
      { href: '#', label: 'n8n Webhooks', live: true, icon: (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <circle cx="4" cy="7.5" r="2.5" stroke="currentColor" strokeWidth="1.3"/>
          <circle cx="11" cy="4" r="2" stroke="currentColor" strokeWidth="1.3"/>
          <circle cx="11" cy="11" r="2" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M6.5 7.5H9M6.3 6.5L9 4.8M6.3 8.5L9 10.2" stroke="currentColor" strokeWidth="1.1"/>
        </svg>
      )},
      { href: '#', label: 'Upstash Redis', live: true, icon: (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <rect x="1" y="3" width="13" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M1 6h13" stroke="currentColor" strokeWidth="1.3"/>
        </svg>
      )},
    ]
  }
]

export default function Sidebar() {
  const path = usePathname()

  return (
    <aside className="w-[220px] bg-[#111111] border-r border-[#2a2a2a] flex-shrink-0">
      <div className="py-5">
        {nav.map(section => (
          <div key={section.label} className="mb-6">
            <div className="mono text-[9px] tracking-[0.14em] text-[#555] px-5 mb-2 uppercase">
              {section.label}
            </div>
            {section.items.map(item => {
              const active = path === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    'flex items-center gap-2.5 px-5 py-2.5 text-[13px] transition-all relative',
                    active
                      ? 'text-[#e8ff47] bg-[#e8ff47]/5'
                      : 'text-[#888] hover:text-[#f0f0f0] hover:bg-[#181818]'
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#e8ff47]" />
                  )}
                  <span className={active ? 'text-[#e8ff47]' : ''}>{item.icon}</span>
                  {item.label}
                  {item.badge && (
                    <span className={clsx(
                      'ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full mono',
                      item.badgeRed ? 'bg-[#ff4757] text-white' : 'bg-[#e8ff47] text-black'
                    )}>
                      {item.badge}
                    </span>
                  )}
                  {item.live && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#47ff8a] shadow-[0_0_4px_#47ff8a]" />
                  )}
                </Link>
              )
            })}
          </div>
        ))}
      </div>
    </aside>
  )
}
