'use client'

import { Badge } from './ui/badge'
import { Input } from './ui/input'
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
  searchQuery?: string
  onSearchChange?: (value: string) => void
}

/**
 * Intentionally expensive computation to amplify render cost.
 * Used in Phase 3 baseline to demonstrate Long Tasks.
 * This will be optimized away in later phases.
 */
function expensiveComputation(timestamp: string): string {
  let result = ''
  // 20 iterations of pointless string parsing (Recalibrated for functional baseline)
  for (let i = 0; i < 20; i++) {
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

export function EmployeeList({ employees, selectedId, onSelect, searchQuery, onSearchChange }: EmployeeListProps) {
  return (
    <div className="space-y-4 flex flex-col h-[calc(100vh-8rem)]">
      <div className="px-2 space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Search Employees
        </label>
        <Input
          placeholder="Type to filter..."
          value={searchQuery}
          onChange={(e) => onSearchChange?.(e.target.value)}
          className="bg-muted/50"
        />
        <div className="text-sm text-muted-foreground">
          {employees.length} employees
        </div>
      </div>
      <div className="space-y-1 overflow-auto flex-1 pr-2">
      {employees.map((emp) => {
        // Intentionally call expensive computation on every render on the client only,
        // otherwise Node.js SSR will completely lock up on 5,000,000 toLocaleDateString calls.
        const _formattedDate = typeof window !== 'undefined' ? expensiveComputation(new Date().toISOString()) : ''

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
    </div>
  )
}
