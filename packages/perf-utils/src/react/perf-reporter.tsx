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
          {m.name}:{' '}
          <span style={{ color: m.value > 200 ? '#ff4444' : '#00ff88' }}>
            {Math.round(m.value)}ms
          </span>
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
