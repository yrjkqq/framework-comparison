# Phase 4: /dashboard Cache Verification — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement `/dashboard` in all three apps with framework-specific caching strategies. Each dashboard has 3 data blocks (A: static, B: dynamic, C: refresh), all showing `generatedAt` timestamps to visually verify cache behavior.

**Architecture:** Three data blocks per dashboard. Each framework uses its native caching mechanism. Mock server at `:4000` provides timestamped data.

**Tech Stack:** Next.js 16 `"use cache"` + `cacheLife` + `cacheTag` + Server Actions, TanStack Query v5 + `$server` functions

**Prerequisites:** Phase 3 complete. All apps have working `/employees` pages.

**Important context:**
- PATH prefix: `export PATH="/opt/homebrew/bin:$PATH" &&`
- Mock API endpoints for dashboard:
  - `GET http://localhost:4000/api/stats/total-visits` (static data)
  - `GET http://localhost:4000/api/stats/user-activity` (dynamic data)
  - `POST http://localhost:4000/api/stats/refresh` (trigger data refresh)

---

## Task 1: Implement /dashboard in next-pages

The simplest implementation. Pages Router has NO built-in fine-grained caching — serves as traditional baseline.

**Files:**
- Create: `apps/next-pages/pages/dashboard.tsx`

Implementation:
1. Use `getServerSideProps` to fetch BOTH `/api/stats/total-visits` AND `/api/stats/user-activity`
2. Pass both datasets as props

**Block A (Total Visits):**
- Display totalVisits, uniqueVisitors, avgSessionDuration, bounceRate
- Show `generatedAt` timestamp — this refreshes on EVERY page load (no cache)

**Block B (User Activity):**
- Display recentActions list
- Show `generatedAt` timestamp

**Block C (Refresh):**
- A button that calls `POST /api/stats/refresh` via client-side fetch
- On success, call `router.replace(router.asPath)` to force full page refresh
- This re-runs `getServerSideProps` → new data

Key observation to document: EVERY page navigation re-runs `getServerSideProps`. No caching whatsoever. Both Block A and B timestamps always match (same SSR cycle).

---

## Task 2: Implement /dashboard in next-app (Next.js 16 Cache Model)

**THIS IS THE MOST COMPLEX TASK.** Must demonstrate Next.js 16's explicit `"use cache"` model.

**Files:**
- Create: `apps/next-app/app/dashboard/page.tsx` (Server Component)
- Create: `apps/next-app/app/dashboard/block-a.tsx` (Server Component with cache)
- Create: `apps/next-app/app/dashboard/block-b.tsx` (Server Component, dynamic)
- Create: `apps/next-app/app/dashboard/block-c.tsx` (Client Component)
- Create: `apps/next-app/app/dashboard/actions.ts` (Server Actions)

**Step 1: Enable Cache Components in next.config.ts**

Uncomment/add: `experimental: { cacheComponents: true }` in `apps/next-app/next.config.ts`

**Step 2: Block A — Static with `"use cache"`**

```tsx
// apps/next-app/app/dashboard/block-a.tsx
import { DashboardCard } from '@repo/ui'

async function getVisitStats() {
  'use cache'
  // cacheLife('hours') — cache for 1 hour
  const { cacheLife } = await import('next/cache')
  cacheLife('hours')

  // cacheTag for manual invalidation
  const { cacheTag } = await import('next/cache')
  cacheTag('visit-stats')

  const res = await fetch('http://localhost:4000/api/stats/total-visits')
  return res.json()
}

export async function BlockA() {
  const data = await getVisitStats()
  return (
    <DashboardCard
      title="Total Visits"
      generatedAt={data.generatedAt}
      cacheStatus="cached"
    >
      {/* render stats */}
    </DashboardCard>
  )
}
```

**Key point:** The `"use cache"` directive makes this function's return value cached. Without it, Next.js 16 defaults to dynamic (no cache).

**Step 3: Block B — Dynamic (default behavior in Next.js 16)**

```tsx
// apps/next-app/app/dashboard/block-b.tsx
import { cookies } from 'next/headers'
import { DashboardCard } from '@repo/ui'

export async function BlockB() {
  // Reading cookies makes this dynamic automatically
  const cookieStore = await cookies()
  const userId = cookieStore.get('user-id')?.value || 'anonymous'

  // Two identical fetches — verify Request Memoization
  const [res1, res2] = await Promise.all([
    fetch(`http://localhost:4000/api/stats/user-activity?userId=${userId}`),
    fetch(`http://localhost:4000/api/stats/user-activity?userId=${userId}`),
  ])
  const data1 = await res1.json()
  const data2 = await res2.json()

  // If Request Memoization works, data1.generatedAt === data2.generatedAt
  return (
    <DashboardCard
      title="User Activity"
      generatedAt={data1.generatedAt}
      cacheStatus="dynamic"
    >
      {/* render activity */}
      <p className="text-xs text-muted-foreground mt-2">
        Request Memoization check: timestamps match = {String(data1.generatedAt === data2.generatedAt)}
      </p>
    </DashboardCard>
  )
}
```

**Step 4: Block C — Refresh via Server Action**

```tsx
// apps/next-app/app/dashboard/actions.ts
'use server'

import { revalidateTag } from 'next/cache'

export async function refreshDashboardData() {
  // 1. Tell mock server to bump version
  await fetch('http://localhost:4000/api/stats/refresh', { method: 'POST' })
  // 2. Invalidate the cache tag used by Block A
  revalidateTag('visit-stats')
}
```

```tsx
// apps/next-app/app/dashboard/block-c.tsx
'use client'

import { Button } from '@repo/ui'
import { refreshDashboardData } from './actions'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function BlockC() {
  const router = useRouter()
  const [isRefreshing, setIsRefreshing] = useState(false)

  async function handleRefresh() {
    setIsRefreshing(true)
    await refreshDashboardData()
    router.refresh()
    setIsRefreshing(false)
  }

  return (
    <DashboardCard title="Data Control" cacheStatus="revalidated">
      <Button onClick={handleRefresh} disabled={isRefreshing}>
        {isRefreshing ? 'Refreshing...' : '🔄 Sync Latest Data'}
      </Button>
      <p className="text-xs text-muted-foreground mt-2">
        Triggers revalidateTag('visit-stats') → Block A re-fetches
      </p>
    </DashboardCard>
  )
}
```

**Step 5: Dashboard Page (compose blocks)**

```tsx
// apps/next-app/app/dashboard/page.tsx
import { BlockA } from './block-a'
import { BlockB } from './block-b'
import { BlockC } from './block-c'
import { Suspense } from 'react'
import { Skeleton } from '@repo/ui'

export default function DashboardPage() {
  return (
    <AppLayout ...>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Suspense fallback={<Skeleton className="h-48" />}>
          <BlockA />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-48" />}>
          <BlockB />
        </Suspense>
        <BlockC />
      </div>
    </AppLayout>
  )
}
```

---

## Task 3: Implement /dashboard in tanstack-start

Uses TanStack Query for all data fetching and caching. No server-side magic.

**Files:**
- Create: `apps/tanstack-start/src/routes/dashboard.tsx`
- Create: `apps/tanstack-start/src/api/stats.ts` (queryOptions definitions)

**Step 1: Define query options**

```tsx
// apps/tanstack-start/src/api/stats.ts
import { queryOptions } from '@tanstack/react-query'

const MOCK_API = 'http://localhost:4000'

export const visitStatsOptions = queryOptions({
  queryKey: ['stats', 'total-visits'],
  queryFn: async () => {
    const res = await fetch(`${MOCK_API}/api/stats/total-visits`)
    return res.json()
  },
  staleTime: Infinity, // Never refetch automatically — equivalent to "cached"
})

export const userActivityOptions = queryOptions({
  queryKey: ['stats', 'user-activity'],
  queryFn: async () => {
    const res = await fetch(`${MOCK_API}/api/stats/user-activity`)
    return res.json()
  },
  staleTime: 10_000, // 10 seconds — equivalent to "short cache"
})
```

**Step 2: Create route with loader**

```tsx
// apps/tanstack-start/src/routes/dashboard.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query'
import { visitStatsOptions, userActivityOptions } from '../api/stats'
import { DashboardCard, Button } from '@repo/ui'
import { createServerFn } from '@tanstack/react-start/server'

// Type-safe server function for refresh
const refreshStats = createServerFn({ method: 'POST' }).handler(async () => {
  const res = await fetch('http://localhost:4000/api/stats/refresh', { method: 'POST' })
  return res.json()
})

export const Route = createFileRoute('/dashboard')({
  loader: async ({ context }) => {
    // Prefetch on server
    await Promise.all([
      context.queryClient.ensureQueryData(visitStatsOptions),
      context.queryClient.ensureQueryData(userActivityOptions),
    ])
  },
  component: DashboardPage,
})

function DashboardPage() {
  const { data: visitStats } = useSuspenseQuery(visitStatsOptions)
  const { data: userActivity } = useSuspenseQuery(userActivityOptions)
  const queryClient = useQueryClient()

  async function handleRefresh() {
    await refreshStats()
    // Invalidate specific queries — fine-grained cache control
    queryClient.invalidateQueries({ queryKey: ['stats'] })
  }

  return (
    <AppLayout ...>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard title="Total Visits" generatedAt={visitStats.generatedAt} cacheStatus="cached">
          {/* render stats */}
        </DashboardCard>
        <DashboardCard title="User Activity" generatedAt={userActivity.generatedAt} cacheStatus="dynamic">
          {/* render activity */}
        </DashboardCard>
        <DashboardCard title="Data Control" cacheStatus="revalidated">
          <Button onClick={handleRefresh}>🔄 Sync Latest Data</Button>
        </DashboardCard>
      </div>
    </AppLayout>
  )
}
```

Note: TanStack Start requires `QueryClient` to be set up in the router context. Add QueryClientProvider setup to `src/router.tsx`.

---

## Task 4: Cache Behavior Verification

Manual verification protocol:

1. **Start all 4 services** (`pnpm dev`)
2. **For each app, verify Block A (cached):**
   - Load `/dashboard`, note Block A's `generatedAt` timestamp
   - Navigate away, come back → timestamp should NOT change (cached)
   - For next-pages: timestamp WILL change (no cache) — document this
3. **For each app, verify Block B (dynamic):**
   - Reload page → Block B's `generatedAt` should change each time
4. **For each app, verify Block C (refresh):**
   - Click "Sync Latest Data"
   - Block A's timestamp should now change (cache invalidated)
5. **Document findings** in `docs/benchmarks/CACHE-VERIFICATION.md`

---

## Task 5: Commit and Tag

```bash
git add -A
git commit -m "feat: implement /dashboard with framework-specific caching strategies"
git tag phase-4-complete
```
