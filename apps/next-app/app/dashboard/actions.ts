'use server'

import { revalidateTag } from 'next/cache'

export async function refreshDashboardData() {
  try {
    // 1. Tell mock server to bump data version
    await fetch('http://localhost:4000/api/stats/refresh', { method: 'POST' })
    
    // 2. Invalidate the explicit cache tag used by Block A
    // In Next.js 15+, revalidateTag requires a second argument (e.g., 'max')
    revalidateTag('visit-stats', 'max')
    
    return { success: true }
  } catch (error) {
    console.error('Refresh action failed:', error)
    return { success: false, error: 'Failed to refresh data' }
  }
}
