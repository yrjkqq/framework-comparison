'use client'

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
  data: EmployeeFormData
  onChange: (field: keyof EmployeeFormData, value: string) => void
  onSubmit?: () => void
  isLoading?: boolean
}

export function EmployeeForm({ data, onChange, onSubmit, isLoading }: EmployeeFormProps) {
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
        onSubmit?.()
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
            value={data[key]}
            onChange={(e) => onChange(key, e.target.value)}
          />
        </div>
      ))}
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  )
}
