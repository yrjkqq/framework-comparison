// Core metrics
export { measureINP } from './metrics/inp.js'
export { measureLCP } from './metrics/lcp.js'
export { measureFCP } from './metrics/fcp.js'
export { measureTTFB } from './metrics/ttfb.js'
export { observeLongTasks } from './metrics/long-tasks.js'

// React integration
export { onRenderCallback, getRenderSummary, resetRenderSummary } from './react/profiler.js'
export { PerfReporter } from './react/perf-reporter.js'

// Report
export { generateReport, formatReportAsJSON } from './report.js'

// Types
export type {
  MetricEntry,
  MetricCallback,
  Percentiles,
  LongTasksSummary,
  ReactRenderSummary,
  BenchmarkReport,
} from './types.js'
