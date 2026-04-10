'use client'

import { type ReactNode } from 'react'
import { cn } from '../lib/utils'

interface NavItem {
  label: string
  href: string
  icon?: ReactNode
  isActive?: boolean
}

interface AppLayoutProps {
  children: ReactNode
  navItems: NavItem[]
  appName: string
  /** Framework label shown in sidebar footer */
  frameworkLabel: string
  /** Optional: render custom link component (for framework-specific routing) */
  renderLink?: (props: { href: string; children: ReactNode; className?: string }) => ReactNode
}

export function AppLayout({
  children,
  navItems,
  appName,
  frameworkLabel,
  renderLink,
}: AppLayoutProps) {
  const LinkComponent = renderLink || (({ href, children, className }) => (
    <a href={href} className={className}>{children}</a>
  ))

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-muted/30 flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-lg font-semibold">{appName}</h1>
          <p className="text-xs text-muted-foreground mt-1">{frameworkLabel}</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <LinkComponent
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                item.isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </LinkComponent>
          ))}
        </nav>
        <div className="p-4 border-t">
          <p className="text-xs text-muted-foreground">Framework Comparison</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 overflow-auto">
        {children}
      </main>
    </div>
  )
}
