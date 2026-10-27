# OrangeHRM Playwright API tests

This suite targets the OrangeHRM Open Source 5.9 demo currently configured in this project. The routes below were observed in the application network traffic; the provided authentication PDF explains general authentication types but does not document OrangeHRM endpoints.

## Verified test-case matrix

| Area | Case | Result / contract |
|---|---|---|
| Authentication | Valid login session | Browser login uses `POST /web/index.php/auth/validate`, includes CSRF form data, and establishes the `orangehrm` session cookie; that cookie authorizes API requests. |
| Authentication | Missing or malformed session | Employee list API returns `401` with an `error` response. |
| Authentication | Logout | `GET /web/index.php/auth/logout` returns a redirect; the same session then receives `401` from the employee API. |
| Authentication | Invalid credentials | Skipped on the shared demo because no isolated account is configured and repeated bad-password attempts could affect other users. |
| Authentication | Expired bearer token | Unsupported; the observed mechanism is a session cookie, not JWT. |
| Employees | Create and retrieve | `POST /web/index.php/api/v2/pim/employees`; `GET /web/index.php/api/v2/pim/employees/{empNumber}`. |
| Employees | Update personal details | `PUT /web/index.php/api/v2/pim/employees/{empNumber}/personal-details`. |
| Employees | Filter and pagination | Employee list accepts observed `employeeId`, `limit`, and `offset` query parameters. |
| Employees | Delete | `DELETE /web/index.php/api/v2/pim/employees` with `{ "ids": [empNumber] }`; response includes deleted IDs. |
| Employees | Missing fields, overlong name, duplicate ID | Observed validation status is `422`; tests also inspect error fields and check that invalid/duplicate records were not created. |
| Employees | Nonexistent employee | Observed status is `422` with an API error response. |
| Authorization | Role-based access / user scope | Skipped: no non-admin role account or documented scope rules are available. |

## Setup

1. Install the project dependencies:

   ```bash
   npm install
   npx playwright install chromium
   ```

2. Copy `.env.example` values to the environment file used by the project, such as `env-files/.env.demo`. `USER_NAME` and `PASSWORD` must be CryptoJS AES ciphertexts, not plaintext. `BASE_URL` should be the full login URL.

3. Keep the matching `SECRET_KEY` outside the env file and source control. Provide it in the shell when running tests:

   ```bash
   SECRET_KEY='your-private-key' NODE_ENV=demo npm run test:api
   ```

The configured demo env file currently contains the public demo account ciphertexts. Do not use this sample setup for real credentials.

## Running

Run the API project:

```bash
SECRET_KEY='your-private-key' NODE_ENV=demo npm run test:api
```

Run selected groups:

```bash
SECRET_KEY='your-private-key' NODE_ENV=demo npx playwright test --project=api --grep @auth
SECRET_KEY='your-private-key' NODE_ENV=demo npx playwright test --project=api --grep @employee
```

The HTML report is written to `playwright-report/`; open it with:

```bash
npx playwright show-report
```

## How it works

- **`page` versus `request`:** `page` controls a browser and is used here for OrangeHRM's real login form. `request` sends HTTP API calls directly and does not render a page.
- **Authentication reuse:** the Setup project logs in with the UI because OrangeHRM's form uses CSRF data. It saves browser storage state; the API project loads the session cookie from that state. The logout test creates its own isolated login session so it cannot invalidate other tests' session.
- **Fixtures and `test.extend`:** the API fixture extends the shared project fixtures with typed API clients and a unique employee fixture. Tests request only the fixture values they need.
- **Why `await use(value)` matters:** in a Playwright fixture, `use(value)` hands the prepared value to the test. Awaiting it keeps the fixture alive while the test runs and lets the `finally` block perform teardown afterward.
- **Test-data cleanup:** each employee fixture generates unique names and an employee ID, creates that record, then searches using the unique ID and deletes only records matching all of the generated fields. Cleanup runs in `finally`, including after assertion failures.
- **Secrets and diagnostics:** credentials, tokens, and cookies are never printed. API traces and screenshots are disabled for the API project to avoid recording authentication material.

## Shared demo limitations

The suite creates, updates, and deletes only its own uniquely identified employee records. It never edits or deletes pre-existing employees. Invalid-credential testing, token-expiration behavior, and role/scope authorization remain skipped until an isolated account and application contract are available.
