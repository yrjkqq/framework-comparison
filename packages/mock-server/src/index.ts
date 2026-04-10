import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { employees } from './routes/employees.js'
import { stats } from './routes/stats.js'

const app = new Hono()

// Middleware
app.use('/*', cors())
app.use('/*', logger())

// Health check
app.get('/', (c) => {
  return c.json({
    name: 'Framework Comparison Mock API',
    version: '0.1.0',
    status: 'healthy',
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

// Mount routes
app.route('/api/employees', employees)
app.route('/api/stats', stats)

// Start server
const port = Number(process.env.MOCK_PORT) || 4000

console.log(`
🚀 Mock API server running at http://localhost:${port}

  Endpoints:
    GET  http://localhost:${port}/api/employees
    GET  http://localhost:${port}/api/employees/:id
    PUT  http://localhost:${port}/api/employees/:id
    GET  http://localhost:${port}/api/stats/total-visits
    GET  http://localhost:${port}/api/stats/user-activity
    POST http://localhost:${port}/api/stats/refresh

  Options:
    ?delay=<ms>  Add artificial delay to any GET endpoint
`)

serve({ fetch: app.fetch, port })

export default app
