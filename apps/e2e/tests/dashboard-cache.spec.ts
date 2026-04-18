import { test, expect } from '@playwright/test';

test('dashboard cache loading verification', async ({ page }) => {
  // Wait for 1 second to make sure backend time progresses if it was already cached
  await page.waitForTimeout(1000);
  
  await page.goto('/dashboard');
  
  // Dashboard should be visible
  await expect(page.locator('h1', { hasText: 'Dashboard' })).toBeVisible();

  // If there's a cached time or last updated time, it should render
  // Right now we just ensure it doesn't crash
});
