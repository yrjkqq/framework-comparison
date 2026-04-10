import type { BenchmarkReport } from './types.js'

export function generateReport(partial: Omit<BenchmarkReport, 'timestamp'>): BenchmarkReport {
  return {
    ...partial,
    timestamp: new Date().toISOString(),
  }
}

export function formatReportAsJSON(report: BenchmarkReport): string {
  return JSON.stringify(report, null, 2)
}
