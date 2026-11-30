import { test as base, expect, BrowserContext, Page } from '@playwright/test';
import { HomePage } from '../ui/pages/HomePage';
import { LiveScoresPage } from '../ui/pages/LiveScoresPage';
import { MatchCenterPage } from '../ui/pages/MatchCenterPage';
import { TeamsPage } from '../ui/pages/TeamsPage';
import { MatchCenterClient } from '../api/clients/MatchCenterClient';
import { ENV } from '../config/env.config';

type Fixtures = {
  homePage: HomePage;
  liveScoresPage: LiveScoresPage;
  matchCenterPage: MatchCenterPage;
  teamsPage: TeamsPage;
  matchCenterApi: MatchCenterClient;
};

type WorkerFixtures = {
  sharedContext: BrowserContext;
  sharedPage: Page;
};

/**
 * Project-wide `test`: import this instead of @playwright/test so every spec
 * receives ready-made page objects and API clients.
 *
 * Single-window mode: by default Playwright opens a fresh context (a new window in headed mode)
 * for every test. Here one context + one page is created per worker and reused by every UI test,
 * so all UI tests run one after another in the same browser window (workers = 1 in the config).
 */
export const test = base.extend<Fixtures, WorkerFixtures>({
  sharedContext: [
    async ({ browser }, use) => {
      // Worker fixtures can't read per-test options, so pass the UI settings explicitly.
      const context = await browser.newContext({ baseURL: ENV.BASE_URL, viewport: ENV.UI_VIEWPORT });
      await use(context);
      await context.close();
    },
    { scope: 'worker' },
  ],

  sharedPage: [
    async ({ sharedContext }, use) => {
      const page = await sharedContext.newPage();
      await use(page);
    },
    { scope: 'worker' },
  ],

  // Every test gets the same window instead of a new one.
  page: async ({ sharedPage }, use) => {
    await use(sharedPage);
  },

  homePage: async ({ page }, use) => use(new HomePage(page)),
  liveScoresPage: async ({ page }, use) => use(new LiveScoresPage(page)),
  matchCenterPage: async ({ page }, use) => use(new MatchCenterPage(page)),
  teamsPage: async ({ page }, use) => use(new TeamsPage(page)),
  // `request` works in both projects, so hybrid UI tests can call the API too.
  matchCenterApi: async ({ request }, use) => use(new MatchCenterClient(request)),
});

export { expect };
