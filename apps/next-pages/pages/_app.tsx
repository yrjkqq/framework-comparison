import type { AppProps } from 'next/app'
import '@repo/ui/styles'
import { PerfOverlay } from '@repo/ui'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Component {...pageProps} />
      <PerfOverlay showOverlay={process.env.NODE_ENV === 'development'} />
    </>
  )
}
