import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './ui/card'
import { Badge } from './ui/badge'
import { Skeleton } from './ui/skeleton'
import { type ReactNode } from 'react'

interface DashboardCardProps {
  title: string
  /** ISO timestamp from API response — shown as cache verification evidence */
  generatedAt?: string
  /** Whether data is currently loading */
  isLoading?: boolean
  /** Card content */
  children: ReactNode
  /** Optional: label like "Cached" or "Dynamic" */
  cacheStatus?: 'cached' | 'dynamic' | 'revalidated'
  /** Optional: action button (e.g., refresh) */
  action?: ReactNode
}

const cacheStatusConfig = {
  cached: { label: 'Cached', variant: 'secondary' as const },
  dynamic: { label: 'Dynamic', variant: 'destructive' as const },
  revalidated: { label: 'Revalidated', variant: 'default' as const },
}

export function DashboardCard({
  title,
  generatedAt,
  isLoading,
  children,
  cacheStatus,
  action,
}: DashboardCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="flex items-center gap-2">
          {cacheStatus && (
            <Badge variant={cacheStatusConfig[cacheStatus].variant}>
              {cacheStatusConfig[cacheStatus].label}
            </Badge>
          )}
          {action}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-[200px]" />
            <Skeleton className="h-4 w-[150px]" />
          </div>
        ) : (
          children
        )}
      </CardContent>
      {generatedAt && (
        <CardFooter className="pt-0">
          <p className="text-xs text-muted-foreground font-mono">
            Generated: {new Date(generatedAt).toLocaleTimeString()} ({generatedAt})
          </p>
        </CardFooter>
      )}
    </Card>
  )
}
