import Link from 'next/link'
import { AppLayout } from '@repo/ui'

const navItems = [
  { label: 'Home', href: '/', isActive: true },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

export default function Home() {
  return (
    <AppLayout 
      navItems={navItems} 
      appName="Framework Comparison" 
      frameworkLabel="Next.js App Router"
      renderLink={(props) => <Link href={props.href} className={props.className}>{props.children}</Link>}
    >
      <div>
        <h2 className="text-2xl font-bold mb-4">Welcome</h2>
        <p className="text-muted-foreground">Select a page from the sidebar to begin.</p>
      </div>
    </AppLayout>
  )
}
