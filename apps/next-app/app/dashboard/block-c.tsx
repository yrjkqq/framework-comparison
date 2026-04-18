'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardCard, Button } from '@repo/ui'
import { refreshDashboardData } from './actions'

export function BlockC() {
  const router = useRouter()
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      const result = await refreshDashboardData()
      if (result.success) {
        // router.refresh() triggers a re-fetch of all server components 
        // while preserving client state.
        router.refresh()
      }
    } catch (error) {
      console.error('Refresh failed:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <DashboardCard title="Data Control" cacheStatus="revalidated">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          The "Sync" button triggers a Server Action that purges the 'visit-stats' tag. Block A will show new data while remaining cached for subsequent visits.
        </p>
        <Button 
          onClick={handleRefresh} 
          disabled={isRefreshing}
          variant="default" 
          className="w-full"
        >
          {isRefreshing ? 'Refreshing...' : '🔄 Sync Latest Data'}
        </Button>
        <div className="p-2 bg-muted/30 rounded text-[10px] text-muted-foreground italic">
          * Powered by revalidateTag('visit-stats')
        </div>
      </div>
    </DashboardCard>
  )
}
