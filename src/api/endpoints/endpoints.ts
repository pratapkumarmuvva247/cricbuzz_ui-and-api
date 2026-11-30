/** Cricbuzz match-center JSON endpoints (discovered from the site's own XHR traffic). */
export const Endpoints = {
  scorecard: (matchId: number) => `mcenter/scorecard/${matchId}`,
  commentary: (matchId: number) => `mcenter/comm/${matchId}`,
  quickAccess: (matchId: number) => `mcenter/quick-access/${matchId}`,
  runtimeConfig: () => 'runtime-config',
} as const;
