import type { ReactRenderSummary } from '../types.js'

const renderEntries: ReactRenderSummary['entries'] = []

export function onRenderCallback(
  id: string,
  phase: 'mount' | 'update',
  actualDuration: number,
  baseDuration: number,
  startTime: number,
  commitTime: number,
): void {
  renderEntries.push({ id, phase, actualDuration, baseDuration, startTime, commitTime })
}

export function getRenderSummary(): ReactRenderSummary {
  const durations = renderEntries.map((e) => e.actualDuration)
  return {
    renderCount: renderEntries.length,
    avgRenderDuration:
      durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0,
    maxRenderDuration: durations.length > 0 ? Math.max(...durations) : 0,
    entries: [...renderEntries],
  }
}

export function resetRenderSummary(): void {
  renderEntries.length = 0
}
