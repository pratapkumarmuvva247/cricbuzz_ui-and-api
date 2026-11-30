export const LiveScoresLocators = {
  pageHeading: 'h1',
  /** Live / Recent / Upcoming tab links (matched by title attribute). */
  tab: (name: string) => `main a[title="${name}"]`,
  /** Category pill (All / International / Domestic / Women) – exact text match. */
  filterPill: (name: string) => `main div.rounded-full:text-is("${name}")`,
  /** A match card. The "Live Score" shortcut links share the same href prefix, so exclude them. */
  matchCard: 'main a[href^="/live-cricket-scores/"]:not([title="Live Score"])',
  /** Active-state CSS hints observed on the site. */
  activeTabClass: /font-bold/,
  activePillClass: /bg-cbGrnCyn/,
} as const;
