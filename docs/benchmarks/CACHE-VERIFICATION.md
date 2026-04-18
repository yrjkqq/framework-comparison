# Phase 4: Dashboard Cache Verification Report

> Generated: 2026-04-13  
> Test Environment: macOS, Node 25.8.2, Next.js 16.2.3, TanStack Start 1.167.x

## Overview

This report documents the caching behavior across three framework implementations of the `/dashboard` route. Each framework uses its native caching mechanism to demonstrate the spectrum from "no cache" to "explicit opt-in cache" to "query-based cache".

## Architecture

| Framework | Block A (Static) | Block B (Dynamic) | Block C (Invalidation) |
|---|---|---|---|
| **Next.js Pages** | `getServerSideProps` (no cache) | `getServerSideProps` (no cache) | N/A (re-fetches on navigation) |
| **Next.js App Router** | `'use cache'` + `cacheLife('hours')` + `cacheTag('visit-stats')` | `headers()` (forces request-time) | Server Action + `revalidateTag('visit-stats')` |
| **TanStack Start** | `queryOptions` + `staleTime: Infinity` | `queryOptions` + `staleTime: 10_000` | `invalidateQueries({ queryKey: ['stats'] })` |

## Test Protocol

Two identical HTTP GET requests to `/dashboard` were sent 5 seconds apart. The `generatedAt` timestamps in the SSR HTML response were compared.

## Results

### Next.js Pages Router (Port 3001) — Baseline

```
Request 1: 2026-04-13T02:44:09.091Z, 2026-04-13T02:44:09.092Z
Request 2: 2026-04-13T02:44:14.523Z, 2026-04-13T02:44:14.524Z
```

**✅ All timestamps changed.** Every request triggers a full SSR cycle via `getServerSideProps`. This is the expected baseline behavior — no caching at all.

### Next.js App Router (Port 3002) — Explicit `'use cache'`

```
Request 1 — Block A: 2026-04-13T02:40:41.055Z  |  Block B: 2026-04-13T02:44:09.344Z
Request 2 — Block A: 2026-04-13T02:40:41.055Z  |  Block B: 2026-04-13T02:44:14.730Z
                      ^^^^^^^^^^^^^^^^^^^^^^^^                ^^^^^^^^^^^^^^^^^^^^^^^^
                      IDENTICAL (cached!)                     DIFFERENT (dynamic!)
```

**✅ Cache is working correctly.**

- **Block A** was first generated at `02:40:41` and remained cached across both requests (4+ minutes later). The `'use cache'` directive + `cacheLife('hours')` profile ensured the data persisted.
- **Block B** changed on every request due to the `headers()` call which opts the component out of caching.
- **Key insight**: This is Next.js 16's new **explicit caching model** enabled by `cacheComponents: true`. Unlike the old implicit model, components are **uncached by default** and must explicitly opt in with `'use cache'`.

### TanStack Start (Port 3003) — Query-based Cache

```
Request 1: 2026-04-13T02:44:09.416Z, 2026-04-13T02:44:09.417Z
Request 2: 2026-04-13T02:44:14.789Z, 2026-04-13T02:44:14.791Z
```

**✅ Expected SSR behavior.** On the server side, `ensureQueryData` always fetches fresh data for each SSR render because the query cache lives in-memory per-request. The `staleTime` configuration takes effect on the **client side**:

- **Block A** (`staleTime: Infinity`): Once hydrated, the client will never refetch this data during navigation — it remains "fresh" until manually invalidated.
- **Block B** (`staleTime: 10_000`): Will refetch after 10 seconds of staleness or on window focus.
- **Block C** (`invalidateQueries`): Forces all `['stats']` queries to refetch immediately regardless of `staleTime`.

## Key Configuration

### next.config.ts (App Router)

```ts
const config: NextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  cacheComponents: true,  // Enables the new explicit caching model
  transpilePackages: ['@repo/ui', '@repo/perf-utils'],
}
```

### Known Issues & Resolutions

| Issue | Root Cause | Fix |
|---|---|---|
| App Router 500 error | `export const dynamic = 'force-dynamic'` in `employees/page.tsx` conflicting with `cacheComponents` | Removed the route segment config |
| `cacheLife`/`cacheTag` import errors | Initially used `unstable_` prefix, which is deprecated in 16.2.3 | Used stable imports from `next/cache` |
| OOM crash | Adding `dynamicIO: true` + `ppr: true` experimental flags | Removed — `cacheComponents` alone is sufficient |
| TanStack `createServerFn` TypeError | RPC transformation issue in current RC | Replaced with direct `fetch` for the refresh action |

## Conclusion

The three frameworks demonstrate fundamentally different caching philosophies:

1. **Next.js Pages Router**: No built-in caching — every navigation is a full server roundtrip.
2. **Next.js App Router (16)**: Server-side, component-level caching with explicit opt-in (`'use cache'`). Cache persists across requests and is invalidated via tags.
3. **TanStack Start**: Client-side query caching via `staleTime`. SSR always fetches fresh data, but client-side navigations benefit from the query cache.

The App Router's approach is unique in that it caches at the **server level** — subsequent requests from different users hit the same cached result. TanStack's approach caches at the **client level** — each user has their own query cache that persists during their session.
