import { onFCP } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types'

export function measureFCP(callback: MetricCallback): void {
  onFCP((metric) => {
    callback({
      name: 'FCP',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
