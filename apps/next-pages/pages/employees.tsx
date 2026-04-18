import { useState, useCallback, useTransition, useMemo } from 'react'
import { GetServerSideProps } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { AppLayout, EmployeeList, EmployeeForm, type EmployeeListItem, type EmployeeFormData } from '@repo/ui'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

interface EmployeesPageProps {
  employees: EmployeeListItem[]
}

const initialFormData: EmployeeFormData = {
  firstName: '',
  lastName: '',
  email: '',
  department: '',
  title: '',
  salary: '',
}

export default function EmployeesPage({ employees }: EmployeesPageProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  
  // Parent now only manages selection and search query
  const [selectedId, setSelectedId] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')

  // In Stage 3, we REMOVE useCallback and useMemo to test the compiler.
  // The compiler should handle these inline functions and filters.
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
      navItems={navItems.map(item => ({...item, isActive: router.pathname === item.href}))} 
      appName="Framework Comparison" 
      frameworkLabel="Next.js Pages Router"
      renderLink={(props) => <Link href={props.href} className={props.className}>{props.children}</Link>}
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

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const res = await fetch('http://localhost:4000/api/employees')
    const json = await res.json()
    return { props: { employees: json.data || [] } }
  } catch (error) {
    console.error('Failed to fetch employees:', error)
    return { props: { employees: [] } }
  }
}
