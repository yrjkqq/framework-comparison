# Phase 5: Final Report — Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to complete this phase.

**Goal:** Aggregate all benchmark data from Phase 3 and Phase 4 into a comprehensive comparison report with visualizations, analysis, and conclusions.

**Prerequisites:** Phase 3 and Phase 4 complete. All benchmark JSON files in `docs/benchmarks/`.

---

## Task 1: Aggregate Performance Data

**Files:**
- Create: `docs/benchmarks/scripts/aggregate.ts` (one-off Node script)
- Create: `docs/benchmarks/PERFORMANCE-REPORT.md`

- [ ] **Step 1: Write aggregation script**

Script reads all `docs/benchmarks/*.json` files, organizes data by app × phase, and outputs a summary table.

```typescript
// docs/benchmarks/scripts/aggregate.ts
import fs from 'fs'
import path from 'path'

const benchmarkDir = path.resolve(import.meta.dirname, '..')
const files = fs.readdirSync(benchmarkDir).filter(f => f.endsWith('.json'))

interface BenchmarkData {
  app: string
  route: string
  phase: number
  phaseLabel: string
  compilerEnabled: boolean
  metrics: {
    inp: { p50: number; p75: number; p99: number }
    longTasks: { count: number; maxDuration: number; totalDuration: number }
    react: { renderCount: number; avgRenderDuration: number; maxRenderDuration: number }
    vitals: { fcp: number; lcp: number; ttfb: number }
    bundleSize: { total: number; gzipped: number }
  }
}

const data: BenchmarkData[] = files.map(f => 
  JSON.parse(fs.readFileSync(path.join(benchmarkDir, f), 'utf-8'))
)

// Group by route
const byRoute = data.reduce((acc, d) => {
  (acc[d.route] = acc[d.route] || []).push(d)
  return acc
}, {} as Record<string, BenchmarkData[]>)

// Generate markdown table for each route
for (const [route, entries] of Object.entries(byRoute)) {
  console.log(`\n## ${route}\n`)
  console.log('| App | Phase | Compiler | INP p75 | Long Tasks | Max LT | Render Count | Avg Render |')
  console.log('|:---|:---|:---|:---|:---|:---|:---|:---|')
  
  entries
    .sort((a, b) => a.phase - b.phase || a.app.localeCompare(b.app))
    .forEach(e => {
      console.log(
        `| ${e.app} | ${e.phaseLabel} | ${e.compilerEnabled ? 'ON' : 'OFF'} ` +
        `| ${e.metrics.inp.p75}ms | ${e.metrics.longTasks.count} | ${e.metrics.longTasks.maxDuration}ms ` +
        `| ${e.metrics.react.renderCount} | ${e.metrics.react.avgRenderDuration.toFixed(1)}ms |`
      )
    })
}
```

Run: `export PATH="/opt/homebrew/bin:$PATH" && cd /Users/y/Documents/code/demo && npx tsx docs/benchmarks/scripts/aggregate.ts > docs/benchmarks/PERFORMANCE-TABLES.md`

---

## Task 2: Write Performance Report

**File:** `docs/benchmarks/PERFORMANCE-REPORT.md`

Structure:
```markdown
# Framework Performance Comparison Report

## Executive Summary
- One paragraph: which framework + config combo performed best overall
- Key surprise findings

## Methodology
- 4x CPU throttle, Chrome DevTools, 3-run median
- Test scenario descriptions (typing "John Smith", dashboard refresh flow)
- Environment: Node version, React 19.2, hardware specs

## /employees — Rendering Performance

### Results Table
(paste from PERFORMANCE-TABLES.md)

### Analysis
- Stage 1 → Stage 2: impact of manual optimization (memo + virtual scroll)
- Stage 2 → Stage 3: React Compiler effectiveness — did it replace React.memo?
- Stage 3 → Stage 4: optimal combination
- Which framework benefited most from Compiler?
- INP regression analysis: where are the remaining bottlenecks?

### Key Screenshots
(embed flame charts, React Profiler screenshots)

## /dashboard — Caching Behavior

### Cache Strategy Comparison Table
| Aspect | Next.js Pages | Next.js App Router | TanStack Start |
|:---|:---|:---|:---|
| Static data | getStaticProps+ISR | "use cache"+cacheLife | queryOptions+staleTime:∞ |
| Dynamic data | getServerSideProps | default (no cache) | queryOptions+short staleTime |
| Manual refresh | router.replace | revalidateTag | invalidateQueries |
| DX complexity | Low | Medium-High | Medium |
| Cache transparency | None | Opaque (need timestamps) | Explicit (Query devtools) |

### Findings
- Next.js 16 "use cache" vs old ISR: improvement or complexity trade-off?
- TanStack Query: is explicit cache control better than framework magic?
- Request Memoization verification results

## Bundle Size Comparison
| App | Total JS | Gzipped |
|:---|:---|:---|
| next-pages | X KB | Y KB |
| next-app | X KB | Y KB |
| tanstack-start | X KB | Y KB |

## Conclusions & Recommendations
1. For render-heavy pages: recommendation
2. For cache-heavy pages: recommendation
3. React Compiler verdict: does it replace manual optimization?
4. Overall DX comparison
```

---

## Task 3: Write Cache Verification Report

**File:** `docs/benchmarks/CACHE-VERIFICATION.md`

Document the timestamp-based cache verification results:
- Screenshots showing `generatedAt` before/after navigation
- Screenshots showing `generatedAt` before/after refresh
- Table summarizing which blocks retain cache across navigations

---

## Task 4: Final Cleanup

- [ ] Remove development-only console.logs
- [ ] Ensure all apps build without errors: `pnpm turbo run build`
- [ ] Update root README.md with project overview, how to run, and link to reports
- [ ] Final commit and tag

```bash
git add -A
git commit -m "docs: add comprehensive performance and cache comparison reports"
git tag phase-5-complete
```
