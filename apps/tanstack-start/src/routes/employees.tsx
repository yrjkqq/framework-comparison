import { useState } from 'react'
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
  
  // THE CRITICAL ANTI-PATTERN: State for BOTH components lifted to parent.
  // Typing in EmployeeForm or search triggers a re-render of the massive list.
  const [selectedId, setSelectedId] = useState<string>('')
  const [formData, setFormData] = useState<EmployeeFormData>(initialFormData)
  const [searchQuery, setSearchQuery] = useState('')

  const handleFormChange = (field: keyof EmployeeFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSelect = (id: string) => {
    setSelectedId(id)
    const emp = employees.find(e => e.id === id)
    if (emp) {
      setFormData({
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        department: emp.department,
        title: emp.title,
        salary: '100000', // Mock data
      })
    }
  }

  const filteredEmployees = employees.filter(emp => 
    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  )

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
            onSearchChange={setSearchQuery}
          />
        </div>
        <div className="w-1/2 flex flex-col">
          <h2 className="text-xl font-bold mb-4">Edit Employee</h2>
          <EmployeeForm data={formData} onChange={handleFormChange} />
        </div>
      </div>
    </AppLayout>
  )
}
