import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  // React Compiler — toggle for benchmark comparison
  // experimental: { reactCompiler: true },
  // Cache Components — Next.js 16 explicit caching
  // experimental: { cacheComponents: true },
}

export default config
