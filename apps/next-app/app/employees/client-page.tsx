'use client'

import { useState, startTransition, useTransition } from 'react'
import { EmployeeList, EmployeeForm, type EmployeeListItem, type EmployeeFormData } from '@repo/ui'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

interface EmployeesClientProps {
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

export function EmployeesClient({ employees }: EmployeesClientProps) {
  const [isPending, startTransition] = useTransition()
  
  // Parent now only manages selection and search query
  const [selectedId, setSelectedId] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')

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
      <div className="w-1/2 flex flex-col relative" id="employee-form-container">
        <h2 className="text-xl font-bold mb-4">Edit Employee</h2>
        {isPending && (
          <div className="absolute inset-0 bg-background/50 z-10 flex items-center justify-center">
            <span className="text-sm font-medium animate-pulse">Switching...</span>
          </div>
        )}
        <EmployeeForm 
          key={selectedId} 
          initialData={selectedEmployeeData} 
          onSubmit={(data) => console.log('Saving...', data)} 
        />
      </div>
    </div>
  )
}
