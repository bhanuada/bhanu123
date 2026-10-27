import type { APIRequestContext, APIResponse } from '@playwright/test';

import type { EmployeeCreateRequest, EmployeeDetailsUpdate } from './types';

export const employeesEndpoint = '/web/index.php/api/v2/pim/employees';

export class EmployeeApiClient {
  constructor(private readonly request: APIRequestContext) {}

  createEmployee(
    payload: Partial<EmployeeCreateRequest> & { empPicture?: null },
  ): Promise<APIResponse> {
    return this.request.post(employeesEndpoint, { data: payload });
  }

  getEmployee(empNumber: number): Promise<APIResponse> {
    return this.request.get(`${employeesEndpoint}/${empNumber}`);
  }

  searchEmployees(options: {
    employeeId?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<APIResponse> {
    const query = new URLSearchParams({
      limit: String(options.limit ?? 50),
      offset: String(options.offset ?? 0),
      model: 'detailed',
    });
    if (options.employeeId) {
      query.set('employeeId', options.employeeId);
    }

    return this.request.get(`${employeesEndpoint}?${query.toString()}`);
  }

  updatePersonalDetails(
    empNumber: number,
    details: EmployeeDetailsUpdate,
  ): Promise<APIResponse> {
    return this.request.put(
      `${employeesEndpoint}/${empNumber}/personal-details`,
      { data: details },
    );
  }

  deleteEmployees(empNumbers: number[]): Promise<APIResponse> {
    return this.request.delete(employeesEndpoint, {
      data: { ids: empNumbers },
    });
  }
}
