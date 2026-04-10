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
