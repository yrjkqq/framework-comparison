import '@repo/ui/styles'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Next.js App Router — Framework Comparison',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
