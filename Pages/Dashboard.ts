import { Locator, Page } from '@playwright/test';

export class Dashboard {
  readonly page: Page;
  readonly dashboardTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dashboardTitle = page.locator('.oxd-topbar-header-breadcrumb-module');
  }
}