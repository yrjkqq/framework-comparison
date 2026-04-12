'use client'

import React, { useEffect, useRef, useState } from 'react'
import { measureINP } from '../metrics/inp'
import { measureLCP } from '../metrics/lcp'
import { measureFCP } from '../metrics/fcp'
import { measureTTFB } from '../metrics/ttfb'
import { observeLongTasks } from '../metrics/long-tasks'
import type { MetricEntry } from '../types'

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
      setMetrics((prev) => {
        // Keep only unique metric types, updating with the latest value
        const filtered = prev.filter((m) => m.name !== entry.name)
        return [...filtered, entry]
      })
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
  const isBlocked = (longTasks?.maxDuration ?? 0) > 50

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        background: isBlocked ? 'rgba(220, 38, 38, 0.95)' : 'rgba(0, 0, 0, 0.85)',
        color: '#ffffff',
        padding: '12px 16px',
        borderRadius: 8,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace',
        fontSize: 12,
        lineHeight: 1.6,
        zIndex: 99999,
        minWidth: 240,
        pointerEvents: 'none',
        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        transition: 'background 0.2s ease',
        border: isBlocked ? '1px solid #ff0000' : '1px solid #333',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ fontWeight: 'bold' }}>⚡ Perf Monitor</div>
        <div style={{ fontSize: 10, opacity: 0.8 }}>
          {isBlocked ? 'MAIN THREAD BLOCKED' : 'IDLE'}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 4 }}>
        {metrics.sort((a, b) => a.name.localeCompare(b.name)).map((m, i) => (
          <React.Fragment key={i}>
            <div style={{ opacity: 0.9 }}>{m.name}:</div>
            <div style={{ fontWeight: 'bold', textAlign: 'right', color: m.value > 200 ? '#ffaeae' : '#00ff88' }}>
              {Math.round(m.value)}ms
            </div>
          </React.Fragment>
        ))}
      </div>

      {longTasks && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', marginTop: 8, paddingTop: 8, fontSize: 11 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Long Tasks:</span>
            <span>{longTasks.count}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Total Block (TBT):</span>
            <span style={{ color: longTasks.tbt > 500 ? '#ffaeae' : '#00ff88', fontWeight: 'bold' }}>
              {Math.round(longTasks.tbt)}ms
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Max Block:</span>
            <span style={{ color: longTasks.maxDuration > 100 ? '#ffaeae' : 'inherit' }}>
              {Math.round(longTasks.maxDuration)}ms
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
