import { useState, useTransition, useCallback, useMemo } from 'react'
import { createFileRoute, Link, useRouterState } from '@tanstack/react-router'
import { AppLayout, EmployeeList, EmployeeForm, type EmployeeListItem, type EmployeeFormData } from '@repo/ui'

export const Route = createFileRoute('/employees')({
  loader: async () => {
    const res = await fetch('http://localhost:4000/api/employees', { cache: 'no-store' })
    const json = await res.json()
    return { employees: (json.data || []) as EmployeeListItem[] }
  },
  component: EmployeesPage,
})

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

const initialFormData: EmployeeFormData = {
  firstName: '',
  lastName: '',
  email: '',
  department: '',
  title: '',
  salary: '',
}

function EmployeesPage() {
  const { employees } = Route.useLoaderData()
  const routerState = useRouterState()
  const [isPending, startTransition] = useTransition()
  
  // Parent now only manages selection and search query
  const [selectedId, setSelectedId] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')

  // Removed manual memoization for Stage 3
  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
  }

  const handleSelect = (id: string) => {
    startTransition(() => {
      setSelectedId(id)
    })
  }

  const filteredEmployees = employees.filter(emp => 
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const emp = employees.find(e => e.id === selectedId)
  const selectedEmployeeData = emp ? {
    firstName: emp.firstName,
    lastName: emp.lastName,
    email: emp.email,
    department: emp.department,
    title: emp.title,
    salary: '100000',
  } : initialFormData

  return (
    <AppLayout 
      navItems={navItems.map(item => ({...item, isActive: routerState.location.pathname === item.href}))} 
      appName="Framework Comparison" 
      frameworkLabel="TanStack Start"
      renderLink={(props) => <Link to={props.href} className={props.className}>{props.children}</Link>}
    >
      <div className="flex gap-6 h-full">
        <div className="w-1/2 flex flex-col">
          <EmployeeList 
            employees={filteredEmployees} 
            selectedId={selectedId} 
            onSelect={handleSelect}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
          />
        </div>
        <div className="w-1/2 flex flex-col relative">
          <h2 className="text-xl font-bold mb-4">Edit Employee</h2>
          {isPending && (
            <div className="absolute inset-0 bg-background/50 z-10 flex items-center justify-center">
              <span className="text-sm font-medium animate-pulse">Switching...</span>
            </div>
          )}
          {/* Using key={selectedId} to reset form state when selection changes */}
          <EmployeeForm 
            key={selectedId} 
            initialData={selectedEmployeeData} 
            onSubmit={(data) => console.log('Saving...', data)} 
          />
        </div>
      </div>
    </AppLayout>
  )
}
