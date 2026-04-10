import { onINP } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types'

export function measureINP(callback: MetricCallback): void {
  onINP((metric) => {
    callback({
      name: 'INP',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
