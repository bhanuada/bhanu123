import { expect, test } from '@playwright/test';

test('displays mocked fruit data in the UI', async ({ page }) => {
  const mockFruits = [
    { id: 1, name: 'Apple' },
    { id: 2, name: 'Banana' },
  ];

  await page.route('**/api/v1/fruits', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockFruits),
    });
  });

  await page.goto('https://demo.playwright.dev/api-mocking');

  await expect(page.getByText('Apple', { exact: true })).toBeVisible();
  await expect(page.getByText('Banana', { exact: true })).toBeVisible();
});
