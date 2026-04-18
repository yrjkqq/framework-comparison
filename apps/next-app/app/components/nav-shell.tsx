'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { AppLayout } from '@repo/ui'
import type { ReactNode } from 'react'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

interface NavShellProps {
  children: ReactNode
}

/**
 * NavShell is a Client Component that manages the persistent navigation state.
 * By wrapping the AppLayout and calculating the active path on the client,
 * we enable the navigation shell to remain static across transitions.
 */
export function NavShell({ children }: NavShellProps) {
  const pathname = usePathname()

  const itemsWithActive = navItems.map((item) => ({
    ...item,
    isActive: pathname === item.href,
  }))

  return (
    <AppLayout
      appName="Framework Comparison"
      frameworkLabel="Next.js App Router"
      navItems={itemsWithActive}
      renderLink={(props) => (
        <Link 
          href={props.href} 
          className={props.className}
          prefetch={true}
        >
          {props.children}
        </Link>
      )}
    >
      {children}
    </AppLayout>
  )
}
