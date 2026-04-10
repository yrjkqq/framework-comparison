'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AppLayout } from '@repo/ui'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

export default function Home() {
  const pathname = usePathname()
  return (
    <AppLayout 
      navItems={navItems.map(item => ({ ...item, isActive: pathname === item.href }))} 
      appName="Framework Comparison" 
      frameworkLabel="Next.js App Router"
      renderLink={(props) => <Link href={props.href} className={props.className}>{props.children}</Link>}
    >
      <div>
        <h2 className="text-2xl font-bold mb-4">Welcome</h2>
        <p className="text-muted-foreground">Select a page from the sidebar to begin.</p>
      </div>
    </AppLayout>
  )
}
