export default function Home() {
  return (
    <div>
      <h1>Next.js App Router</h1>
      <p>Port 3002 — Framework Comparison</p>
      <nav>
        <a href="/employees">Employees</a>
        {' | '}
        <a href="/dashboard">Dashboard</a>
      </nav>
    </div>
  )
}
