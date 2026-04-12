export interface MetricEntry {
  name: string
  value: number
  timestamp: number
}

export interface Percentiles {
  p50: number
  p75: number
  p99: number
}

export interface LongTasksSummary {
  count: number
  maxDuration: number
  totalDuration: number
  tbt: number
  entries: Array<{ duration: number; startTime: number }>
}

export interface ReactRenderSummary {
  renderCount: number
  avgRenderDuration: number
  maxRenderDuration: number
  entries: Array<{
    id: string
    phase: 'mount' | 'update'
    actualDuration: number
    baseDuration: number
    startTime: number
    commitTime: number
  }>
}

export interface BenchmarkReport {
  app: string
  route: string
  phase: number
  phaseLabel: string
  compilerEnabled: boolean
  timestamp: string
  metrics: {
    inp: Percentiles
    longTasks: LongTasksSummary
    react: ReactRenderSummary
    vitals: {
      fcp: number
      lcp: number
      ttfb: number
    }
    bundleSize: {
      total: number
      gzipped: number
    }
  }
  environment: {
    node: string
    browser: string
    cpu: string
    throttling: string
  }
  screenshots: string[]
}

export type MetricCallback = (entry: MetricEntry) => void
