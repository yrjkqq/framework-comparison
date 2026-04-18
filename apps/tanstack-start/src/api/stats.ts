import { queryOptions } from '@tanstack/react-query'

const MOCK_API = 'http://localhost:4000'

export const visitStatsOptions = queryOptions({
  queryKey: ['stats', 'total-visits'],
  queryFn: async () => {
    const res = await fetch(`${MOCK_API}/api/stats/total-visits`)
    if (!res.ok) throw new Error('Failed to fetch visit stats')
    return res.json()
  },
  // In Stage 4, this is "cached" — never refetch automatically
  staleTime: Infinity,
})

export const userActivityOptions = queryOptions({
  queryKey: ['stats', 'user-activity'],
  queryFn: async () => {
    const res = await fetch(`${MOCK_API}/api/stats/user-activity`)
    if (!res.ok) throw new Error('Failed to fetch user activity')
    return res.json()
  },
  // In Stage 4, this is "dynamic" — refetch every 10 seconds or on focus
  staleTime: 10_000,
})
