export interface Employee {
  id: string
  firstName: string
  lastName: string
  email: string
  department: string
  title: string
  salary: number
  startDate: string
  avatar: string
  createdAt: string
}

export interface EmployeeListResponse {
  data: Employee[]
  total: number
  generatedAt: string
}

export interface EmployeeDetailResponse {
  data: Employee
  generatedAt: string
}

export interface StatsResponse {
  data: {
    totalVisits: number
    uniqueVisitors: number
    avgSessionDuration: number
    bounceRate: number
  }
  generatedAt: string
}

export interface UserActivityResponse {
  data: {
    userId: string
    userName: string
    recentActions: Array<{
      action: string
      target: string
      timestamp: string
    }>
    lastLogin: string
  }
  generatedAt: string
}

export interface RefreshResponse {
  success: boolean
  message: string
  refreshedAt: string
}
