import { test } from './fixtures/pom-fixture';
import { expect } from '@playwright/test';

// Both tests reuse playwright/.auth/auth.json and never log in.
test.describe('UI with saved session', { tag: '@session' }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/dashboard/index');
  });

  test('opens the dashboard without logging in', async ({ page, dashboard }) => {
    await expect(page, 'Saved session expired? Run the Setup project again.')
      .toHaveURL(/\/dashboard\/index/);
    await expect(dashboard.dashboardTitle).toHaveText('Dashboard');
  });

  test('opens the PIM employee list from the side menu', async ({ page, dashboard }) => {
    await page.getByRole('link', { name: 'PIM' }).click();
    await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
    await expect(dashboard.dashboardTitle).toHaveText('PIM');
  });
});
