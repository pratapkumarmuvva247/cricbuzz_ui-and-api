import { defineConfig, devices } from '@playwright/test';
import { ENV } from './src/config/env.config';

/**
 * Two projects share one runner:
 *   - ui  : browser-driven page-object tests  (tests/ui)
 *   - api : pure HTTP tests, no browser        (tests/api)
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './reports/artifacts',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  // Single browser window: one worker runs every test in order and reuses one page (see test.fixture.ts).
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  // A failed test restarts the worker, which would launch a second browser, so retry only on CI.
  retries: process.env.CI ? 2 : 0,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit/results.xml' }],
  ],

  use: {
    baseURL: ENV.BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
  },

  projects: [
    {
      name: 'ui',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome'],
        viewport: ENV.UI_VIEWPORT,
        headless: ENV.HEADLESS,
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: ENV.API_BASE_URL,
        extraHTTPHeaders: {
          Accept: 'application/json',
          'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) PlaywrightApiTests/1.0',
        },
      },
    },
  ],
});
