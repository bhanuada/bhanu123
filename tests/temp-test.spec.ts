import { test } from './fixtures/pom-fixture';
import { expect } from '@playwright/test';

test.describe('Authenticated dashboard', { tag: '@dashboard' }, () => {
  test.beforeEach(async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    if (!baseUrl) {
      throw new Error('BASE_URL is missing from the selected env file.');
    }

    await page.goto(new URL('/web/index.php/dashboard/index', baseUrl).toString());
  });

  test('1. displays the dashboard title ', { tag: '@smoke' }, async ({ dashboard }) => {
    await expect(dashboard.dashboardTitle).toHaveText('Dashboard');
  });

  test('2. opens the dashboard route', { tag: '@smoke' }, async ({ page }) => {
    await expect(page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
  });

  test('3. displays the top navigation bar', async ({ page }) => {
    await expect(page.locator('.oxd-topbar')).toBeVisible();
  });

  test('4. displays the side navigation panel', async ({ page }) => {
    await expect(page.locator('.oxd-sidepanel')).toBeVisible();
  });

  test.skip('optional dashboard widget is available', async ({ page }) => {
    await expect(page.locator('.orangehrm-dashboard-widget')).toBeVisible();
  });

  // To test `.only`, temporarily change one `test(` above to `test.only(`.
});
