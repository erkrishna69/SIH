import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { DotPattern } from '@/components/ui/dot-pattern'
import './globals.css'

export const metadata: Metadata = {
  title: 'NIRIKSHAN — Inspect. Verify. Act.',
  description: 'NIRIKSHAN is a digital inspection platform that verifies field presence, captures evidence, and helps supervisors respond to inspection issues in real time.',
  keywords: ['NIRIKSHAN', 'SIH 2026', 'Smart India Hackathon', 'inspection', 'real-time monitoring', 'Team SquareX'],
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="relative min-h-screen bg-slate-50/60 text-slate-900">
        <DotPattern
          width={24}
          height={24}
          cx={1.2}
          cy={1.2}
          cr={1.2}
          className="fixed inset-0 z-0 h-full w-full fill-slate-400/50 pointer-events-none"
        />
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  )
}
