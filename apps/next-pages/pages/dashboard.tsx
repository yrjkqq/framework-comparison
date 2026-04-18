import { GetServerSideProps } from 'next'
import { useRouter } from 'next/router'
import Link from 'next/link'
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

interface DashboardPageProps {
  visitStats: {
    data: {
      totalVisits: number
      uniqueVisitors: number
      avgSessionDuration: number
      bounceRate: number
    }
    generatedAt: string
  }
  userActivity: {
    data: {
      userId: string
      userName: string
      recentActions: Array<{
        action: string
        target: string
        timestamp: string
      }>
    }
    generatedAt: string
  }
}

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

export default function DashboardPage({ visitStats, userActivity }: DashboardPageProps) {
  const router = useRouter()

  const handleRefresh = async () => {
    try {
      await fetch('http://localhost:4000/api/stats/refresh', { method: 'POST' })
      // Full page refresh in Pages Router to re-run getServerSideProps
      router.replace(router.asPath)
    } catch (error) {
      console.error('Refresh failed:', error)
    }
  }

  return (
    <AppLayout
      navItems={navItems.map(item => ({...item, isActive: router.pathname === item.href}))}
      appName="Framework Comparison"
      frameworkLabel="Next.js Pages Router"
      renderLink={(props) => <Link href={props.href} className={props.className}>{props.children}</Link>}
    >
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <div className="text-sm text-muted-foreground italic">
            Pages Router: No build-time or runtime caching
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Block A: Visit Stats */}
          <DashboardCard
            title="Total Visits"
            generatedAt={visitStats.generatedAt}
            cacheStatus="dynamic"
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
          </DashboardCard>

          {/* Block B: User Activity */}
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
            </div>
          </DashboardCard>

          {/* Block C: Refresh Control */}
          <DashboardCard title="Data Control" cacheStatus="revalidated">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Clicking the button below triggers a server-side refresh of all blocks by invalidating the data version.
              </p>
              <Button onClick={handleRefresh} variant="default" className="w-full">
                🔄 Sync Latest Data
              </Button>
            </div>
          </DashboardCard>
        </div>
      </div>
    </AppLayout>
  )
}

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const [statsRes, activityRes] = await Promise.all([
      fetch('http://localhost:4000/api/stats/total-visits'),
      fetch('http://localhost:4000/api/stats/user-activity'),
    ])
    
    return {
      props: {
        visitStats: await statsRes.json(),
        userActivity: await activityRes.json(),
      }
    }
  } catch (error) {
    console.error('Dashboard data fetch failed:', error)
    return {
      props: {
        visitStats: { data: {}, generatedAt: '' },
        userActivity: { data: {}, generatedAt: '' },
      }
    }
  }
}
