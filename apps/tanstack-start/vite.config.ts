import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  server: {
    port: 3003,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      appDirectory: 'src',
    }),
    tsconfigPaths(),
    react(),
  ],
  ssr: {
    noExternal: ['@repo/ui', '@repo/perf-utils'],
  },
})
