import { useState } from 'react'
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
  // THE CRITICAL ANTI-PATTERN: State for BOTH components lifted to parent.
  // Typing in EmployeeForm causes the massive EmployeeList to re-render.
  const [selectedId, setSelectedId] = useState<string>('')
  const [formData, setFormData] = useState<EmployeeFormData>(initialFormData)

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
        salary: '100000', // Mock data since it's not from list
      })
    }
  }

  return (
    <AppLayout 
      navItems={navItems.map(item => ({...item, isActive: router.pathname === item.href}))} 
      appName="Framework Comparison" 
      frameworkLabel="Next.js Pages Router"
      renderLink={(props) => <Link href={props.href} className={props.className}>{props.children}</Link>}
    >
      <div className="flex gap-6 h-full">
        <div className="w-1/2 flex flex-col">
          <h2 className="text-xl font-bold mb-4">Employees Directory</h2>
          <EmployeeList employees={employees} selectedId={selectedId} onSelect={handleSelect} />
        </div>
        <div className="w-1/2 flex flex-col">
          <h2 className="text-xl font-bold mb-4">Edit Employee</h2>
          <EmployeeForm data={formData} onChange={handleFormChange} />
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
