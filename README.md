# PW_ts_cricbuzz

A Playwright + TypeScript test framework for [Cricbuzz](https://www.cricbuzz.com). It has **3 automated UI tests** (one of them a hybrid test that checks the UI against the API) and **3 automated API tests**.

The full test cases are in **[docs/TEST_CASES.xlsx](docs/TEST_CASES.xlsx)**: 12 test cases with 15–20 steps each, giving the locator or endpoint, test data and expected result for every step.

- **Automated (6):** CRICBUZZ-001 to 003 (UI) and 004 to 006 (API), each with a spec file in `tests/`.
- **Manual (6):** CRICBUZZ-007, 011 and 012 (API) and 008 to 010 (UI). These have steps only, no automation.

The API endpoints are described in **[docs/cricbuzz-api.openapi.json](docs/cricbuzz-api.openapi.json)** (OpenAPI 3.1). Cricbuzz publishes no API documentation, so this file was built from the site's own network traffic and real responses.

## Quick start

```bash
npm install
npx playwright install chromium
cp .env.example .env          # optional

npm run test:api              # 3 API tests (no browser)
npm run test:headed           # 3 UI tests in a visible browser (see Known limitations)
npm test                      # everything
npm run test:smoke            # only tests tagged @smoke
npm run report                # open the HTML report
npm run typecheck
```

## Folder structure

```
PW_ts_cricbuzz/
├── playwright.config.ts         # two projects: "ui" (browser) and "api" (HTTP only), reporters, retries
├── tsconfig.json                # strict TS + path aliases (@ui, @api, @fixtures, @utils, @config, @data)
├── .env.example                 # BASE_URL, API_BASE_URL, REFERENCE_MATCH_ID, HEADLESS
│
├── src/                         # framework code (no tests in here)
│   ├── config/
│   │   └── env.config.ts        # one typed place for env settings
│   ├── fixtures/
│   │   └── test.fixture.ts      # extends Playwright `test` with page objects + API clients
│   ├── ui/
│   │   ├── locators/            # every selector, grouped by page
│   │   │   ├── header.locators.ts
│   │   │   ├── liveScores.locators.ts
│   │   │   ├── matchCenter.locators.ts   (match center + scorecard)
│   │   │   └── teams.locators.ts
│   │   ├── components/
│   │   │   └── HeaderNav.ts     # reusable top-nav component
│   │   └── pages/               # page objects: actions + page-level assertions
│   │       ├── BasePage.ts      # open / ready / visible-only helpers / "Access Denied" guard
│   │       ├── HomePage.ts
│   │       ├── LiveScoresPage.ts
│   │       ├── MatchCenterPage.ts
│   │       ├── ScorecardPage.ts # reads grids into objects keyed by their header row
│   │       ├── TeamsPage.ts
│   │       └── TeamProfilePage.ts
│   ├── api/
│   │   ├── endpoints/endpoints.ts        # URL builders
│   │   ├── clients/
│   │   │   ├── BaseApiClient.ts          # timing, safe JSON parse, report attachments
│   │   │   └── MatchCenterClient.ts      # scorecard / commentary / quick-access
│   │   ├── models/                       # TypeScript response types
│   │   ├── schemas/                      # JSON Schemas (AJV), incl. polymorphic commentary
│   │   └── validators/schema.validator.ts
│   └── utils/
│       └── cricket.utils.ts     # overs→balls, strike rate, economy, ordinals …
│
├── test-data/                   # input data kept out of the code
│   ├── navigation.data.json
│   ├── teams.data.json
│   └── matches.data.json
│
├── tests/
│   ├── ui/
│   │   ├── TC_UI_01_header-navigation-team-squad.spec.ts
│   │   ├── TC_UI_02_live-scores-to-match-center.spec.ts
│   │   └── TC_UI_03_scorecard-ui-vs-api.spec.ts      # hybrid
│   └── api/
│       ├── TC_API_01_scorecard-contract.spec.ts
│       ├── TC_API_02_scorecard-data-integrity.spec.ts
│       └── TC_API_03_commentary-and-quick-access.spec.ts
│
├── docs/
│   ├── TEST_CASES.xlsx          # 12 test cases (6 automated, 6 manual), step by step, with locators
│   └── cricbuzz-api.openapi.json # OpenAPI 3.1 description of the match-center endpoints
└── reports/                     # generated: html/, junit/, artifacts/ (traces, videos, screenshots)
```

## Design notes

- **Locators are kept apart from page objects.** Selectors live in `src/ui/locators`, so when the site changes you edit one file. Page objects only describe behaviour.
- **Stable attributes are preferred over CSS classes.** Cricbuzz uses Tailwind utility classes, so the tests rely on `title`, `href`, `id` and visible text instead. Selectors are in `src/ui/locators/`.
- **Only visible elements are used.** The site renders hidden mobile copies of many links, and the page objects always filter for the visible one.
- **A finished match keeps the tests repeatable.** The API tests and the hybrid test use match `177218`, which is over, so its data no longer changes. You can override it with `REFERENCE_MATCH_ID`. TC_UI_02 deliberately uses whatever match is on the site that day.
- **The API is the reference for the UI.** TC_UI_03 fetches the scorecard JSON first, then checks every batter and bowler row on screen against it.
- **All UI tests share one browser window.** The suite runs with 1 worker, and `test.fixture.ts` creates one context and page per worker that every UI test reuses. If a test fails, Playwright restarts the worker, so the remaining tests continue in a fresh window.
- **`test.step` mirrors the written test cases.** The HTML report reads like the steps in `docs/TEST_CASES.xlsx`.

## Known limitations

- **Headless browsers are blocked by Cricbuzz.** On 2026-11-30, the site's CDN returned an `Access Denied` page to headless Chromium. All UI tests fail headless for that reason, and `BasePage` stops early with a clear message when it sees that page. Run the UI suite headed with `npm run test:headed` or `HEADLESS=false`. In CI, use a virtual display (`xvfb-run npm run test:headed`). The API tests are not affected.
- **Known API defects (found 30 Nov 2026).** These are covered by manual test cases, and the automated tests don't check them:
  - `quick-access/{invalidId}` returns 200 with links like `/cricket-series///stats` (CRICBUZZ-007).
  - `hscorecard` reports balls as overs × 10, gives match format "HUN" instead of "ODI", and has no powerplay data (CRICBUZZ-012).
