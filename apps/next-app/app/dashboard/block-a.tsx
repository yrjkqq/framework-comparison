import { DashboardCard } from '@repo/ui'
import { cacheLife, cacheTag } from 'next/cache'

async function getVisitStats() {
  'use cache'
  // cacheLife 'hours' is a built-in profile in Next.js 16
  cacheLife('hours')
  // We tag this function's result so we can purge it manually
  cacheTag('visit-stats')

  const res = await fetch('http://localhost:4000/api/stats/total-visits')
  if (!res.ok) throw new Error('Failed to fetch visit stats')
  return res.json()
}

export async function BlockA() {
  const data = await getVisitStats()
  
  return (
    <DashboardCard
      title="Total Visits"
      generatedAt={data.generatedAt}
      cacheStatus="cached"
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground uppercase">Visits</p>
          <p className="text-2xl font-bold tabular-nums">
            {data.data.totalVisits.toLocaleString()}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground uppercase">Unique</p>
          <p className="text-2xl font-bold tabular-nums">
            {data.data.uniqueVisitors.toLocaleString()}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground uppercase">Duration</p>
          <p className="text-xl font-semibold tabular-nums">
            {data.data.avgSessionDuration}s
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground uppercase">Bounce</p>
          <p className="text-xl font-semibold tabular-nums">
            {data.data.bounceRate}%
          </p>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground mt-4 italic">
        * Opted into explicit cache using 'use cache' and cacheLife('hours')
      </p>
    </DashboardCard>
  )
}
