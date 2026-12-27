import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({
  path: `./env-files/.env.${process.env.ENV_NAME ?? process.env.NODE_ENV ?? 'demo'}`,
});

const appUrl = process.env.BASE_URL
  ?? 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';
const appOrigin = new URL(appUrl).origin;
const authState = './playwright/.auth/auth.json';
const logoutAuthState = './playwright/.auth/logout.json';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }]],
  use: {
    baseURL: appOrigin,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'Setup',
      testMatch: 'global.setup.ts',
      use: { trace: 'off', screenshot: 'off', video: 'off' },
    },
    {
      name: 'mock-api',
      testMatch: '**/apimock.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'login-ui',
      testMatch: '**/login.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      // No Setup dependency: reuses the session already saved in auth.json.
      name: 'ui-session',
      testMatch: '**/session-ui.spec.ts',
      use: { ...devices['Desktop Chrome'], storageState: authState },
    },
    {
      name: 'api',
      testMatch: '**/*.api.spec.ts',
      testIgnore: ['**/global.setup.ts', '**/logout.api.spec.ts'],
      dependencies: ['Setup'],
      use: {
        browserName: 'chromium',
        baseURL: appOrigin,
        storageState: authState,
        trace: 'off',
        screenshot: 'off',
        video: 'off',
      },
    },
    {
      name: 'api-logout',
      testMatch: '**/logout.api.spec.ts',
      dependencies: ['Setup'],
      use: {
        browserName: 'chromium',
        baseURL: appOrigin,
        storageState: logoutAuthState,
        trace: 'off',
        screenshot: 'off',
        video: 'off',
      },
    },
    {
      name: 'chromium',
      testIgnore: ['**/*.api.spec.ts', '**/apimock.spec.ts', '**/login.spec.ts', '**/session-ui.spec.ts'],
      dependencies: ['Setup'],
      use: { ...devices['Desktop Chrome'], storageState: authState },
    },
    {
      name: 'firefox',
      testIgnore: ['**/*.api.spec.ts', '**/session-ui.spec.ts'],
      dependencies: ['Setup'],
      use: { ...devices['Desktop Firefox'], storageState: authState },
    },
    {
      name: 'webkit',
      testIgnore: ['**/*.api.spec.ts', '**/session-ui.spec.ts'],
      dependencies: ['Setup'],
      use: { ...devices['Desktop Safari'], storageState: authState },
    },
  ],
});
