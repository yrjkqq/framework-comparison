import { Skeleton } from '@repo/ui'

/**
 * EmployeesSkeleton provides a 50/50 split layout that matches the 
 * final Employee List and Form layout perfectly.
 */
export default function Loading() {
  return (
    <div className="flex gap-6 h-full animate-pulse">
      {/* Left Column (List) */}
      <div className="w-1/2 space-y-4">
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="space-y-2 mt-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>

      {/* Right Column (Form) */}
      <div className="w-1/2 space-y-6 pt-16">
        <div className="space-y-4 p-6 border rounded-lg bg-card text-card-foreground shadow-sm">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  )
}
