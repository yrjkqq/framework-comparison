import { faker } from '@faker-js/faker'
import type { StatsResponse, UserActivityResponse } from '../types.js'

// Mutable version counter — incremented on refresh
let dataVersion = 1

export function getStaticStats(): StatsResponse {
  // Use version as seed so data changes on refresh
  faker.seed(1000 + dataVersion)
  return {
    data: {
      totalVisits: faker.number.int({ min: 1_000_000, max: 5_000_000 }),
      uniqueVisitors: faker.number.int({ min: 500_000, max: 2_000_000 }),
      avgSessionDuration: faker.number.float({ min: 120, max: 600, fractionDigits: 1 }),
      bounceRate: faker.number.float({ min: 20, max: 60, fractionDigits: 1 }),
    },
    generatedAt: new Date().toISOString(),
  }
}

export function getUserActivity(userId?: string): UserActivityResponse {
  // Always generates fresh data — no seed reset
  const actions = ['viewed', 'edited', 'created', 'deleted', 'commented']
  const targets = ['dashboard', 'employee profile', 'report', 'settings', 'team page']

  return {
    data: {
      userId: userId || 'user-001',
      userName: faker.person.fullName(),
      recentActions: Array.from({ length: 5 }, () => ({
        action: actions[faker.number.int({ min: 0, max: actions.length - 1 })]!,
        target: targets[faker.number.int({ min: 0, max: targets.length - 1 })]!,
        timestamp: faker.date.recent({ days: 1 }).toISOString(),
      })),
      lastLogin: faker.date.recent({ days: 1 }).toISOString(),
    },
    generatedAt: new Date().toISOString(),
  }
}

export function refreshData(): { version: number; refreshedAt: string } {
  dataVersion++
  return { version: dataVersion, refreshedAt: new Date().toISOString() }
}
