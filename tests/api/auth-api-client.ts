import type { APIRequestContext, APIResponse } from '@playwright/test';

export class AuthApiClient {
  constructor(private readonly request: APIRequestContext) {}

  logout(): Promise<APIResponse> {
    return this.request.get('/web/index.php/auth/logout', { maxRedirects: 0 });
  }
}
