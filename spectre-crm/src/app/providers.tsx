'use client'

import type { ReactNode } from 'react'
import { SandboxProvider } from '@/lib/store'

export default function Providers({ children }: { children: ReactNode }) {
  return <SandboxProvider>{children}</SandboxProvider>
}
