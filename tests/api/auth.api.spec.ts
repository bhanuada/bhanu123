import { test, expect } from '../fixtures/api-fixtures';
import { employeesEndpoint } from './employee-api-client';
import { readEmployees } from './response-parsers';

test.describe('OrangeHRM API authentication', { tag: ['@api', '@auth'] }, () => {
  test('the valid login session saved by setup authorizes employee API requests', async ({ employeeApi }) => {
    const response = await employeeApi.searchEmployees({ limit: 1 });
    expect(response.status()).toBe(200);
    expect(await readEmployees(response)).toBeInstanceOf(Array);
  });

  test('requests without a session are rejected', async ({ unauthenticatedRequest }) => {
    const response = await unauthenticatedRequest.get(
      `${employeesEndpoint}?limit=1&offset=0&model=detailed`,
    );
    expect(response.status()).toBe(401);

    const body: unknown = await response.json();
    expect(body).toHaveProperty('error');
  });

  test('requests with a malformed session cookie are rejected', async ({ invalidSessionRequest }) => {
    const response = await invalidSessionRequest.get(
      `${employeesEndpoint}?limit=1&offset=0&model=detailed`,
    );
    expect(response.status()).toBe(401);

    const body: unknown = await response.json();
    expect(body).toHaveProperty('error');
  });

  test('invalid credentials are rejected', async () => {
    test.skip(
      true,
      'Blocked on the shared demo: no isolated auth account is configured, and repeated bad-password attempts could affect other users.',
    );
  });

  test('expired-token behavior is supported', async () => {
    test.skip(
      true,
      'Unsupported: the verified OrangeHRM login uses a session cookie; no JWT or expiring bearer token was observed.',
    );
  });
});
