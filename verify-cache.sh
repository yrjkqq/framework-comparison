#!/bin/bash
# Cache Verification Script for Phase 4 Dashboard
# Sends two identical requests 3 seconds apart, extracts timestamps to verify caching behavior

extract_timestamps() {
  local html="$1"
  local label="$2"
  # Look for generatedAt values in the SSR HTML by matching the ISO timestamp pattern
  echo "$html" | grep -o '[0-9]\{4\}-[0-9]\{2\}-[0-9]\{2\}T[0-9]\{2\}:[0-9]\{2\}:[0-9]\{2\}\.[0-9]*Z' | head -4
}

echo "============================================"
echo "  Cache Verification — Phase 4 Dashboard"
echo "============================================"
echo ""

# Request 1
echo ">>> Request 1"
R1_PAGES=$(curl -s http://localhost:3001/dashboard)
R1_APP=$(curl -s http://localhost:3002/dashboard)
R1_TS=$(curl -s http://localhost:3003/dashboard)

echo "  Next-Pages (3001):"
extract_timestamps "$R1_PAGES" | while read ts; do echo "    $ts"; done
echo "  Next-App (3002):"
extract_timestamps "$R1_APP" | while read ts; do echo "    $ts"; done
echo "  TanStack (3003):"
extract_timestamps "$R1_TS" | while read ts; do echo "    $ts"; done

echo ""
echo "... waiting 5 seconds ..."
sleep 5

# Request 2
echo ""
echo ">>> Request 2 (5s later)"
R2_PAGES=$(curl -s http://localhost:3001/dashboard)
R2_APP=$(curl -s http://localhost:3002/dashboard)
R2_TS=$(curl -s http://localhost:3003/dashboard)

echo "  Next-Pages (3001):"
extract_timestamps "$R2_PAGES" | while read ts; do echo "    $ts"; done
echo "  Next-App (3002):"
extract_timestamps "$R2_APP" | while read ts; do echo "    $ts"; done
echo "  TanStack (3003):"
extract_timestamps "$R2_TS" | while read ts; do echo "    $ts"; done

echo ""
echo "============================================"
echo "  Expected behavior:"
echo "  - Next-Pages: ALL timestamps change (no caching, SSR baseline)"
echo "  - Next-App Block A: SAME timestamp (cached via 'use cache')"
echo "  - Next-App Block B: DIFFERENT timestamp (dynamic via headers())"
echo "  - TanStack Block A: SAME timestamp (staleTime: Infinity)"
echo "  - TanStack Block B: May change (staleTime: 10s)"
echo "============================================"
