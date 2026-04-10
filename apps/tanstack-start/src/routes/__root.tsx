import { createRootRoute, Outlet, ScrollRestoration } from '@tanstack/react-router'
import { Meta, Scripts } from '@tanstack/react-start'
import { PerfOverlay } from '@repo/ui'
import '@repo/ui/styles'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  return (
    <html lang="en">
      <head>
        <Meta />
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
