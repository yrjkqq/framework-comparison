import { onTTFB } from 'web-vitals'
import type { MetricEntry, MetricCallback } from '../types.js'

export function measureTTFB(callback: MetricCallback): void {
  onTTFB((metric) => {
    callback({
      name: 'TTFB',
      value: metric.value,
      timestamp: Date.now(),
    })
  })
}
