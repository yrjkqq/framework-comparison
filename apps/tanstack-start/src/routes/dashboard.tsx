import { createFileRoute, useRouterState } from '@tanstack/react-router'
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query'
// Fallback to direct fetch for refresh action until RPC transformation issue is resolved
import { 
  AppLayout, 
  DashboardCard, 
  Button, 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@repo/ui'
import { visitStatsOptions, userActivityOptions } from '../api/stats'

/**
 * Server function to trigger data refresh on the mock server.
 * In TanStack Start, this ensures the action runs on the server side.
 */
/**
 * Fallback: Using direct fetch for data refresh to avoid current createServerFn TypeError.
 */
// const refreshStatsAction = ... (removed)

export const Route = createFileRoute('/dashboard')({
  loader: async ({ context }) => {
    // Prefetch all required data on the server during the navigation cycle.
    // This populates the dehydrated state that is sent to the client.
    await Promise.all([
      context.queryClient.ensureQueryData(visitStatsOptions),
      context.queryClient.ensureQueryData(userActivityOptions),
    ])
  },
  component: DashboardPage,
})

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

function DashboardPage() {
  const { data: visitStats } = useSuspenseQuery(visitStatsOptions)
  const { data: userActivity } = useSuspenseQuery(userActivityOptions)
  const queryClient = useQueryClient()
  const routerState = useRouterState()

  const handleRefresh = async () => {
    try {
      // 1. Trigger the server-side refresh via direct fetch
      await fetch('http://localhost:4000/api/stats/refresh', { method: 'POST' })
      
      // 2. Invalidate the query cache for everything under 'stats'.
      await queryClient.invalidateQueries({ queryKey: ['stats'] })
    } catch (error) {
      console.error('Refresh failed:', error)
    }
  }

  return (
    <AppLayout
      navItems={navItems.map(item => ({
        ...item, 
        isActive: routerState.location.pathname === item.href
      }))}
      appName="Framework Comparison"
      frameworkLabel="TanStack Start"
    >
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <div className="text-sm text-muted-foreground italic">
            TanStack Start: Query-based Cache (StaleTime)
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Block A: Visit Stats (Cached with Infinity staleTime) */}
          <DashboardCard
            title="Total Visits"
            generatedAt={visitStats.generatedAt}
            cacheStatus="cached"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">Visits</p>
                <p className="text-2xl font-bold tabular-nums">
                  {visitStats.data.totalVisits.toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">Unique</p>
                <p className="text-2xl font-bold tabular-nums">
                  {visitStats.data.uniqueVisitors.toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">Duration</p>
                <p className="text-xl font-semibold tabular-nums">
                  {visitStats.data.avgSessionDuration}s
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">Bounce</p>
                <p className="text-xl font-semibold tabular-nums">
                  {visitStats.data.bounceRate}%
                </p>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-4 italic">
              * staleTime: Infinity — updates only on manual invalidation
            </p>
          </DashboardCard>

          {/* Block B: User Activity (Short staleTime) */}
          <DashboardCard
            title="User Activity"
            generatedAt={userActivity.generatedAt}
            cacheStatus="dynamic"
          >
            <div className="space-y-3">
              <p className="text-sm font-medium">User: {userActivity.data.userName}</p>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="py-2">Action</TableHead>
                      <TableHead className="py-2">Target</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userActivity.data.recentActions.map((action, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="py-2 text-xs capitalize">{action.action}</TableCell>
                        <TableCell className="py-2 text-xs capitalize">{action.target}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 italic">
                * staleTime: 10s — refreshes on focus or interaction
              </p>
            </div>
          </DashboardCard>

          {/* Block C: Refresh Control via query invalidation */}
          <DashboardCard title="Data Control" cacheStatus="revalidated">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Using queryClient.invalidateQueries() ensures that even 'cached' blocks (staleTime: Infinity) are refetched immediately.
              </p>
              <Button onClick={handleRefresh} variant="default" className="w-full">
                🔄 Sync Latest Data
              </Button>
              <div className="p-2 bg-muted/30 rounded text-[10px] text-muted-foreground italic text-center">
                * Powered by invalidateQueries(['stats'])
              </div>
            </div>
          </DashboardCard>
        </div>
      </div>
    </AppLayout>
  )
}
