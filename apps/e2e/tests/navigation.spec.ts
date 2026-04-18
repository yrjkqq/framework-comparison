import { test, expect } from '@playwright/test';

test('has title and can navigate', async ({ page }) => {
  await page.goto('/');
  
  // They all share the same Welcome text
  await expect(page.locator('h2').first()).toContainText('Welcome');
  
  // Navigate to Dashboard
  const dashboardLink = page.locator('a[href="/dashboard"]').first();
  await dashboardLink.click();
  
  // Verify Dashboard loads
  await expect(page.locator('h1', { hasText: 'Dashboard' })).toBeVisible();
});
