import type { LongTasksSummary } from '../types'

export function observeLongTasks(): {
  getSummary: () => LongTasksSummary
  reset: () => void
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
        tbt: entries.reduce((sum, e) => sum + Math.max(0, e.duration - 50), 0),
        entries: [...entries],
      }
    },
    reset() {
      entries.length = 0
    },
    disconnect() {
      observer?.disconnect()
    },
  }
}
