# Phase 1: Infrastructure & Shared Packages — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set up the complete Monorepo infrastructure, shared config packages, mock API server (Hono), and performance measurement utilities — everything needed before building UI or app pages.

**Architecture:** pnpm workspace with Turborepo orchestration. Five shared packages (`config-typescript`, `config-eslint`, `mock-server`, `perf-utils`, `ui`) and three app shells (`next-pages`, `next-app`, `tanstack-start`). Mock server runs on port 4000 serving consistent fake data via Hono. Perf-utils provides metrics collection components using `web-vitals` and `PerformanceObserver`.

**Tech Stack:** pnpm 9, Turborepo, TypeScript 5, ESLint 9 (flat config), Hono, @faker-js/faker, web-vitals 4, React 19.2

---

## Task 1: Finalize Root Workspace Config

The root `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.nvmrc`, and `.gitignore` already exist from the scaffold. This task adds the missing Prettier config and verifies pnpm install works.

**Files:**
- Create: `.prettierrc`
- Create: `.prettierignore`
- Modify: `package.json` (already exists)

- [ ] **Step 1: Create Prettier config**

```json
// .prettierrc
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100
}
```

- [ ] **Step 2: Create Prettier ignore file**

```
# .prettierignore
node_modules
.next
.output
.vinxi
dist
.turbo
pnpm-lock.yaml
```

- [ ] **Step 3: Run pnpm install to verify workspace resolution**

Run: `pnpm install`
Expected: Successful install with workspace packages linked. No errors about missing workspace dependencies.

- [ ] **Step 4: Verify turbo can discover all packages**

Run: `pnpm turbo run build --dry-run`
Expected: Output showing all 8 packages (3 apps + 5 packages) discovered. Build tasks listed for each.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: add prettier config, verify workspace setup"
```

---

## Task 2: Implement `packages/config-typescript`

Shared TypeScript configurations. Three presets: `base.json` (already exists), `nextjs.json` (already exists), `library.json` (already exists). This task verifies them and adds tsconfig files to consuming packages.

**Files:**
- Verify: `packages/config-typescript/base.json`
- Verify: `packages/config-typescript/nextjs.json`
- Verify: `packages/config-typescript/library.json`
- Create: `packages/mock-server/tsconfig.json`
- Create: `packages/perf-utils/tsconfig.json`
- Create: `packages/ui/tsconfig.json`

- [ ] **Step 1: Create tsconfig.json for mock-server**

```json
// packages/mock-server/tsconfig.json
{
  "extends": "@repo/config-typescript/library.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

- [ ] **Step 2: Create tsconfig.json for perf-utils**

```json
// packages/perf-utils/tsconfig.json
{
  "extends": "@repo/config-typescript/library.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create tsconfig.json for ui**

```json
// packages/ui/tsconfig.json
{
  "extends": "@repo/config-typescript/library.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Verify TypeScript can resolve the extended configs**

Run: `cd packages/mock-server && pnpm tsc --noEmit`
Expected: No errors (the placeholder `index.ts` should compile cleanly).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: add tsconfig.json to all library packages"
```

---

## Task 3: Implement `packages/config-eslint`

Shared ESLint 9 flat configs: one for Next.js apps, one for library packages.

**Files:**
- Modify: `packages/config-eslint/package.json` (already exists)
- Create: `packages/config-eslint/index.js`
- Create: `packages/config-eslint/next.js`
- Create: `packages/config-eslint/library.js`

- [ ] **Step 1: Create base ESLint config (index.js)**

```js
// packages/config-eslint/index.js
import tseslint from 'typescript-eslint'

/** @type {import('eslint').Linter.Config[]} */
export default [
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  {
    ignores: ['dist/', 'node_modules/', '.next/', '.output/', '.vinxi/', '.turbo/'],
  },
]
```

- [ ] **Step 2: Create Next.js ESLint config (next.js)**

```js
// packages/config-eslint/next.js
import baseConfig from './index.js'

/** @type {import('eslint').Linter.Config[]} */
export default [
  ...baseConfig,
  {
    settings: {
      next: {
        rootDir: '.',
      },
    },
  },
]
```

- [ ] **Step 3: Create library ESLint config (library.js)**

```js
// packages/config-eslint/library.js
import baseConfig from './index.js'

/** @type {import('eslint').Linter.Config[]} */
export default [...baseConfig]
```

- [ ] **Step 4: Add eslint.config.js to mock-server to verify it works**

```js
// packages/mock-server/eslint.config.js
import config from '@repo/config-eslint/library'
export default config
```

- [ ] **Step 5: Run lint on mock-server to verify**

Run: `cd packages/mock-server && pnpm eslint .`
Expected: No errors on the placeholder `src/index.ts`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: implement shared ESLint 9 flat configs"
```

---

## Task 4: Implement `packages/mock-server` — Data Layer

Build the fake data generation layer using @faker-js/faker with a fixed seed for consistency.

**Files:**
- Create: `packages/mock-server/src/data/employees.ts`
- Create: `packages/mock-server/src/data/stats.ts`
- Create: `packages/mock-server/src/types.ts`

- [ ] **Step 1: Define shared types**

```typescript
// packages/mock-server/src/types.ts
export interface Employee {
  id: string
  firstName: string
  lastName: string
  email: string
  department: string
  title: string
  salary: number
  startDate: string
  avatar: string
  createdAt: string
}

export interface EmployeeListResponse {
  data: Employee[]
  total: number
  generatedAt: string
}

export interface EmployeeDetailResponse {
  data: Employee
  generatedAt: string
}

export interface StatsResponse {
  data: {
    totalVisits: number
    uniqueVisitors: number
    avgSessionDuration: number
    bounceRate: number
  }
  generatedAt: string
}

export interface UserActivityResponse {
  data: {
    userId: string
    userName: string
    recentActions: Array<{
      action: string
      target: string
      timestamp: string
    }>
    lastLogin: string
  }
  generatedAt: string
}

export interface RefreshResponse {
  success: boolean
  message: string
  refreshedAt: string
}
```

- [ ] **Step 2: Implement employee data generator**

```typescript
// packages/mock-server/src/data/employees.ts
import { faker } from '@faker-js/faker'
import type { Employee } from '../types.js'

// Fixed seed for consistent data across runs
faker.seed(42)

const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Operations',
]

const TITLES: Record<string, string[]> = {
  Engineering: ['Software Engineer', 'Senior Engineer', 'Staff Engineer', 'Tech Lead', 'VP Engineering'],
  Product: ['Product Manager', 'Senior PM', 'Director of Product', 'VP Product'],
  Design: ['UI Designer', 'UX Designer', 'Senior Designer', 'Design Lead', 'VP Design'],
  Marketing: ['Marketing Specialist', 'Content Strategist', 'Marketing Manager', 'CMO'],
  Sales: ['Sales Rep', 'Account Executive', 'Sales Manager', 'VP Sales'],
  HR: ['HR Specialist', 'HR Manager', 'People Operations Lead', 'VP People'],
  Finance: ['Accountant', 'Financial Analyst', 'Finance Manager', 'CFO'],
  Operations: ['Ops Coordinator', 'Ops Manager', 'Director of Operations', 'COO'],
}

function generateEmployee(index: number): Employee {
  const department = DEPARTMENTS[index % DEPARTMENTS.length]!
  const titles = TITLES[department]!
  const title = titles[index % titles.length]!

  return {
    id: `emp-${String(index + 1).padStart(5, '0')}`,
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email().toLowerCase(),
    department,
    title,
    salary: faker.number.int({ min: 50000, max: 250000 }),
    startDate: faker.date.past({ years: 10 }).toISOString().split('T')[0]!,
    avatar: `https://i.pravatar.cc/150?u=${index}`,
    createdAt: faker.date.past({ years: 5 }).toISOString(),
  }
}

const EMPLOYEE_COUNT = 5200

// Generate once at module load time
let employees: Employee[] = Array.from({ length: EMPLOYEE_COUNT }, (_, i) => generateEmployee(i))

export function getAllEmployees(): Employee[] {
  return employees
}

export function getEmployeeById(id: string): Employee | undefined {
  return employees.find((e) => e.id === id)
}

export function updateEmployee(id: string, updates: Partial<Employee>): Employee | undefined {
  const index = employees.findIndex((e) => e.id === id)
  if (index === -1) return undefined
  employees[index] = { ...employees[index]!, ...updates, id }
  return employees[index]
}

export function resetEmployees(): void {
  faker.seed(42)
  employees = Array.from({ length: EMPLOYEE_COUNT }, (_, i) => generateEmployee(i))
}
```

- [ ] **Step 3: Implement stats data generator**

```typescript
// packages/mock-server/src/data/stats.ts
import { faker } from '@faker-js/faker'
import type { StatsResponse, UserActivityResponse } from '../types.js'

// Mutable version counter — incremented on refresh
let dataVersion = 1

export function getStaticStats(): StatsResponse {
  // Use version as seed so data changes on refresh
  faker.seed(1000 + dataVersion)
  return {
    data: {
      totalVisits: faker.number.int({ min: 1_000_000, max: 5_000_000 }),
      uniqueVisitors: faker.number.int({ min: 500_000, max: 2_000_000 }),
      avgSessionDuration: faker.number.float({ min: 120, max: 600, fractionDigits: 1 }),
      bounceRate: faker.number.float({ min: 20, max: 60, fractionDigits: 1 }),
    },
    generatedAt: new Date().toISOString(),
  }
}

export function getUserActivity(userId?: string): UserActivityResponse {
  // Always generates fresh data — no seed reset
  const actions = ['viewed', 'edited', 'created', 'deleted', 'commented']
  const targets = ['dashboard', 'employee profile', 'report', 'settings', 'team page']

  return {
    data: {
      userId: userId || 'user-001',
      userName: faker.person.fullName(),
      recentActions: Array.from({ length: 5 }, () => ({
        action: actions[faker.number.int({ min: 0, max: actions.length - 1 })]!,
        target: targets[faker.number.int({ min: 0, max: targets.length - 1 })]!,
        timestamp: faker.date.recent({ days: 1 }).toISOString(),
      })),
      lastLogin: faker.date.recent({ days: 1 }).toISOString(),
    },
    generatedAt: new Date().toISOString(),
  }
}

export function refreshData(): { version: number; refreshedAt: string } {
  dataVersion++
  return { version: dataVersion, refreshedAt: new Date().toISOString() }
}
```

- [ ] **Step 4: Verify types compile**

Run: `cd packages/mock-server && pnpm tsc --noEmit`
Expected: No TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(mock-server): implement data layer with faker-based employee and stats generators"
```

---

## Task 5: Implement `packages/mock-server` — API Routes

Wire up the Hono routes using the data layer from Task 4.

**Files:**
- Create: `packages/mock-server/src/routes/employees.ts`
- Create: `packages/mock-server/src/routes/stats.ts`
- Modify: `packages/mock-server/src/index.ts` (replace placeholder)

- [ ] **Step 1: Implement employee routes**

```typescript
// packages/mock-server/src/routes/employees.ts
import { Hono } from 'hono'
import { getAllEmployees, getEmployeeById, updateEmployee } from '../data/employees.js'

const employees = new Hono()

// GET /api/employees — returns full list with generatedAt timestamp
employees.get('/', async (c) => {
  const delayMs = Number(c.req.query('delay')) || 0
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs))
  }

  const data = getAllEmployees()
  return c.json({
    data,
    total: data.length,
    generatedAt: new Date().toISOString(),
  })
})

// GET /api/employees/:id — returns single employee
employees.get('/:id', async (c) => {
  const delayMs = Number(c.req.query('delay')) || 0
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs))
  }

  const employee = getEmployeeById(c.req.param('id'))
  if (!employee) {
    return c.json({ error: 'Employee not found' }, 404)
  }
  return c.json({
    data: employee,
    generatedAt: new Date().toISOString(),
  })
})

// PUT /api/employees/:id — updates employee fields
employees.put('/:id', async (c) => {
  // Always simulate 200ms processing delay
  await new Promise((r) => setTimeout(r, 200))

  const body = await c.req.json()
  const updated = updateEmployee(c.req.param('id'), body)
  if (!updated) {
    return c.json({ error: 'Employee not found' }, 404)
  }
  return c.json({
    data: updated,
    generatedAt: new Date().toISOString(),
  })
})

export { employees }
```

- [ ] **Step 2: Implement stats routes**

```typescript
// packages/mock-server/src/routes/stats.ts
import { Hono } from 'hono'
import { getStaticStats, getUserActivity, refreshData } from '../data/stats.js'

const stats = new Hono()

// GET /api/stats/total-visits — static data with generatedAt
stats.get('/total-visits', async (c) => {
  const delayMs = Number(c.req.query('delay')) || 0
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs))
  }

  return c.json(getStaticStats())
})

// GET /api/stats/user-activity — dynamic data, reads cookie for user ID
stats.get('/user-activity', async (c) => {
  const delayMs = Number(c.req.query('delay')) || 0
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs))
  }

  const userId = c.req.header('x-user-id') || c.req.query('userId') || undefined
  return c.json(getUserActivity(userId))
})

// POST /api/stats/refresh — triggers data version bump
stats.post('/refresh', async (c) => {
  const result = refreshData()
  return c.json({
    success: true,
    message: `Data refreshed to version ${result.version}`,
    refreshedAt: result.refreshedAt,
  })
})

export { stats }
```

- [ ] **Step 3: Rewrite index.ts to mount all routes**

Replace the placeholder `packages/mock-server/src/index.ts` entirely:

```typescript
// packages/mock-server/src/index.ts
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { employees } from './routes/employees.js'
import { stats } from './routes/stats.js'

const app = new Hono()

// Middleware
app.use('/*', cors())
app.use('/*', logger())

// Health check
app.get('/', (c) => {
  return c.json({
    name: 'Framework Comparison Mock API',
    version: '0.1.0',
    status: 'healthy',
    endpoints: [
      'GET  /api/employees',
      'GET  /api/employees/:id',
      'PUT  /api/employees/:id',
      'GET  /api/stats/total-visits',
      'GET  /api/stats/user-activity',
      'POST /api/stats/refresh',
    ],
  })
})

// Mount routes
app.route('/api/employees', employees)
app.route('/api/stats', stats)

// Start server
const port = Number(process.env.MOCK_PORT) || 4000

console.log(`
🚀 Mock API server running at http://localhost:${port}

  Endpoints:
    GET  http://localhost:${port}/api/employees
    GET  http://localhost:${port}/api/employees/:id
    PUT  http://localhost:${port}/api/employees/:id
    GET  http://localhost:${port}/api/stats/total-visits
    GET  http://localhost:${port}/api/stats/user-activity
    POST http://localhost:${port}/api/stats/refresh

  Options:
    ?delay=<ms>  Add artificial delay to any GET endpoint
`)

serve({ fetch: app.fetch, port })

export default app
```

- [ ] **Step 4: Install dependencies and start mock server**

Run: `pnpm install && cd packages/mock-server && pnpm dev`
Expected: Server starts, prints endpoint list, no crashes.

- [ ] **Step 5: Smoke test API endpoints**

Run (in a separate terminal):
```bash
# Health check
curl http://localhost:4000/ | jq .status
# Expected: "healthy"

# Employees list (check count)
curl http://localhost:4000/api/employees | jq '.total'
# Expected: 5200

# Single employee
curl http://localhost:4000/api/employees/emp-00001 | jq '.data.firstName'
# Expected: a name string

# Stats
curl http://localhost:4000/api/stats/total-visits | jq '.generatedAt'
# Expected: ISO timestamp string

# User activity
curl http://localhost:4000/api/stats/user-activity | jq '.data.recentActions | length'
# Expected: 5

# Refresh
curl -X POST http://localhost:4000/api/stats/refresh | jq '.success'
# Expected: true
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(mock-server): implement all Hono API routes with employee and stats endpoints"
```

---

## Task 6: Implement `packages/perf-utils` — Types & Core Metrics

Build the performance measurement types and core Web Vitals metric collectors.

**Files:**
- Create: `packages/perf-utils/src/types.ts`
- Create: `packages/perf-utils/src/metrics/inp.ts`
- Create: `packages/perf-utils/src/metrics/lcp.ts`
- Create: `packages/perf-utils/src/metrics/fcp.ts`
- Create: `packages/perf-utils/src/metrics/ttfb.ts`
- Create: `packages/perf-utils/src/metrics/long-tasks.ts`

- [ ] **Step 1: Define benchmark report types**

```typescript
// packages/perf-utils/src/types.ts
export interface MetricEntry {
  name: string
  value: number
  timestamp: number
}

export interface Percentiles {
  p50: number
  p75: number
  p99: number
}

export interface LongTasksSummary {
  count: number
  maxDuration: number
  totalDuration: number
  entries: Array<{ duration: number; startTime: number }>
}

export interface ReactRenderSummary {
  renderCount: number
  avgRenderDuration: number
  maxRenderDuration: number
  entries: Array<{
    id: string
    phase: 'mount' | 'update'
    actualDuration: number
    baseDuration: number
    startTime: number
    commitTime: number
  }>
}

export interface BenchmarkReport {
  app: string
  route: string
  phase: number
  phaseLabel: string
  compilerEnabled: boolean
  timestamp: string
  metrics: {
    inp: Percentiles
    longTasks: LongTasksSummary
    react: ReactRenderSummary
    vitals: {
      fcp: number
      lcp: number
      ttfb: number
    }
    bundleSize: {
      total: number
      gzipped: number
    }
  }
  environment: {
    node: string
    browser: string
    cpu: string
    throttling: string
  }
  screenshots: string[]
}

export type MetricCallback = (entry: MetricEntry) => void
```

- [ ] **Step 2: Implement INP metric collector**

```typescript
// packages/perf-utils/src/metrics/inp.ts
import { onINP } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types.js'

export function measureINP(callback: MetricCallback): void {
  onINP((metric) => {
    callback({
      name: 'INP',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
```

- [ ] **Step 3: Implement LCP metric collector**

```typescript
// packages/perf-utils/src/metrics/lcp.ts
import { onLCP } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types.js'

export function measureLCP(callback: MetricCallback): void {
  onLCP((metric) => {
    callback({
      name: 'LCP',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
```

- [ ] **Step 4: Implement FCP metric collector**

```typescript
// packages/perf-utils/src/metrics/fcp.ts
import { onFCP } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types.js'

export function measureFCP(callback: MetricCallback): void {
  onFCP((metric) => {
    callback({
      name: 'FCP',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
```

- [ ] **Step 5: Implement TTFB metric collector**

```typescript
// packages/perf-utils/src/metrics/ttfb.ts
import { onTTFB } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types.js'

export function measureTTFB(callback: MetricCallback): void {
  onTTFB((metric) => {
    callback({
      name: 'TTFB',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
```

- [ ] **Step 6: Implement Long Tasks observer**

```typescript
// packages/perf-utils/src/metrics/long-tasks.ts
import type { LongTasksSummary } from '../types.js'

export function observeLongTasks(): {
  getSummary: () => LongTasksSummary
  disconnect: () => void
} {
  const entries: Array<{ duration: number; startTime: number }> = []
  let observer: PerformanceObserver | null = null

  if (typeof PerformanceObserver !== 'undefined') {
    try {
      observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          entries.push({
            duration: entry.duration,
            startTime: entry.startTime,
          })
        }
      })
      observer.observe({ type: 'longtask', buffered: true })
    } catch {
      // longtask not supported in this browser
    }
  }

  return {
    getSummary(): LongTasksSummary {
      return {
        count: entries.length,
        maxDuration: entries.length > 0 ? Math.max(...entries.map((e) => e.duration)) : 0,
        totalDuration: entries.reduce((sum, e) => sum + e.duration, 0),
        entries: [...entries],
      }
    },
    disconnect() {
      observer?.disconnect()
    },
  }
}
```

- [ ] **Step 7: Verify types compile**

Run: `cd packages/perf-utils && pnpm tsc --noEmit`
Expected: No TypeScript errors.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(perf-utils): implement core metric collectors (INP, LCP, FCP, TTFB, Long Tasks)"
```

---

## Task 7: Implement `packages/perf-utils` — React Profiler & Reporter Component

Build the React integration layer: Profiler callback, PerfReporter component, and report generation.

**Files:**
- Create: `packages/perf-utils/src/react/profiler.ts`
- Create: `packages/perf-utils/src/react/perf-reporter.tsx`
- Create: `packages/perf-utils/src/report.ts`
- Modify: `packages/perf-utils/src/index.ts` (replace placeholder with real exports)

- [ ] **Step 1: Implement React Profiler onRender callback**

```tsx
// packages/perf-utils/src/react/profiler.ts
import type { ReactRenderSummary } from '../types.js'

const renderEntries: ReactRenderSummary['entries'] = []

export function onRenderCallback(
  id: string,
  phase: 'mount' | 'update',
  actualDuration: number,
  baseDuration: number,
  startTime: number,
  commitTime: number,
): void {
  renderEntries.push({ id, phase, actualDuration, baseDuration, startTime, commitTime })
}

export function getRenderSummary(): ReactRenderSummary {
  const durations = renderEntries.map((e) => e.actualDuration)
  return {
    renderCount: renderEntries.length,
    avgRenderDuration:
      durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0,
    maxRenderDuration: durations.length > 0 ? Math.max(...durations) : 0,
    entries: [...renderEntries],
  }
}

export function resetRenderSummary(): void {
  renderEntries.length = 0
}
```

- [ ] **Step 2: Implement PerfReporter React component**

```tsx
// packages/perf-utils/src/react/perf-reporter.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { measureINP } from '../metrics/inp.js'
import { measureLCP } from '../metrics/lcp.js'
import { measureFCP } from '../metrics/fcp.js'
import { measureTTFB } from '../metrics/ttfb.js'
import { observeLongTasks } from '../metrics/long-tasks.js'
import type { MetricEntry } from '../types.js'

interface PerfReporterProps {
  /** Whether to show the floating overlay in dev mode */
  showOverlay?: boolean
  /** Callback fired on each new metric entry */
  onMetric?: (entry: MetricEntry) => void
}

export function PerfReporter({ showOverlay = false, onMetric }: PerfReporterProps) {
  const [metrics, setMetrics] = useState<MetricEntry[]>([])
  const longTasksRef = useRef<ReturnType<typeof observeLongTasks> | null>(null)

  useEffect(() => {
    const handleMetric = (entry: MetricEntry) => {
      setMetrics((prev) => [...prev, entry])
      onMetric?.(entry)
    }

    measureINP(handleMetric)
    measureLCP(handleMetric)
    measureFCP(handleMetric)
    measureTTFB(handleMetric)
    longTasksRef.current = observeLongTasks()

    return () => {
      longTasksRef.current?.disconnect()
    }
  }, [onMetric])

  if (!showOverlay) return null

  const longTasks = longTasksRef.current?.getSummary()

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        background: 'rgba(0, 0, 0, 0.85)',
        color: '#00ff88',
        padding: '12px 16px',
        borderRadius: 8,
        fontFamily: 'monospace',
        fontSize: 12,
        lineHeight: 1.6,
        zIndex: 99999,
        minWidth: 220,
        pointerEvents: 'none',
      }}
    >
      <div style={{ fontWeight: 'bold', marginBottom: 4, color: '#fff' }}>⚡ Perf Monitor</div>
      {metrics.map((m, i) => (
        <div key={i}>
          {m.name}: <span style={{ color: m.value > 200 ? '#ff4444' : '#00ff88' }}>{Math.round(m.value)}ms</span>
        </div>
      ))}
      {longTasks && (
        <div style={{ borderTop: '1px solid #333', marginTop: 4, paddingTop: 4 }}>
          Long Tasks: {longTasks.count} (max: {Math.round(longTasks.maxDuration)}ms)
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Implement report generator**

```typescript
// packages/perf-utils/src/report.ts
import type { BenchmarkReport } from './types.js'

export function generateReport(
  partial: Omit<BenchmarkReport, 'timestamp'>,
): BenchmarkReport {
  return {
    ...partial,
    timestamp: new Date().toISOString(),
  }
}

export function formatReportAsJSON(report: BenchmarkReport): string {
  return JSON.stringify(report, null, 2)
}
```

- [ ] **Step 4: Update index.ts with all real exports**

```typescript
// packages/perf-utils/src/index.ts

// Core metrics
export { measureINP } from './metrics/inp.js'
export { measureLCP } from './metrics/lcp.js'
export { measureFCP } from './metrics/fcp.js'
export { measureTTFB } from './metrics/ttfb.js'
export { observeLongTasks } from './metrics/long-tasks.js'

// React integration
export { onRenderCallback, getRenderSummary, resetRenderSummary } from './react/profiler.js'
export { PerfReporter } from './react/perf-reporter.js'

// Report
export { generateReport, formatReportAsJSON } from './report.js'

// Types
export type {
  MetricEntry,
  MetricCallback,
  Percentiles,
  LongTasksSummary,
  ReactRenderSummary,
  BenchmarkReport,
} from './types.js'
```

- [ ] **Step 5: Verify everything compiles**

Run: `cd packages/perf-utils && pnpm tsc --noEmit`
Expected: No TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(perf-utils): add React Profiler integration, PerfReporter overlay, and report generator"
```

---

## Task 8: Scaffold App Shells

Create the minimal runnable shell for each of the three apps, just enough to confirm `pnpm dev` starts without errors.

**Files:**
- Create: `apps/next-pages/next.config.ts`
- Create: `apps/next-pages/tsconfig.json`
- Create: `apps/next-pages/pages/index.tsx`
- Create: `apps/next-app/next.config.ts`
- Create: `apps/next-app/tsconfig.json`
- Create: `apps/next-app/app/layout.tsx`
- Create: `apps/next-app/app/page.tsx`
- Create: `apps/tanstack-start/tsconfig.json`
- Create: `apps/tanstack-start/app.config.ts`
- Create: `apps/tanstack-start/app/routes/__root.tsx`
- Create: `apps/tanstack-start/app/routes/index.tsx`

- [ ] **Step 1: Scaffold next-pages shell**

```typescript
// apps/next-pages/next.config.ts
import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  // React Compiler — toggle for benchmark comparison
  // experimental: { reactCompiler: true },
}

export default config
```

```json
// apps/next-pages/tsconfig.json
{
  "extends": "@repo/config-typescript/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

```tsx
// apps/next-pages/pages/index.tsx
export default function Home() {
  return (
    <div>
      <h1>Next.js Pages Router</h1>
      <p>Port 3001 — Framework Comparison</p>
      <nav>
        <a href="/employees">Employees</a>
        {' | '}
        <a href="/dashboard">Dashboard</a>
      </nav>
    </div>
  )
}
```

- [ ] **Step 2: Scaffold next-app shell**

```typescript
// apps/next-app/next.config.ts
import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  // React Compiler — toggle for benchmark comparison
  // experimental: { reactCompiler: true },
  // Cache Components — Next.js 16 explicit caching
  // experimental: { cacheComponents: true },
}

export default config
```

```json
// apps/next-app/tsconfig.json
{
  "extends": "@repo/config-typescript/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

```tsx
// apps/next-app/app/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Next.js App Router — Framework Comparison',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

```tsx
// apps/next-app/app/page.tsx
export default function Home() {
  return (
    <div>
      <h1>Next.js App Router</h1>
      <p>Port 3002 — Framework Comparison</p>
      <nav>
        <a href="/employees">Employees</a>
        {' | '}
        <a href="/dashboard">Dashboard</a>
      </nav>
    </div>
  )
}
```

- [ ] **Step 3: Scaffold tanstack-start shell**

```json
// apps/tanstack-start/tsconfig.json
{
  "extends": "@repo/config-typescript/base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "paths": {
      "@/*": ["./app/*"]
    }
  },
  "include": ["app/**/*.ts", "app/**/*.tsx", "app.config.ts"],
  "exclude": ["node_modules"]
}
```

```typescript
// apps/tanstack-start/app.config.ts
import { defineConfig } from '@tanstack/react-start/config'

export default defineConfig({
  server: {
    port: 3003,
  },
})
```

```tsx
// apps/tanstack-start/app/routes/__root.tsx
import { createRootRoute, Outlet } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  return (
    <html lang="en">
      <body>
        <Outlet />
      </body>
    </html>
  )
}
```

```tsx
// apps/tanstack-start/app/routes/index.tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <div>
      <h1>TanStack Start</h1>
      <p>Port 3003 — Framework Comparison</p>
      <nav>
        <a href="/employees">Employees</a>
        {' | '}
        <a href="/dashboard">Dashboard</a>
      </nav>
    </div>
  )
}
```

- [ ] **Step 4: Install all dependencies**

Run: `pnpm install`
Expected: Clean install with all workspace links resolved.

- [ ] **Step 5: Verify next-pages starts**

Run: `cd apps/next-pages && pnpm dev`
Expected: Dev server starts on port 3001, no errors. Visit `http://localhost:3001` shows "Next.js Pages Router".

- [ ] **Step 6: Verify next-app starts**

Run: `cd apps/next-app && pnpm dev`
Expected: Dev server starts on port 3002, no errors. Visit `http://localhost:3002` shows "Next.js App Router".

- [ ] **Step 7: Verify tanstack-start starts**

Run: `cd apps/tanstack-start && pnpm dev`
Expected: Dev server starts on port 3003, no errors. Visit `http://localhost:3003` shows "TanStack Start".

- [ ] **Step 8: Verify `turbo dev` starts all services in parallel**

Run (from root): `pnpm dev`
Expected: All 4 services (mock-server + 3 apps) start in parallel. Turborepo shows parallel task output.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: scaffold all three app shells with minimal runnable pages"
```

---

## Task 9: Final Verification & Cleanup

End-to-end verification that the entire infrastructure works together.

- [ ] **Step 1: Run type-check across all packages**

Run: `pnpm turbo run type-check`
Expected: All packages pass with no TypeScript errors.

- [ ] **Step 2: Run lint across all packages**

Run: `pnpm turbo run lint`
Expected: All packages pass with no lint errors.

- [ ] **Step 3: Test mock-server → app integration**

Start `pnpm dev` (all services). In a browser, open `http://localhost:3001` and in browser console run:
```javascript
fetch('http://localhost:4000/api/employees').then(r => r.json()).then(d => console.log('Employees:', d.total))
```
Expected: `Employees: 5200`

- [ ] **Step 4: Commit final state**

```bash
git add -A
git commit -m "chore: phase 1 complete — infrastructure and shared packages ready"
```
