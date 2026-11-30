export const MatchCenterLocators = {
  pageHeading: 'h1',
  /** Match-center tab link. Titles look like "Scorecard - SLA - PAKA", so match by prefix. */
  tab: (name: string) => `main a[title^="${name} - "]`,
} as const;

export const ScorecardLocators = {
  pageHeading: 'h1',
  /** Final result banner, e.g. "Sri Lanka A won by 1 wkt". */
  resultBanner: 'main .text-cbComplete',
  /** Innings switcher pill, e.g. "SLA (2nd Inn)". */
  inningsTab: (teamShortName: string, ordinal: string) =>
    `main div.rounded-full:text-is("${teamShortName} (${ordinal} Inn)")`,
  /** Innings header bar: team name + "216-9 (50 Ov)". */
  inningsHeader: (teamId: number, inningsId: number) => `#team-${teamId}-innings-${inningsId}`,
  /** Innings body (batting + bowling tables). */
  inningsPanel: (teamId: number, inningsId: number) => `#scard-team-${teamId}-innings-${inningsId}`,
  /** Grid rows. Row 0 of each grid is the column header. */
  battingRow: '.scorecard-bat-grid',
  bowlingRow: '.scorecard-bowl-grid',
  fallOfWicketsRow: '.scorecard-fow-grid',
  activeInningsTabClass: /bg-cbGrnCyn/,
} as const;
