import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'next-pages',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3001' },
    },
    {
      name: 'next-app',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3002' },
    },
    {
      name: 'tanstack-start',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3003' },
    },
  ],
});
