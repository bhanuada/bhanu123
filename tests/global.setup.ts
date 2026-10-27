import { mkdirSync } from 'node:fs';
import { test } from './fixtures/common-fixtures';
import { expect } from '@playwright/test';
import { Dashboard } from '../Pages/Dashboard';
import LoginPage from '../Pages/LoginPage';

test('global setup for auto login', async ({ browser, page, loginPage, commonutil, dashboard }) => {
  const encryptedUsername = process.env.USER_NAME;
  const encryptedPassword = process.env.PASSWORD;
  if (!encryptedUsername || !encryptedPassword) {
    throw new Error('Encrypted login credentials are missing from the selected env file.');
  }

  const username = commonutil.decryptdata(encryptedUsername);
  const password = commonutil.decryptdata(encryptedPassword);

  await loginPage.gotoorangehrm();
  await loginPage.loginintoorangehrm(username, password);

  await page.waitForURL('**/web/index.php/dashboard/index');
  await expect(dashboard.dashboardTitle).toHaveText('Dashboard');
  mkdirSync('./playwright/.auth', { recursive: true });
  await page.context().storageState({ path: './playwright/.auth/auth.json' });

  const logoutContext = await browser.newContext();
  try {
    const logoutPage = await logoutContext.newPage();
    const isolatedLoginPage = new LoginPage(logoutPage);
    await isolatedLoginPage.gotoorangehrm();
    await isolatedLoginPage.loginintoorangehrm(username, password);
    await logoutPage.waitForURL('**/web/index.php/dashboard/index');
    await expect(new Dashboard(logoutPage).dashboardTitle).toHaveText('Dashboard');
    await logoutContext.storageState({ path: './playwright/.auth/logout.json' });
  } finally {
    await logoutContext.close();
  }
});