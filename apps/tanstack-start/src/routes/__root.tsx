import {
  createRootRoute,
  Outlet,
  ScrollRestoration,
  HeadContent,
  Scripts,
} from '@tanstack/react-router'
import { PerfOverlay } from '@repo/ui'
import '../index.css'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <PerfOverlay showOverlay={process.env.NODE_ENV === 'development'} />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}
