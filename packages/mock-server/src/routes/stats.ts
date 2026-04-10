import { Hono } from 'hono'
import { getStaticStats, getUserActivity, refreshData } from '../data/stats.js'

const stats = new Hono()

// GET /api/stats/total-visits — static data with generatedAt
stats.get('/total-visits', async (c) => {
  const delayMs = Number(c.req.query('delay')) || 0
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs))
  }

  return c.json(getStaticStats())
})

// GET /api/stats/user-activity — dynamic data, reads header for user ID
stats.get('/user-activity', async (c) => {
  const delayMs = Number(c.req.query('delay')) || 0
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs))
  }

  const userId = c.req.header('x-user-id') || c.req.query('userId') || undefined
  return c.json(getUserActivity(userId))
})

// POST /api/stats/refresh — triggers data version bump
stats.post('/refresh', async (c) => {
  const result = refreshData()
  return c.json({
    success: true,
    message: `Data refreshed to version ${result.version}`,
    refreshedAt: result.refreshedAt,
  })
})

export { stats }
