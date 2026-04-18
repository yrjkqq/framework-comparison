import { cookies } from 'next/headers'
import { DashboardCard, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@repo/ui'

export async function BlockB() {
  // Reading cookies makes this dynamic automatically in Next.js
  const cookieStore = await cookies()
  const userId = cookieStore.get('user-id')?.value || 'anonymous'

  // Verification of Request Memoization:
  // We perform TWO separate fetches for the same endpoint.
  // Next.js should memoize the second one automatically during a single render pass.
  const [res1, res2] = await Promise.all([
    fetch(`http://localhost:4000/api/stats/user-activity?userId=${userId}`),
    fetch(`http://localhost:4000/api/stats/user-activity?userId=${userId}`),
  ])
  
  const data1 = await res1.json()
  const data2 = await res2.json()

  // If request memoization is working, these timestamps should be IDENTICAL
  const memoizationSuccess = data1.generatedAt === data2.generatedAt

  return (
    <DashboardCard
      title="User Activity"
      generatedAt={data1.generatedAt}
      cacheStatus="dynamic"
    >
      <div className="space-y-3">
        <p className="text-sm font-medium">User: {data1.data.userName}</p>
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="py-2">Action</TableHead>
                <TableHead className="py-2">Target</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data1.data.recentActions.map((action: any, idx: number) => (
                <TableRow key={idx}>
                  <TableCell className="py-2 text-xs capitalize">{action.action}</TableCell>
                  <TableCell className="py-2 text-xs capitalize">{action.target}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        <div className="mt-4 p-2 bg-muted/50 rounded text-[10px] space-y-1">
          <p className="font-semibold uppercase text-muted-foreground">Internal verification:</p>
          <div className="flex justify-between">
            <span>Request Memoization:</span>
            <span className={memoizationSuccess ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
              {memoizationSuccess ? 'ACTIVE' : 'FAILED'}
            </span>
          </div>
          <p className="italic text-muted-foreground">
            * Reading cookies forces request-time execution
          </p>
        </div>
      </div>
    </DashboardCard>
  )
}
