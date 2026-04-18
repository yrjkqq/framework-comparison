'use client'

import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'

export interface EmployeeFormData {
  firstName: string
  lastName: string
  email: string
  department: string
  title: string
  salary: string
}

interface EmployeeFormProps {
  initialData: EmployeeFormData
  onSubmit?: (data: EmployeeFormData) => void
  isLoading?: boolean
}

export function EmployeeForm({ initialData, onSubmit, isLoading }: EmployeeFormProps) {
  const [formData, setFormData] = useState<EmployeeFormData>(initialData)

  // Sync state when initialData changes (e.g. when selection changes but component is reused)
  // Although we intend to use 'key' to reset, it's safer to have this too.
  useEffect(() => {
    setFormData(initialData)
  }, [initialData])

  const handleFieldChange = (field: keyof EmployeeFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }
  const fields: Array<{ key: keyof EmployeeFormData; label: string; type?: string }> = [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'department', label: 'Department' },
    { key: 'title', label: 'Job Title' },
    { key: 'salary', label: 'Salary', type: 'number' },
  ]

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.(formData)
      }}
      className="space-y-4 p-6 border rounded-lg bg-card"
    >
      <h2 className="text-lg font-semibold">Employee Details</h2>
      {fields.map(({ key, label, type }) => (
        <div key={key} className="space-y-2">
          <Label htmlFor={`field-${key}`}>{label}</Label>
          <Input
            id={`field-${key}`}
            type={type || 'text'}
            value={formData[key]}
            onChange={(e) => handleFieldChange(key, e.target.value)}
          />
        </div>
      ))}
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  )
}
