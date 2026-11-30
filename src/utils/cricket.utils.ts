/** Pure cricket arithmetic used to cross-check API figures. */

/** Cricket overs notation: 41.3 = 41 overs + 3 balls. */
export function oversToBalls(overs: number): number {
  const whole = Math.trunc(overs);
  const balls = Math.round((overs - whole) * 10);
  return whole * 6 + balls;
}

export function strikeRate(runs: number, balls: number): number {
  return balls === 0 ? 0 : round2((runs / balls) * 100);
}

export function economy(runs: number, overs: number): number {
  const balls = oversToBalls(overs);
  return balls === 0 ? 0 : round2((runs / balls) * 6);
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Ordinal used by the scorecard innings switcher: 1 -> "1st". */
export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** UI format of an innings total, e.g. "216-9 (50 Ov)" or "220-9 (41.3 Ov)". */
export function formatInningsScore(runs: number, wickets: number, overs: number): string {
  return `${runs}-${wickets} (${overs} Ov)`;
}

/** A batter is "out" when the dismissal text is neither blank nor "not out"/"batting". */
export function isDismissed(outDesc: string): boolean {
  const d = outDesc.trim().toLowerCase();
  return d !== '' && d !== 'not out' && d !== 'batting';
}
