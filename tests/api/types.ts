export type EmployeeCreateRequest = {
  firstName: string;
  middleName: string;
  lastName: string;
  employeeId: string;
};

export type Employee = EmployeeCreateRequest & {
  empNumber: number;
  terminationId: number | null;
};

export type ApiError = {
  status: number;
  message: string;
};

export type EmployeeDetailsUpdate = EmployeeCreateRequest & {
  otherId: string;
  drivingLicenseNo: string;
  drivingLicenseExpiredDate: string | null;
  gender: number | null;
  birthday: string | null;
};
