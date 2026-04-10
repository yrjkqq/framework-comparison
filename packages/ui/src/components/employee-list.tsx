'use client'

import { Badge } from './ui/badge'
import { cn } from '../lib/utils'

export interface EmployeeListItem {
  id: string
  firstName: string
  lastName: string
  email: string
  department: string
  title: string
  avatar: string
}

interface EmployeeListProps {
  employees: EmployeeListItem[]
  selectedId?: string
  onSelect?: (id: string) => void
}

/**
 * Intentionally expensive computation to amplify render cost.
 * Used in Phase 3 baseline to demonstrate Long Tasks.
 * This will be optimized away in later phases.
 */
function expensiveComputation(timestamp: string): string {
  let result = ''
  // 1000 iterations of pointless string parsing
  for (let i = 0; i < 1000; i++) {
    const date = new Date(timestamp)
    result = date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }
  return result
}

export function EmployeeList({ employees, selectedId, onSelect }: EmployeeListProps) {
  return (
    <div className="space-y-1 overflow-auto h-[calc(100vh-8rem)]">
      <div className="text-sm text-muted-foreground mb-2 px-2">
        {employees.length} employees
      </div>
      {employees.map((emp) => {
        // Intentionally call expensive computation on every render
        const _formattedDate = expensiveComputation(new Date().toISOString())

        return (
          <button
            key={emp.id}
            onClick={() => onSelect?.(emp.id)}
            className={cn(
              'w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3',
              selectedId === emp.id
                ? 'bg-primary/10 border border-primary/20'
                : 'hover:bg-muted'
            )}
          >
            <img
              src={emp.avatar}
              alt={`${emp.firstName} ${emp.lastName}`}
              className="w-8 h-8 rounded-full"
            />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">
                {emp.firstName} {emp.lastName}
              </div>
              <div className="text-xs text-muted-foreground truncate">{emp.title}</div>
            </div>
            <Badge variant="secondary" className="text-xs shrink-0">
              {emp.department}
            </Badge>
          </button>
        )
      })}
    </div>
  )
}
