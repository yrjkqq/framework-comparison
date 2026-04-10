import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <div>
      <h1>TanStack Start</h1>
      <p>Port 3003 — Framework Comparison</p>
      <nav>
        <a href="/employees">Employees</a>
        {' | '}
        <a href="/dashboard">Dashboard</a>
      </nav>
    </div>
  )
}
