import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@repo/ui', '@repo/perf-utils'],
  // React Compiler — toggle for benchmark comparison
  // experimental: { reactCompiler: true },
}

export default config
