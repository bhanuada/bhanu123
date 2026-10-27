import { randomInt } from 'node:crypto';

import type { EmployeeCreateRequest } from './types';

export function createUniqueEmployeeData(): EmployeeCreateRequest {
  const suffix = String(randomInt(10_000_000, 99_999_999));

  return {
    firstName: `Api${suffix}`,
    middleName: `Test${suffix}`,
    lastName: `Created${suffix}`,
    employeeId: `9${suffix}`,
  };
}
