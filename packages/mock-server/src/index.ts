// @repo/mock-server - Shared Mock API (Hono)
// API endpoints will be implemented in Phase 1

import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

app.use('/*', cors())

app.get('/', (c) => {
  return c.json({
    name: 'Framework Comparison Mock API',
    version: '0.1.0',
    endpoints: [
      'GET  /api/employees',
      'GET  /api/employees/:id',
      'PUT  /api/employees/:id',
      'GET  /api/stats/total-visits',
      'GET  /api/stats/user-activity',
      'POST /api/stats/refresh',
    ],
  })
})

const port = 4000
console.log(`🚀 Mock server running at http://localhost:${port}`)

serve({ fetch: app.fetch, port })

export default app
