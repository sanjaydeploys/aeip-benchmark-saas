import { test, expect } from '@playwright/test';
import axeCore from 'axe-core';

test('Login page accessibility', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  // inject axe
  await page.addScriptTag({ content: axeCore.source });
  const results = await page.evaluate(async () => {
    // @ts-ignore
    return await axe.run();
  });
  expect(results.violations).toEqual([]);
});
