import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  cacheComponents: true,
  transpilePackages: ['@repo/ui', '@repo/perf-utils'],
}

export default config
