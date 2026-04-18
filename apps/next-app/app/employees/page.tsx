import { EmployeesClient } from './client-page'

/**
 * EmployeesLoader handles the actual data fetching.
 */
async function EmployeesLoader() {
  let employees = []
  try {
    const res = await fetch('http://localhost:4000/api/employees', { cache: 'no-store' })
    if (!res.ok) throw new Error('Failed to fetch employees')
    const json = await res.json()
    employees = json.data || []
  } catch (error) {
    console.error('Failed to fetch employees:', error)
  }

  return <EmployeesClient employees={employees} />
}

export default async function EmployeesPage() {
  // Note: AppLayout is handled by the root layout.tsx
  // loading.tsx in this directory handles the initial loading skeleton.
  return <EmployeesLoader />
}
