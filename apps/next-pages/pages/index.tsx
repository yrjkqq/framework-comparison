export default function Home() {
  return (
    <div>
      <h1>Next.js Pages Router</h1>
      <p>Port 3001 — Framework Comparison</p>
      <nav>
        <a href="/employees">Employees</a>
        {' | '}
        <a href="/dashboard">Dashboard</a>
      </nav>
    </div>
  )
}
