import { Suspense } from 'react'
import './globals.css'
import { PerfOverlay } from '@repo/ui'
import { NavShell } from './components/nav-shell'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Next.js App Router — Framework Comparison',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <NavShell>
          {children}
        </NavShell>

        <Suspense fallback={null}>
          <PerfOverlay showOverlay={process.env.NODE_ENV === 'development'} />
        </Suspense>
      </body>
    </html>
  )
}

