import type { APIResponse } from '@playwright/test';

import type { ApiError, Employee } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEmployee(value: unknown): value is Employee {
  return isRecord(value)
    && typeof value.empNumber === 'number'
    && typeof value.firstName === 'string'
    && typeof value.middleName === 'string'
    && typeof value.lastName === 'string'
    && typeof value.employeeId === 'string'
    && (typeof value.terminationId === 'number' || value.terminationId === null);
}

export async function readEmployee(response: APIResponse): Promise<Employee> {
  const body: unknown = await response.json();
  if (!isRecord(body) || !isEmployee(body.data)) {
    throw new Error('OrangeHRM returned an unexpected employee response.');
  }
  return body.data;
}

export async function readEmployees(response: APIResponse): Promise<Employee[]> {
  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.data) || !body.data.every(isEmployee)) {
    throw new Error('OrangeHRM returned an unexpected employee list response.');
  }
  return body.data;
}

export async function readApiError(response: APIResponse): Promise<ApiError> {
  const body: unknown = await response.json();
  if (!isRecord(body) || !isRecord(body.error)) {
    throw new Error('OrangeHRM returned an unexpected API error response.');
  }

  const error = body.error;
  const status = typeof error.status === 'number'
    ? error.status
    : typeof error.status === 'string'
      ? Number(error.status)
      : Number.NaN;
  if (!Number.isInteger(status) || typeof error.message !== 'string') {
    throw new Error('OrangeHRM returned an incomplete API error response.');
  }

  return { status, message: error.message };
}

export async function readDeletedIds(response: APIResponse): Promise<string[]> {
  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.data) || !body.data.every(
    (id) => typeof id === 'string' || typeof id === 'number',
  )) {
    throw new Error('OrangeHRM returned an unexpected delete response.');
  }

  return body.data.map(String);
}
