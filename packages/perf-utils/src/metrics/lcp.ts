import { onLCP } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types'

export function measureLCP(callback: MetricCallback): void {
  onLCP((metric) => {
    callback({
      name: 'LCP',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
