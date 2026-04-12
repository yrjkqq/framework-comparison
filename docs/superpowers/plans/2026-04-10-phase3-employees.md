# Phase 3: /employees Performance Testing Ground — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement the `/` home page and `/employees` performance testing page in all three apps. The `/employees` page uses a "defect injection → gradual optimization" methodology with quantitative benchmarks at each stage.

**Architecture:** All three apps share components from `@repo/ui` and data from mock server at `:4000`. The `/employees` page follows a left-right split layout: employee list (left) + edit form (right). State is intentionally lifted to parent to cause unnecessary re-renders.

**Tech Stack:** React 19.2, @repo/ui (Shadcn), @repo/perf-utils, @tanstack/react-virtual (Phase 3 Stage 2+)

**Prerequisites:** Phase 2 complete. Shared UI components available. Mock server working.

**Important context:**
- PATH prefix: `export PATH="/opt/homebrew/bin:$PATH" &&`
- Mock server API: `http://localhost:4000/api/employees`
- TanStack Start routes in `src/routes/`, uses `createFileRoute`
- Next.js Pages Router uses `pages/` dir, Next.js App Router uses `app/` dir

---

## Task 1: Implement Home Page in All Three Apps

Each app's `/` route should use `AppLayout` from `@repo/ui` with framework-specific navigation.

**Files:**
- Modify: `apps/next-pages/pages/index.tsx`
- Modify: `apps/next-pages/pages/_app.tsx` (create if missing)
- Modify: `apps/next-app/app/page.tsx` (already has smoke test from Phase 2)
- Modify: `apps/next-app/app/layout.tsx`
- Modify: `apps/tanstack-start/src/routes/__root.tsx`
- Modify: `apps/tanstack-start/src/routes/index.tsx`

Key implementation points:
1. Each app wraps content in `<AppLayout>` with `frameworkLabel` set to its framework name
2. `navItems` array: Home (/), Employees (/employees), Dashboard (/dashboard)
3. For Next.js apps, use `<Link>` from `next/link` via `renderLink` prop
4. For TanStack Start, use `<Link>` from `@tanstack/react-router` via `renderLink` prop
5. Import `@repo/ui/styles` in the root layout/app
6. Include `<PerfOverlay showOverlay={process.env.NODE_ENV === 'development'} />` in the root layout

Verify all three apps show sidebar layout at their respective ports.

---

## Task 2: Implement /employees (Baseline - Stage 1) in next-pages

**THE CRITICAL ANTI-PATTERN:** State for BOTH the form AND the list is lifted into a single parent component. When the user types in the form, the entire 5000-item list re-renders.

**Files:**
- Create: `apps/next-pages/pages/employees.tsx`

Implementation requirements:
1. Fetch employees from `http://localhost:4000/api/employees` using `getServerSideProps`
2. In the page component, create TWO state variables in the SAME component:
   - `formData` (EmployeeFormData) — form state
   - `selectedId` (string) — which employee is selected
3. Both `EmployeeList` and `EmployeeForm` receive props from this parent
4. When user types in the form, `setFormData` triggers parent re-render → EmployeeList re-renders → 5000 items with expensive computation re-execute
5. **DO NOT** use React.memo, useMemo, useCallback, useTransition, or virtual scrolling
6. The `EmployeeList` component has `expensiveComputation` built-in (from Phase 2)

```tsx
// Simplified structure (implement fully):
export default function EmployeesPage({ employees }) {
  const [selectedId, setSelectedId] = useState('')
  const [formData, setFormData] = useState(initialFormData)

  // When user types → setFormData → parent re-renders → BOTH children re-render
  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <AppLayout ...>
      <div className="flex gap-6">
        <div className="w-1/2">
          <EmployeeList employees={employees} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
        <div className="w-1/2">
          <EmployeeForm data={formData} onChange={handleFormChange} />
        </div>
      </div>
    </AppLayout>
  )
}
```

---

## Task 3: Implement /employees (Baseline - Stage 1) in next-app

Same anti-pattern as Task 2 but using App Router conventions.

**Files:**
- Create: `apps/next-app/app/employees/page.tsx`

Key differences from next-pages:
1. The page component MUST be a Client Component (`'use client'`) because it holds state
2. Fetch employees in a `useEffect` or via a client-side fetch (since the page needs to be interactive)
3. Alternatively: create a Server Component wrapper that fetches data and passes to a Client Component child
4. Same state lifting anti-pattern as Task 2

---

## Task 4: Implement /employees (Baseline - Stage 1) in tanstack-start

**Files:**
- Create: `apps/tanstack-start/src/routes/employees.tsx`

Key differences:
1. Use `createFileRoute('/employees')` with a `loader` that fetches from mock server
2. Use `Route.useLoaderData()` to access the employee data
3. Same state lifting anti-pattern
4. The loader runs on the server, component is client-side

```tsx
export const Route = createFileRoute('/employees')({
  loader: async () => {
    const res = await fetch('http://localhost:4000/api/employees')
    return res.json()
  },
  component: EmployeesPage,
})
```

---

## Task 5: Stage 1 Performance Recording

**STOP CODING. This is a measurement task.**

- [ ] **Step 1: Start all services**

```bash
export PATH="/opt/homebrew/bin:$PATH"
cd /Users/y/Documents/code/demo
pnpm dev
```

- [ ] **Step 2: Record baseline for each app (Dual-Phase Protocol)**
 
For EACH app (ports 3001, 3002, 3003):
1. Open Chrome, navigate to the **Home page (/)**.
2. Open DevTools → Performance tab.
3. Enable **4x CPU slowdown** in Performance settings.
4. Click **Record**.

**Phase A: Navigation Transition**
- Click **"Employees"** in the sidebar.
- Wait for the list to fully render and the TBT monitor to stabilize.

**Phase B: Input Interaction**
- In the **Search** input on the left, type "John Smith" quickly (10 keystrokes).

5. Stop recording.
6. **Analyze the recording:**
   - **Transition Duration**: In the flame chart, measure from the `click` event on the sidebar link to the first green `paint` event of the employee list.
   - **Transition TBT**: Sum of all blocking portions (>50ms) of long tasks occurring between the click and the stable render.
   - **Hydration TBT**: (Specifically for SSR/Next.js) Blocking time attributed to the `hydrateRoot` or `commit` phase after navigation.
   - **INP (Typing)**: Check the Interaction to Next Paint value for the 10 keystrokes in Phase B.
   - **Long Task Count**: Total number of long tasks (>50ms) during both phases.
7. Save data as `docs/benchmarks/<app>-employees-stage1.json`
 
- [ ] **Step 3: Commit benchmark data**
 
```bash
export PATH="/opt/homebrew/bin:$PATH"
git add docs/benchmarks/
git commit -m "perf: stage 1 baseline benchmark data including transition and typing metrics"
```

---

## Task 6: Stage 2 — Manual Optimization

Apply classic React optimization techniques WITH React Compiler OFF.

**For ALL three apps, modify /employees to:**

1. **Split components:** Extract EmployeeList and EmployeeForm into separate child components with their OWN local state
2. **State colocation:** Move `formData` state DOWN into the EmployeeForm component. Parent only keeps `selectedId`
3. **React.memo:** Wrap EmployeeList in `React.memo` so it doesn't re-render when form state changes
4. **useTransition:** Wrap the `setSelectedId` call in `useTransition` so selecting an employee doesn't block input
5. **Virtual scrolling:** Replace the full list render with `@tanstack/react-virtual`
   - Install: `pnpm add @tanstack/react-virtual --filter next-pages --filter next-app --filter tanstack-start`
   - Only render visible rows (~20-30 at a time)

After optimization, re-record benchmarks (same protocol as Task 5) → save as `*-phase2.json`.

---

## Task 7: Stage 3 — React Compiler ON (Remove Manual Memo)

**For ALL three apps:**

1. **Setup React Compiler:**
   - Install dependencies: `pnpm add -D babel-plugin-react-compiler --filter next-pages --filter next-app --filter tanstack-start`
   - **Next.js Apps:** Update `next.config.ts` to include `experimental: { reactCompiler: true }`.
   - **TanStack Start:** Update `vite.config.ts` react plugin to include the compiler:
     ```ts
     react({
       babel: {
         plugins: [["babel-plugin-react-compiler", { target: "19" }]],
       },
     })
     ```
2. **Standardize Code:** Remove all manual `React.memo` and `useMemo`/`useCallback` wrappers added in Stage 2.
3. Observe: Does the Compiler achieve equivalent or better results than manual optimization?
4. Re-record benchmarks → save as `*-phase3.json`

---

## Task 8: Stage 4 — Optimal Combination

1. Keep React Compiler ON
2. Keep virtual scrolling
3. Keep `useTransition` for selection
4. Re-record benchmarks → save as `*-phase4.json`
5. Generate comparison table across all 4 stages × 3 apps

---

## Task 9: Generate Comparison Report

Create `docs/benchmarks/COMPARISON.md` with:
- Table: rows = metrics (Transition Duration, Transition TBT, INP p75, Long Tasks count, max Long Task), columns = app × stage
- Analysis: How do framework navigation patterns (RSC vs Client Loading) affect the baseline transition?
- Analysis: How does virtual scrolling affect initial transition vs. interactive typing?
- Embedded screenshots and conclusion on the most effective optimization path.
