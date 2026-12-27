import { expect, test } from '@playwright/test';
import LoginPage from '../Pages/LoginPage';
import { Dashboard } from '../Pages/Dashboard';

test('user can login and open the employee list', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const dashboard = new Dashboard(page);

  await loginPage.gotoorangehrm();
  await loginPage.loginintoorangehrm('Admin', 'admin123');

  await expect(page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
  await expect(dashboard.dashboardTitle).toHaveText('Dashboard');

  await page.getByRole('link', { name: 'PIM' }).click();

  await expect(page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList/);

  await expect(page.getByRole('heading', { name: 'Employee Information' })).toBeVisible();
  await page.pause();
});
