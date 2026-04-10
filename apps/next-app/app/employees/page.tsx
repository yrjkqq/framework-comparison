import { EmployeesClient } from './client-page'

export const dynamic = 'force-dynamic'

export default async function EmployeesPage() {
  let employees = []
  try {
    const res = await fetch('http://localhost:4000/api/employees', { cache: 'no-store' })
    const json = await res.json()
    employees = json.data || []
  } catch (error) {
    console.error('Failed to fetch employees:', error)
  }

  return <EmployeesClient employees={employees} />
}
