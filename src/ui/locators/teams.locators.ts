export const TeamsLocators = {
  pageHeading: 'h1',
  /**
   * International / Domestic / League / Women category pills on /cricket-team.
   * Desktop renders pill <div>s; the <a title="..."> tabs exist only in the mobile layout (hidden at ≥1024px).
   */
  categoryTab: (name: string) => `main div.rounded-full:text-is("${name}")`,
  activeCategoryClass: /bg-cbGrnCyn/,
  /** Team card link by its path, e.g. /cricket-team/india/2. */
  teamLink: (path: string) => `main a[href="${path}"]`,
} as const;

export const TeamProfileLocators = {
  pageHeading: 'h1',
  /** Home / Schedule / Results / ... / Players sub-tabs on a team page. */
  subTab: (name: string, teamPath: string) => `main a[title="${name}"][href^="${teamPath}"]`,
  /** Player cards on the Players tab. */
  playerLink: 'main a[href^="/profiles/"]',
} as const;
