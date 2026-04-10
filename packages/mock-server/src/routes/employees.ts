import { Hono } from 'hono'
import { getAllEmployees, getEmployeeById, updateEmployee } from '../data/employees.js'

const employees = new Hono()

// GET /api/employees — returns full list with generatedAt timestamp
employees.get('/', async (c) => {
  const delayMs = Number(c.req.query('delay')) || 0
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs))
  }

  const data = getAllEmployees()
  return c.json({
    data,
    total: data.length,
    generatedAt: new Date().toISOString(),
  })
})

// GET /api/employees/:id — returns single employee
employees.get('/:id', async (c) => {
  const delayMs = Number(c.req.query('delay')) || 0
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs))
  }

  const employee = getEmployeeById(c.req.param('id'))
  if (!employee) {
    return c.json({ error: 'Employee not found' }, 404)
  }
  return c.json({
    data: employee,
    generatedAt: new Date().toISOString(),
  })
})

// PUT /api/employees/:id — updates employee fields
employees.put('/:id', async (c) => {
  // Always simulate 200ms processing delay
  await new Promise((r) => setTimeout(r, 200))

  const body = await c.req.json()
  const updated = updateEmployee(c.req.param('id'), body)
  if (!updated) {
    return c.json({ error: 'Employee not found' }, 404)
  }
  return c.json({
    data: updated,
    generatedAt: new Date().toISOString(),
  })
})

export { employees }
