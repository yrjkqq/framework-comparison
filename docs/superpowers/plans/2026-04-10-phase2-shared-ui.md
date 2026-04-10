# Phase 2: Shared UI Components (Shadcn UI) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the shared `packages/ui` component library using Shadcn UI + Tailwind CSS 4, providing all reusable components needed by the three apps.

**Architecture:** Shadcn UI "copy to local" model inside `packages/ui`. All three apps consume via `@repo/ui` workspace dependency. Tailwind CSS 4 configured at the UI package level with shared design tokens.

**Tech Stack:** Shadcn UI, Tailwind CSS 4, class-variance-authority, clsx, tailwind-merge, lucide-react, React 19.2

**Prerequisites:** Phase 1 complete. All packages installed, mock server working.

**Important context:**
- Node/pnpm not in default PATH. Always prefix commands with `export PATH="/opt/homebrew/bin:$PATH" &&`
- TanStack Start uses Vite 7 + `src/routes/` (not `app/routes/`)
- Next.js 16.2.3 with Turbopack

---

## Task 1: Initialize Shadcn UI in packages/ui

**Files:**
- Modify: `packages/ui/package.json`
- Create: `packages/ui/src/lib/utils.ts`
- Create: `packages/ui/components.json`
- Create: `packages/ui/src/styles.css`
- Create: `packages/ui/tailwind.config.ts` (if needed by Tailwind 4)

- [ ] **Step 1: Initialize Shadcn in the ui package**

```bash
export PATH="/opt/homebrew/bin:$PATH"
cd /Users/y/Documents/code/demo/packages/ui
npx shadcn@latest init --defaults --style default --base-color neutral
```

Follow prompts, select:
- Style: Default
- Base color: Neutral
- CSS variables: Yes

- [ ] **Step 2: Create the cn utility if shadcn init didn't create it**

```typescript
// packages/ui/src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

- [ ] **Step 3: Ensure styles.css has Tailwind directives**

```css
/* packages/ui/src/styles.css */
@import "tailwindcss";

/* Shadcn UI will add CSS variables here after init */
```

- [ ] **Step 4: Add all required Shadcn components**

```bash
export PATH="/opt/homebrew/bin:$PATH"
cd /Users/y/Documents/code/demo/packages/ui
npx shadcn@latest add button input label badge card table sidebar skeleton tabs separator sheet
```

- [ ] **Step 5: Verify components were added**

Run: `ls packages/ui/src/components/ui/`
Expected: `button.tsx`, `input.tsx`, `label.tsx`, `badge.tsx`, `card.tsx`, `table.tsx`, `sidebar.tsx`, `skeleton.tsx`, `tabs.tsx`, `separator.tsx`, `sheet.tsx`

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(ui): initialize Shadcn UI with base components"
```

---

## Task 2: Build AppLayout Business Component

The shared layout with sidebar navigation used by all three apps.

**Files:**
- Create: `packages/ui/src/components/app-layout.tsx`

- [ ] **Step 1: Implement AppLayout**

```tsx
// packages/ui/src/components/app-layout.tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): add AppLayout component with sidebar navigation"
```

---

## Task 3: Build EmployeeList Component

Pure display component for the 5000+ employee list. Intentionally NO virtualization in initial version.

**Files:**
- Create: `packages/ui/src/components/employee-list.tsx`

- [ ] **Step 1: Implement EmployeeList with intentional performance defects**

Key design: This component receives `data` as prop and renders ALL items (no virtualization). Each list item includes `expensiveComputation` — a synchronous loop that amplifies render cost.

```tsx
// packages/ui/src/components/employee-list.tsx
'use client'

import { Badge } from './ui/badge'
import { cn } from '../lib/utils'

export interface EmployeeListItem {
  id: string
  firstName: string
  lastName: string
  email: string
  department: string
  title: string
  avatar: string
}

interface EmployeeListProps {
  employees: EmployeeListItem[]
  selectedId?: string
  onSelect?: (id: string) => void
}

/**
 * Intentionally expensive computation to amplify render cost.
 * Used in Phase 3 baseline to demonstrate Long Tasks.
 * This will be optimized away in later phases.
 */
function expensiveComputation(timestamp: string): string {
  let result = ''
  // 1000 iterations of pointless string parsing
  for (let i = 0; i < 1000; i++) {
    const date = new Date(timestamp)
    result = date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }
  return result
}

export function EmployeeList({ employees, selectedId, onSelect }: EmployeeListProps) {
  return (
    <div className="space-y-1 overflow-auto h-[calc(100vh-8rem)]">
      <div className="text-sm text-muted-foreground mb-2 px-2">
        {employees.length} employees
      </div>
      {employees.map((emp) => {
        // Intentionally call expensive computation on every render
        const _formattedDate = expensiveComputation(new Date().toISOString())

        return (
          <button
            key={emp.id}
            onClick={() => onSelect?.(emp.id)}
            className={cn(
              'w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3',
              selectedId === emp.id
                ? 'bg-primary/10 border border-primary/20'
                : 'hover:bg-muted'
            )}
          >
            <img
              src={emp.avatar}
              alt={`${emp.firstName} ${emp.lastName}`}
              className="w-8 h-8 rounded-full"
            />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">
                {emp.firstName} {emp.lastName}
              </div>
              <div className="text-xs text-muted-foreground truncate">{emp.title}</div>
            </div>
            <Badge variant="secondary" className="text-xs shrink-0">
              {emp.department}
            </Badge>
          </button>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): add EmployeeList with intentional expensive computation for perf testing"
```

---

## Task 4: Build EmployeeForm Component

Controlled form component. State is managed by the parent (important for the defect injection pattern).

**Files:**
- Create: `packages/ui/src/components/employee-form.tsx`

- [ ] **Step 1: Implement EmployeeForm**

```tsx
// packages/ui/src/components/employee-form.tsx
'use client'

import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'

export interface EmployeeFormData {
  firstName: string
  lastName: string
  email: string
  department: string
  title: string
  salary: string
}

interface EmployeeFormProps {
  data: EmployeeFormData
  onChange: (field: keyof EmployeeFormData, value: string) => void
  onSubmit?: () => void
  isLoading?: boolean
}

export function EmployeeForm({ data, onChange, onSubmit, isLoading }: EmployeeFormProps) {
  const fields: Array<{ key: keyof EmployeeFormData; label: string; type?: string }> = [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'department', label: 'Department' },
    { key: 'title', label: 'Job Title' },
    { key: 'salary', label: 'Salary', type: 'number' },
  ]

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.()
      }}
      className="space-y-4 p-6 border rounded-lg bg-card"
    >
      <h2 className="text-lg font-semibold">Employee Details</h2>
      {fields.map(({ key, label, type }) => (
        <div key={key} className="space-y-2">
          <Label htmlFor={`field-${key}`}>{label}</Label>
          <Input
            id={`field-${key}`}
            type={type || 'text'}
            value={data[key]}
            onChange={(e) => onChange(key, e.target.value)}
          />
        </div>
      ))}
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): add EmployeeForm controlled component"
```

---

## Task 5: Build DashboardCard Component

Card container with built-in `generatedAt` timestamp display for cache verification.

**Files:**
- Create: `packages/ui/src/components/dashboard-card.tsx`

- [ ] **Step 1: Implement DashboardCard**

```tsx
// packages/ui/src/components/dashboard-card.tsx
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './ui/card'
import { Badge } from './ui/badge'
import { Skeleton } from './ui/skeleton'
import { type ReactNode } from 'react'

interface DashboardCardProps {
  title: string
  /** ISO timestamp from API response — shown as cache verification evidence */
  generatedAt?: string
  /** Whether data is currently loading */
  isLoading?: boolean
  /** Card content */
  children: ReactNode
  /** Optional: label like "Cached" or "Dynamic" */
  cacheStatus?: 'cached' | 'dynamic' | 'revalidated'
  /** Optional: action button (e.g., refresh) */
  action?: ReactNode
}

const cacheStatusConfig = {
  cached: { label: 'Cached', variant: 'secondary' as const },
  dynamic: { label: 'Dynamic', variant: 'destructive' as const },
  revalidated: { label: 'Revalidated', variant: 'default' as const },
}

export function DashboardCard({
  title,
  generatedAt,
  isLoading,
  children,
  cacheStatus,
  action,
}: DashboardCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="flex items-center gap-2">
          {cacheStatus && (
            <Badge variant={cacheStatusConfig[cacheStatus].variant}>
              {cacheStatusConfig[cacheStatus].label}
            </Badge>
          )}
          {action}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-[200px]" />
            <Skeleton className="h-4 w-[150px]" />
          </div>
        ) : (
          children
        )}
      </CardContent>
      {generatedAt && (
        <CardFooter className="pt-0">
          <p className="text-xs text-muted-foreground font-mono">
            Generated: {new Date(generatedAt).toLocaleTimeString()} ({generatedAt})
          </p>
        </CardFooter>
      )}
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(ui): add DashboardCard with generatedAt timestamp for cache verification"
```

---

## Task 6: Build PerfOverlay and Update Exports

**Files:**
- Create: `packages/ui/src/components/perf-overlay.tsx`
- Modify: `packages/ui/src/index.ts`

- [ ] **Step 1: Create PerfOverlay (wrapper around @repo/perf-utils PerfReporter)**

```tsx
// packages/ui/src/components/perf-overlay.tsx
'use client'

export { PerfReporter as PerfOverlay } from '@repo/perf-utils'
```

Note: The actual PerfReporter implementation is in `@repo/perf-utils`. This re-export makes it accessible from the UI package for convenience. Add `@repo/perf-utils` as dependency to `packages/ui/package.json` if not already present.

- [ ] **Step 2: Update packages/ui/src/index.ts with all exports**

```typescript
// packages/ui/src/index.ts

// Shadcn UI base components
export { Button } from './components/ui/button'
export { Input } from './components/ui/input'
export { Label } from './components/ui/label'
export { Badge } from './components/ui/badge'
export { Card, CardContent, CardHeader, CardTitle, CardFooter } from './components/ui/card'
export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table'
export { Skeleton } from './components/ui/skeleton'
export { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs'
export { Separator } from './components/ui/separator'

// Business components
export { AppLayout } from './components/app-layout'
export { EmployeeList, type EmployeeListItem } from './components/employee-list'
export { EmployeeForm, type EmployeeFormData } from './components/employee-form'
export { DashboardCard } from './components/dashboard-card'
export { PerfOverlay } from './components/perf-overlay'

// Utilities
export { cn } from './lib/utils'
```

Note: The exact Shadcn import paths may differ based on how `shadcn init` configured the project. Update paths accordingly.

- [ ] **Step 3: Verify the package compiles**

Run: `export PATH="/opt/homebrew/bin:$PATH" && cd /Users/y/Documents/code/demo/packages/ui && pnpm tsc --noEmit`
Expected: No TypeScript errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(ui): finalize all component exports and PerfOverlay re-export"
```

---

## Task 7: Wire UI Package Into One App (Smoke Test)

Pick `next-app` as the test target. Import `AppLayout` and verify it renders.

**Files:**
- Modify: `apps/next-app/app/layout.tsx`
- Modify: `apps/next-app/app/page.tsx`

- [ ] **Step 1: Import shared styles in layout.tsx**

```tsx
// apps/next-app/app/layout.tsx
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
```

- [ ] **Step 2: Use AppLayout in page.tsx**

```tsx
// apps/next-app/app/page.tsx
import { AppLayout } from '@repo/ui'

const navItems = [
  { label: 'Home', href: '/', isActive: true },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

export default function Home() {
  return (
    <AppLayout navItems={navItems} appName="Framework Comparison" frameworkLabel="Next.js App Router">
      <div>
        <h2 className="text-2xl font-bold mb-4">Welcome</h2>
        <p className="text-muted-foreground">Select a page from the sidebar to begin.</p>
      </div>
    </AppLayout>
  )
}
```

- [ ] **Step 3: Start next-app and verify layout renders**

Run: `export PATH="/opt/homebrew/bin:$PATH" && cd /Users/y/Documents/code/demo/apps/next-app && pnpm dev`
Visit: `http://localhost:3002`
Expected: See sidebar with "Framework Comparison", "Next.js App Router" label, and three nav items.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(next-app): integrate shared UI layout as smoke test"
```
