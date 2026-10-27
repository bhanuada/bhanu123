import { test as base } from './common-fixtures';
import type { APIRequestContext } from '@playwright/test';
import { AuthApiClient } from '../api/auth-api-client';
import { EmployeeApiClient } from '../api/employee-api-client';
import { readDeletedIds, readEmployee, readEmployees } from '../api/response-parsers';
import { createUniqueEmployeeData } from '../api/test-data';
import type { Employee, EmployeeCreateRequest } from '../api/types';

type ApiFixtures = {
  authApi: AuthApiClient;
  employeeApi: EmployeeApiClient;
  testEmployee: Employee;
  unauthenticatedRequest: APIRequestContext;
  invalidSessionRequest: APIRequestContext;
};

function appOrigin(): string {
  const appUrl = process.env.BASE_URL;
  if (!appUrl) {
    throw new Error('BASE_URL is missing from the selected env file.');
  }
  return new URL(appUrl).origin;
}

async function cleanupTestEmployee(
  employeeApi: EmployeeApiClient,
  data: EmployeeCreateRequest,
): Promise<void> {
  const search = await employeeApi.searchEmployees({
    employeeId: data.employeeId,
    limit: 50,
    offset: 0,
  });
  if (search.status() !== 200) {
    throw new Error(`Could not find test-created employees for cleanup (HTTP ${search.status()}).`);
  }

  const employees = await readEmployees(search);
  const createdIds = employees
    .filter((employee) => employee.employeeId === data.employeeId
      && employee.middleName === data.middleName
      && employee.lastName === data.lastName)
    .map((employee) => employee.empNumber);

  if (createdIds.length === 0) {
    return;
  }

  const deletion = await employeeApi.deleteEmployees(createdIds);
  if (deletion.status() !== 200) {
    throw new Error(`Could not delete test-created employees (HTTP ${deletion.status()}).`);
  }

  const deletedIds = await readDeletedIds(deletion);
  if (!createdIds.every((id) => deletedIds.includes(String(id)))) {
    throw new Error('OrangeHRM did not confirm deletion of every test-created employee.');
  }
}

export const test = base.extend<ApiFixtures>({
  authApi: async ({ request }, use) => {
    await use(new AuthApiClient(request));
  },

  employeeApi: async ({ request }, use) => {
    await use(new EmployeeApiClient(request));
  },

  testEmployee: async ({ employeeApi }, use) => {
    const data = createUniqueEmployeeData();
    try {
      const createResponse = await employeeApi.createEmployee({ ...data, empPicture: null });
      if (createResponse.status() !== 200) {
        throw new Error(`Test employee setup failed (HTTP ${createResponse.status()}).`);
      }

      const employee = await readEmployee(createResponse);
      await use(employee);
    } finally {
      await cleanupTestEmployee(employeeApi, data);
    }
  },

  unauthenticatedRequest: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: appOrigin(),
      extraHTTPHeaders: { Accept: 'application/json' },
      storageState: { cookies: [], origins: [] },
    });
    try {
      await use(context);
    } finally {
      await context.dispose();
    }
  },

  invalidSessionRequest: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: appOrigin(),
      extraHTTPHeaders: {
        Accept: 'application/json',
        Cookie: 'orangehrm=invalid-session',
      },
      storageState: { cookies: [], origins: [] },
    });
    try {
      await use(context);
    } finally {
      await context.dispose();
    }
  },
});

export { expect } from '@playwright/test';
