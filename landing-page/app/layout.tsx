import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'NIRIKSHAN — Inspect. Verify. Act.',
  description: 'NIRIKSHAN is a digital inspection platform that verifies field presence, captures evidence, and helps supervisors respond to inspection issues in real time.',
  keywords: ['NIRIKSHAN', 'SIH 2026', 'Smart India Hackathon', 'inspection', 'real-time monitoring', 'Team SquareX'],
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
