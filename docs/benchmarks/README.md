# Performance Benchmarks

This directory contains structured benchmark data from performance tests across all three framework apps.

## File Naming Convention

```
<app>-<route>-<phase>.json
```

Examples:
- `next-app-employees-phase1.json` — Next.js App Router, /employees, baseline
- `tanstack-start-employees-phase3.json` — TanStack Start, /employees, Compiler ON

## Phases (for /employees)

| Phase | Description | Compiler |
|:------|:-----------|:---------|
| 1 | Baseline (no optimization, defects injected) | OFF |
| 2 | Manual optimization (memo, useTransition, virtual list) | OFF |
| 3 | Compiler auto-optimization (remove manual memo) | ON |
| 4 | Optimal combination (Compiler + virtual list + useTransition) | ON |

## Test Protocol

- CPU Throttling: 4x slowdown in Chrome DevTools
- Repetitions: 3 runs, median values recorded
- Environment details recorded in each JSON file
