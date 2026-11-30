import { test, expect } from '@fixtures/test.fixture';
import { validateSchema } from '@api/validators/schema.validator';
import { ScorecardResponse } from '@api/models/scorecard.model';
import { CommentaryResponse, QuickAccessResponse } from '@api/models/commentary.model';
import { ENV } from '@config/env.config';

/**
 * TC_API_03 – Cross-endpoint consistency: commentary + quick-access must agree with the scorecard.
 */
test.describe('TC_API_03 | Commentary & quick-access consistency', () => {
  test('commentary, quick-access and scorecard describe the same match @regression @api', async ({ matchCenterApi }) => {
    const matchId = ENV.REFERENCE_MATCH_ID;
    let scorecard!: ScorecardResponse;
    let comm!: CommentaryResponse;
    let quick!: QuickAccessResponse;

    await test.step('1. Fetch scorecard, commentary and quick-access in parallel', async () => {
      const [s, c, q] = await Promise.all([
        matchCenterApi.getScorecard(matchId),
        matchCenterApi.getCommentary(matchId),
        matchCenterApi.getQuickAccess(matchId),
      ]);
      for (const r of [s, c, q]) {
        expect(r.status).toBe(200);
        expect(r.contentType).toContain('application/json');
      }
      [scorecard, comm, quick] = [s.body!, c.body!, q.body!];
    });

    await test.step('2. Validate commentary and quick-access schemas', async () => {
      expect(validateSchema('commentary', comm), 'commentary schema errors').toEqual([]);
      expect(validateSchema('quickAccess', quick), 'quick-access schema errors').toEqual([]);
    });

    await test.step('3. Verify every feed entry is keyed by its timestamp and match-scoped entries belong to this match', async () => {
      const items = Object.entries(comm.matchCommentary);
      for (const [key, item] of items) {
        expect(String(item.timestamp), `entry key ${key}`).toBe(key);
        expect(item.inningsId).toBeLessThanOrEqual(scorecard.scoreCard.length);
        if (item.commType !== 'snippet') expect(item.matchId, `${item.commType} ${key} matchId`).toBe(matchId);
      }
      // At least one real ball-by-ball entry must exist
      expect(items.some(([, i]) => i.commType === 'commentary')).toBe(true);
    });

    await test.step('3b. Verify over-separator summaries never exceed the innings total', async () => {
      for (const item of Object.values(comm.matchCommentary)) {
        if (item.commType !== 'over-separator' || !item.overSeparator) continue;
        const inn = scorecard.scoreCard[item.inningsId - 1];
        const runsAtOver = Number(item.overSeparator.batTeamObj.teamScore.split('-')[0]);
        expect(item.overSeparator.batTeamObj.teamName).toBe(inn.batTeamDetails.batTeamShortName);
        expect(runsAtOver).toBeLessThanOrEqual(inn.scoreDetails.runs);
        expect(item.overSeparator.overNumber).toBeLessThanOrEqual(Math.ceil(inn.scoreDetails.overs));
      }
    });

    await test.step('4. Verify commentary is in reverse-chronological order (newest first)', async () => {
      const ts = Object.values(comm.matchCommentary).map((c) => c.timestamp);
      expect(ts).toEqual([...ts].sort((a, b) => b - a));
    });

    await test.step('5. Verify commentary matchHeader equals scorecard matchHeader', async () => {
      const pick = (h: typeof comm.matchHeader) => ({
        matchId: h.matchId,
        matchFormat: h.matchFormat,
        status: h.status,
        state: h.state,
        tossResults: h.tossResults,
        result: h.result,
        playersOfTheMatch: h.playersOfTheMatch.map((p) => p.id),
      });
      expect(pick(comm.matchHeader)).toEqual(pick(scorecard.matchHeader));
    });

    await test.step('6. Verify miniscore equals the final innings in the scorecard', async () => {
      const last = scorecard.scoreCard[scorecard.scoreCard.length - 1];
      expect(comm.miniscore.inningsId).toBe(last.inningsId);
      expect(comm.miniscore.batTeam.teamId).toBe(last.batTeamDetails.batTeamId);
      expect(comm.miniscore.batTeam.teamScore).toBe(last.scoreDetails.runs);
      expect(comm.miniscore.batTeam.teamWkts).toBe(last.scoreDetails.wickets);
      expect(comm.miniscore.status).toBe(scorecard.matchHeader.status);
    });

    await test.step('7. Verify quick-access links: unique names, match-scoped Graphs, single series id', async () => {
      const names = quick.items.map((i) => i.name);
      expect(new Set(names).size, 'unique quick-access names').toBe(names.length);

      const graphs = quick.items.find((i) => i.name === 'Graphs');
      expect(graphs?.url).toMatch(new RegExp(`^/live-cricket-graphs/${matchId}/`));

      const seriesIds = quick.items
        .map((i) => i.url.match(/^\/cricket-series\/(\d+)\//)?.[1])
        .filter((id): id is string => !!id);
      expect(seriesIds.length).toBeGreaterThan(0);
      expect(new Set(seriesIds).size, 'all series links point to the same series').toBe(1);
      for (const i of quick.items) expect(i.url, `${i.name} url`).not.toContain('//');
    });
  });
});
