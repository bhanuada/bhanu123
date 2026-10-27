import { test as base } from '@playwright/test';
import LoginPage from '../../Pages/LoginPage';
import { Dashboard } from '../../Pages/Dashboard';

type PomFixtures = {
  loginPage: LoginPage;
  dashboard: Dashboard;
};

export const test = base.extend<PomFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboard: async ({ page }, use) => {
    await use(new Dashboard(page));
  },
});
