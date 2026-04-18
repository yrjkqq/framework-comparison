import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('employee benchmark metrics', async ({ page }, testInfo) => {
  const cdpSession = await page.context().newCDPSession(page);
  await cdpSession.send('Performance.enable');

  await page.goto('/employees');
  
  // Wait for the text "Employees" or the actual data list
  await expect(page.getByPlaceholder('Type to filter...').first()).toBeVisible({ timeout: 15000 });

  // Let client React render finish mounting the 5000 virtual items
  await page.waitForTimeout(2000); 

  const rawMetrics = await cdpSession.send('Performance.getMetrics');
  const metricsMap = Object.fromEntries(rawMetrics.metrics.map(m => [m.name, m.value]));
  
  const navTiming = await page.evaluate(() => JSON.stringify(window.performance.timing));
  const parsedNavTiming = JSON.parse(navTiming);

  const ttfb = parsedNavTiming.responseStart - parsedNavTiming.requestStart;
  const loadTime = parsedNavTiming.loadEventEnd - parsedNavTiming.navigationStart;

  const results = {
    project: testInfo.project.name,
    timestamp: new Date().toISOString(),
    ttfb,
    loadTime,
    domNodes: metricsMap.Nodes,
    jsHeapUsedSize: metricsMap.JSHeapUsedSize,
    layoutDuration: metricsMap.LayoutDuration,
    recalcStyleDuration: metricsMap.RecalcStyleDuration,
  };

  const benchmarksDir = path.resolve(__dirname, '../../../docs/benchmarks');
  if (!fs.existsSync(benchmarksDir)) {
    fs.mkdirSync(benchmarksDir, { recursive: true });
  }

  const resultFile = path.join(benchmarksDir, `benchmark-${testInfo.project.name}.json`);
  fs.writeFileSync(resultFile, JSON.stringify(results, null, 2));
});
