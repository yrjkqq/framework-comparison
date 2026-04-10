import '@repo/ui/styles'
import { PerfOverlay } from '@repo/ui'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Next.js App Router — Framework Comparison',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <PerfOverlay showOverlay={process.env.NODE_ENV === 'development'} />
      </body>
    </html>
  )
}

