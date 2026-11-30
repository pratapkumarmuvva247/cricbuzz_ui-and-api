import { APIRequestContext, APIResponse, test } from '@playwright/test';
import { ENV } from '../../config/env.config';

export interface TimedResponse<T> {
  response: APIResponse;
  status: number;
  contentType: string;
  durationMs: number;
  body: T | null;
}

/**
 * Thin wrapper around Playwright's APIRequestContext:
 *   - builds absolute URLs from API_BASE_URL (keeps the /api prefix intact)
 *   - measures latency
 *   - parses JSON only when the server actually returned JSON
 *   - attaches request/response to the HTML report for debugging
 */
export class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected url(path: string): string {
    return `${ENV.API_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  }

  protected async get<T>(path: string): Promise<TimedResponse<T>> {
    const url = this.url(path);
    const start = Date.now();
    const response = await this.request.get(url, { failOnStatusCode: false });
    const durationMs = Date.now() - start;
    const contentType = response.headers()['content-type'] ?? '';
    const text = await response.text();
    const body = contentType.includes('application/json') && text ? (JSON.parse(text) as T) : null;

    await test.info().attach(`GET ${path} -> ${response.status()} (${durationMs}ms)`, {
      body: text.slice(0, 20_000) || '<empty body>',
      contentType: contentType.includes('json') ? 'application/json' : 'text/plain',
    });

    return { response, status: response.status(), contentType, durationMs, body };
  }
}
