import type { AppProps } from 'next/app'
import '../styles/globals.css'
import { PerfOverlay } from '@repo/ui'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Component {...pageProps} />
      <PerfOverlay showOverlay={process.env.NODE_ENV === 'development'} />
    </>
  )
}
