import { test, expect } from '../fixtures/api-fixtures';

test('logout invalidates the isolated authenticated session', async ({ authApi, employeeApi }) => {
  const logout = await authApi.logout();
  expect(logout.status()).toBe(302);

  const protectedResponse = await employeeApi.searchEmployees({ limit: 1 });
  expect(protectedResponse.status()).toBe(401);
  expect(await protectedResponse.json()).toHaveProperty('error');
  
});
