# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Playwright + TypeScript tests against the **shared public** OrangeHRM 5.9 demo. There is no build, lint, or type-check step (no tsconfig or TypeScript install; Playwright transpiles on the fly).

## Commands

```bash
npm install && npx playwright install chromium    # add firefox webkit for those projects

SECRET_KEY='...' npm run test:api                 # Setup + api + api-logout
SECRET_KEY='...' npx playwright test --project=api --grep @employee   # or @auth
SECRET_KEY='...' npx playwright test tests/api/employee.api.spec.ts --project=api -g "duplicate employee"

npx playwright test --project=api --no-deps       # skip login, reuse a still-valid saved session
npx playwright test --project=ui-session          # requires an existing playwright/.auth/auth.json
npx playwright test --list                        # which project runs which spec
npx playwright show-report
```

`ENV_NAME` or `NODE_ENV` selects `env-files/.env.<name>` (default `demo`). The file holds `BASE_URL` (full login page URL) and `USER_NAME` / `PASSWORD` as CryptoJS AES ciphertexts, decrypted with `SECRET_KEY` from the shell.

Two npm scripts do not work as written:
- `test_demo_Cr` fails on a misspelled `--projetc=chrmium` flag.
- `encrypt:credentials` renames the keys to `USER_NAME_ENCRYPTED` / `PASSWORD_ENCRYPTED`, but Setup reads `USER_NAME` / `PASSWORD`, so rename them back after running it.

## Architecture

### Authentication
`Setup` is a project dependency (`tests/global.setup.ts`), not Playwright's `globalSetup`. It logs in through the UI (the login form needs CSRF data) and writes two independent sessions under `playwright/.auth/`:
- `auth.json`: shared by most projects. API tests use the `request` fixture, which picks up the session cookie from it.
- `logout.json`: used only by `api-logout`, which destroys it. Run that project with `Setup`, never `--no-deps`.

### Project routing is by filename
`playwright.config.ts` assigns specs to projects. `*.api.spec.ts` goes to `api` (except the logout spec), and `apimock.spec.ts`, `login.spec.ts`, `session-ui.spec.ts` each have a dedicated project.

`chromium`, `firefox`, and `webkit` pick up every spec they don't explicitly ignore, so a new spec with its own project also needs `testIgnore` entries in all three. `firefox` and `webkit` currently do not ignore `apimock.spec.ts` or `login.spec.ts`, so both run there too (`login.spec.ts` with an already authenticated `storageState`).

### Fixtures and API layer
Fixtures extend each other in a chain; import `test` from the level you need:

`pom-fixture` (`loginPage`, `dashboard`) → `common-fixtures` (`commonutil`) → `api-fixtures` (`authApi`, `employeeApi`, `testEmployee`, `unauthenticatedRequest`, `invalidSessionRequest`)

- API clients (`tests/api/*-api-client.ts`) return the raw `APIResponse` so tests can assert on error statuses.
- `tests/api/response-parsers.ts` validates response shapes at runtime and returns typed data. A new endpoint needs a client method and, usually, a parser.
- Page objects are in `Pages/`.

The routes were observed from the app's network traffic, not from API documentation. Observed statuses: missing or bad session → `401`, logout → `302`, validation errors **and nonexistent employees** → `422`.

## Constraints from the shared demo

- Never edit or delete records a test did not create.
- `testEmployee` teardown searches by `employeeId` and deletes only records whose `middleName` and `lastName` also match. Tests must not change those three fields, or the record is left behind.
- Do not send repeated bad passwords. The invalid-credential, token-expiry, and role/scope tests are deliberately `test.skip`, each with its reason.
- Keep traces, screenshots, and video off for `Setup` and the API projects, and never log credentials or cookies.

## CI and agent tooling

- `.github/workflows/playwright.yml` runs all projects, but supplies neither `SECRET_KEY` nor the gitignored env files, so `Setup` fails there until both are provided.
- `.github/agents/` defines Copilot planner, generator, and healer agents backed by `npx playwright run-test-mcp-server`. Test plans go in `specs/`, and `tests/seed.spec.ts` is their seed file.

## Git

The repo root contains untracked personal and reference documents that `.gitignore` does not cover. Stage files by explicit path, not `git add .` or `-A`.
