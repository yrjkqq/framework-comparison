import { createFileRoute, Link, useRouterState } from '@tanstack/react-router'
import { AppLayout } from '@repo/ui'

export const Route = createFileRoute('/')({
  component: Home,
})

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

function Home() {
  const routerState = useRouterState()
  return (
    <AppLayout 
      navItems={navItems.map(item => ({...item, isActive: routerState.location.pathname === item.href}))} 
      appName="Framework Comparison" 
      frameworkLabel="TanStack Start"
      renderLink={(props) => <Link to={props.href} className={props.className}>{props.children}</Link>}
    >
      <div>
        <h2 className="text-2xl font-bold mb-4">Welcome</h2>
        <p className="text-muted-foreground">Select a page from the sidebar to begin.</p>
      </div>
    </AppLayout>
  )
}
