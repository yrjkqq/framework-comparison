import { faker } from '@faker-js/faker'
import type { Employee } from '../types.js'

// Fixed seed for consistent data across runs
faker.seed(42)

const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Operations',
]

const TITLES: Record<string, string[]> = {
  Engineering: [
    'Software Engineer',
    'Senior Engineer',
    'Staff Engineer',
    'Tech Lead',
    'VP Engineering',
  ],
  Product: ['Product Manager', 'Senior PM', 'Director of Product', 'VP Product'],
  Design: ['UI Designer', 'UX Designer', 'Senior Designer', 'Design Lead', 'VP Design'],
  Marketing: ['Marketing Specialist', 'Content Strategist', 'Marketing Manager', 'CMO'],
  Sales: ['Sales Rep', 'Account Executive', 'Sales Manager', 'VP Sales'],
  HR: ['HR Specialist', 'HR Manager', 'People Operations Lead', 'VP People'],
  Finance: ['Accountant', 'Financial Analyst', 'Finance Manager', 'CFO'],
  Operations: ['Ops Coordinator', 'Ops Manager', 'Director of Operations', 'COO'],
}

function generateEmployee(index: number): Employee {
  const department = DEPARTMENTS[index % DEPARTMENTS.length]!
  const titles = TITLES[department]!
  const title = titles[index % titles.length]!

  return {
    id: `emp-${String(index + 1).padStart(5, '0')}`,
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email().toLowerCase(),
    department,
    title,
    salary: faker.number.int({ min: 50000, max: 250000 }),
    startDate: faker.date.past({ years: 10 }).toISOString().split('T')[0]!,
    avatar: `https://i.pravatar.cc/150?u=${index}`,
    createdAt: faker.date.past({ years: 5 }).toISOString(),
  }
}

const EMPLOYEE_COUNT = 5200

// Generate once at module load time
let employees: Employee[] = Array.from({ length: EMPLOYEE_COUNT }, (_, i) => generateEmployee(i))

export function getAllEmployees(): Employee[] {
  return employees
}

export function getEmployeeById(id: string): Employee | undefined {
  return employees.find((e) => e.id === id)
}

export function updateEmployee(id: string, updates: Partial<Employee>): Employee | undefined {
  const index = employees.findIndex((e) => e.id === id)
  if (index === -1) return undefined
  employees[index] = { ...employees[index]!, ...updates, id }
  return employees[index]
}

export function resetEmployees(): void {
  faker.seed(42)
  employees = Array.from({ length: EMPLOYEE_COUNT }, (_, i) => generateEmployee(i))
}
