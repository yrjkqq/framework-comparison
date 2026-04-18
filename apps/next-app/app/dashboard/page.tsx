import { Suspense } from 'react'
import { Skeleton } from '@repo/ui'
import { BlockA } from './block-a'
import { BlockB } from './block-b'
import { BlockC } from './block-c'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="text-sm text-muted-foreground italic">
          App Router: Explicit 'use cache' (Next.js 16)
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Suspense fallback={<Skeleton className="h-48" />}>
          <BlockA />
        </Suspense>
        
        <Suspense fallback={<Skeleton className="h-48" />}>
          <BlockB />
        </Suspense>
        
        <Suspense fallback={<Skeleton className="h-48" />}>
          <BlockC />
        </Suspense>
      </div>
    </div>
  )
}
