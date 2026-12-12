import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Spectre CRM — Agentic Pipeline',
  description: 'Live AI-powered lead pipeline for Spectre Flow',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
