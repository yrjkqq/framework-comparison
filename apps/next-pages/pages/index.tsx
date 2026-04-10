import Link from 'next/link'
import { useRouter } from 'next/router'
import { AppLayout } from '@repo/ui'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Employees', href: '/employees' },
  { label: 'Dashboard', href: '/dashboard' },
]

export default function Home() {
  const router = useRouter()
  return (
    <AppLayout 
      navItems={navItems.map(item => ({...item, isActive: router.pathname === item.href}))} 
      appName="Framework Comparison" 
      frameworkLabel="Next.js Pages Router"
      renderLink={(props) => <Link href={props.href} className={props.className}>{props.children}</Link>}
    >
      <div>
        <h2 className="text-2xl font-bold mb-4">Welcome</h2>
        <p className="text-muted-foreground">Select a page from the sidebar to begin.</p>
      </div>
    </AppLayout>
  )
}
