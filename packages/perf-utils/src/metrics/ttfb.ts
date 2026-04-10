import { onTTFB } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types'

export function measureTTFB(callback: MetricCallback): void {
  onTTFB((metric) => {
    callback({
      name: 'TTFB',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
