'use client'

import React, { useRef, memo, useMemo } from 'react'
import { Badge } from './ui/badge'
import { Input } from './ui/input'
import { cn } from '../lib/utils'
import { useVirtualizer } from '@tanstack/react-virtual'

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
 */
function expensiveComputation(timestamp: string): string {
  let result = ''
  // Reduced slightly for better interactivity in optimized mode, 
  // but still present to show the cost per row if windowing fails.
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

function EmployeeItem({ 
  emp, 
  isSelected, 
  onSelect 
}: { 
  emp: EmployeeListItem; 
  isSelected: boolean; 
  onSelect: (id: string) => void 
}) {
  // Expense is now isolated to the individual item component
  const _formattedDate = typeof window !== 'undefined' ? expensiveComputation(new Date().toISOString()) : ''

  return (
    <button
      onClick={() => onSelect(emp.id)}
      className={cn(
        'w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3',
        isSelected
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
}

export function EmployeeList({ 
  employees, 
  selectedId, 
  onSelect, 
  searchQuery, 
  onSearchChange 
}: EmployeeListProps) {
  const parentRef = useRef<HTMLDivElement>(null)

  // Virtualization is the most powerful optimization for large lists
  const rowVirtualizer = useVirtualizer({
    count: employees.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 64, // Approximated height of each row
    overscan: 5,
  })

  const virtualItems = rowVirtualizer.getVirtualItems()

  return (
    <div className="space-y-4 flex flex-col h-[calc(100vh-8rem)]">
      <div className="px-2 space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Search Employees (Stage 4: Optimal)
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

      <div 
        ref={parentRef}
        className="overflow-auto flex-1 pr-2"
        style={{ scrollbarWidth: 'thin' }}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {virtualItems.map((virtualRow) => {
            const emp = employees[virtualRow.index]
            if (!emp) return null
            return (
              <div
                key={virtualRow.key}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <EmployeeItem 
                  emp={emp} 
                  isSelected={selectedId === emp.id}
                  onSelect={onSelect ?? (() => {})} 
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
