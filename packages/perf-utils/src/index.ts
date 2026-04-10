// Core metrics
export { measureINP } from './metrics/inp'
export { measureLCP } from './metrics/lcp'
export { measureFCP } from './metrics/fcp'
export { measureTTFB } from './metrics/ttfb'
export { observeLongTasks } from './metrics/long-tasks'

// React integration
export { onRenderCallback, getRenderSummary, resetRenderSummary } from './react/profiler'
export { PerfReporter } from './react/perf-reporter'

// Report
export { generateReport, formatReportAsJSON } from './report'

// Types
export type {
  MetricEntry,
  MetricCallback,
  Percentiles,
  LongTasksSummary,
  ReactRenderSummary,
  BenchmarkReport,
} from './types'
