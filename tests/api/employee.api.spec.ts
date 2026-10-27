import { test, expect } from '../fixtures/api-fixtures';
import { readApiError, readDeletedIds, readEmployee, readEmployees } from './response-parsers';
import { createUniqueEmployeeData } from './test-data';
import type { EmployeeDetailsUpdate } from './types';

test.describe('OrangeHRM employee API', { tag: ['@api', '@employee'] }, () => {
  test('creates an employee and persists its fields', async ({ employeeApi, testEmployee }) => {
    const response = await employeeApi.getEmployee(testEmployee.empNumber);
    expect(response.status()).toBe(200);

    const employee = await readEmployee(response);
    expect(employee).toMatchObject({
      empNumber: testEmployee.empNumber,
      firstName: testEmployee.firstName,
      middleName: testEmployee.middleName,
      lastName: testEmployee.lastName,
      employeeId: testEmployee.employeeId,
    });
  });

  test('retrieves a created employee by employee number', async ({ employeeApi, testEmployee }) => {
    const response = await employeeApi.getEmployee(testEmployee.empNumber);
    expect(response.status()).toBe(200);

    const employee = await readEmployee(response);
    expect(employee.empNumber).toBe(testEmployee.empNumber);
    expect(employee.employeeId).toBe(testEmployee.employeeId);
  });

  test('updates personal details and returns the persisted changes', async ({ employeeApi, testEmployee }) => {
    const details: EmployeeDetailsUpdate = {
      firstName: `${testEmployee.firstName}Updated`,
      middleName: testEmployee.middleName,
      lastName: testEmployee.lastName,
      employeeId: testEmployee.employeeId,
      otherId: '',
      drivingLicenseNo: '',
      drivingLicenseExpiredDate: null,
      gender: null,
      birthday: null,
    };

    const update = await employeeApi.updatePersonalDetails(testEmployee.empNumber, details);
    expect(update.status()).toBe(200);
    expect(await readEmployee(update)).toMatchObject({
      empNumber: testEmployee.empNumber,
      firstName: details.firstName,
      employeeId: testEmployee.employeeId,
    });

    const persisted = await employeeApi.getEmployee(testEmployee.empNumber);
    expect(persisted.status()).toBe(200);
    expect(await readEmployee(persisted)).toMatchObject({
      firstName: details.firstName,
      employeeId: testEmployee.employeeId,
    });
  });

  test('filters employees and paginates results with limit and offset', async ({ employeeApi, testEmployee }) => {
    const firstPage = await employeeApi.searchEmployees({
      employeeId: testEmployee.employeeId,
      limit: 1,
      offset: 0,
    });
    expect(firstPage.status()).toBe(200);
    const firstPageEmployees = await readEmployees(firstPage);
    expect(firstPageEmployees).toHaveLength(1);
    expect(firstPageEmployees[0].empNumber).toBe(testEmployee.empNumber);

    const nextPage = await employeeApi.searchEmployees({
      employeeId: testEmployee.employeeId,
      limit: 1,
      offset: 1,
    });
    expect(nextPage.status()).toBe(200);
    expect(await readEmployees(nextPage)).toHaveLength(0);
  });

  test('deletes only its created employee and confirms it no longer exists', async ({ employeeApi, testEmployee }) => {
    const deletion = await employeeApi.deleteEmployees([testEmployee.empNumber]);
    expect(deletion.status()).toBe(200);
    expect(await readDeletedIds(deletion)).toContain(String(testEmployee.empNumber));

    const missingEmployee = await employeeApi.getEmployee(testEmployee.empNumber);
    expect(missingEmployee.status()).toBe(422);
    const error = await readApiError(missingEmployee);
    expect(error.status).toBe(422);
    expect(error.message).not.toBe('');
  });

  test('rejects a create request with missing required fields', async ({ employeeApi }) => {
    const response = await employeeApi.createEmployee({});
    expect(response.status()).toBe(422);

    const error = await readApiError(response);
    expect(error.status).toBe(422);
    expect(error.message).not.toBe('');
  });

  test('rejects an overlong first name without creating a record', async ({ employeeApi }) => {
    const data = createUniqueEmployeeData();
    const response = await employeeApi.createEmployee({
      ...data,
      firstName: 'X'.repeat(300),
      empPicture: null,
    });
    expect(response.status()).toBe(422);

    const error = await readApiError(response);
    expect(error.status).toBe(422);
    expect(error.message).not.toBe('');

    const search = await employeeApi.searchEmployees({
      employeeId: data.employeeId,
      limit: 50,
      offset: 0,
    });
    expect(search.status()).toBe(200);
    expect(await readEmployees(search)).toHaveLength(0);
  });

  test('rejects a duplicate employee identifier', async ({ employeeApi, testEmployee }) => {
    const duplicate = await employeeApi.createEmployee({
      firstName: `${testEmployee.firstName}Duplicate`,
      middleName: testEmployee.middleName,
      lastName: testEmployee.lastName,
      employeeId: testEmployee.employeeId,
      empPicture: null,
    });
    expect(duplicate.status()).toBe(422);

    const error = await readApiError(duplicate);
    expect(error.status).toBe(422);
    expect(error.message).not.toBe('');

    const matches = await employeeApi.searchEmployees({
      employeeId: testEmployee.employeeId,
      limit: 50,
      offset: 0,
    });
    expect(matches.status()).toBe(200);
    expect(await readEmployees(matches)).toHaveLength(1);
  });

  test('returns an API error for a nonexistent employee number', async ({ employeeApi }) => {
    const response = await employeeApi.getEmployee(2_147_483_647);
    expect(response.status()).toBe(422);

    const error = await readApiError(response);
    expect(error.status).toBe(422);
    expect(error.message).not.toBe('');
  });

  test('role-based forbidden access is available', async () => {
    test.skip(
      true,
      'Blocked: only the shared Admin demo account is configured; no lower-privilege role credentials are available.',
    );
  });

  test('employee records are restricted by user scope', async () => {
    test.skip(
      true,
      'Blocked: the shared Admin account is global; no scoped test user or access-scope contract is available.',
    );
  });
});
