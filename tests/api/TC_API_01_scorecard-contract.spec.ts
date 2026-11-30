import { test, expect } from '@fixtures/test.fixture';
import { validateSchema } from '@api/validators/schema.validator';
import { ScorecardResponse } from '@api/models/scorecard.model';
import { ENV } from '@config/env.config';
import data from '@data/matches.data.json';

/**
 * TC_API_01 – GET /api/mcenter/scorecard/{matchId}: transport + contract checks.
 */
test.describe('TC_API_01 | Scorecard API contract', () => {
  test('returns a schema-valid, internally consistent scorecard @smoke @api', async ({ matchCenterApi }) => {
    const matchId = ENV.REFERENCE_MATCH_ID;
    let body!: ScorecardResponse;

    await test.step('1. Send GET mcenter/scorecard/{matchId}', async () => {
      const res = await matchCenterApi.getScorecard(matchId);
      expect(res.status, 'HTTP status').toBe(200);
      expect(res.contentType).toContain('application/json');
      expect(res.durationMs, 'response time (ms)').toBeLessThan(5_000);
      expect(res.response.headers()['x-content-type-options']).toBe('nosniff');
      body = res.body!;
    });

    await test.step('2. Validate body against scorecard JSON schema', async () => {
      expect(validateSchema('scorecard', body), 'schema errors').toEqual([]);
    });

    await test.step('3. Verify matchId is consistent across header and every innings', async () => {
      expect(body.matchHeader.matchId).toBe(matchId);
      for (const inn of body.scoreCard) expect(inn.matchId, `innings ${inn.inningsId}`).toBe(matchId);
    });

    await test.step('4. Verify match is complete with expected format and innings count', async () => {
      expect(body.isMatchComplete).toBe(true);
      expect(body.matchHeader.complete).toBe(true);
      expect(body.matchHeader.state).toBe('Complete');
      expect(body.matchHeader.matchFormat).toBe(data.referenceMatch.format);
      expect(body.scoreCard).toHaveLength(data.referenceMatch.expectedInnings);
      expect(body.status).toBe(body.matchHeader.status);
    });

    await test.step('5. Verify innings ids are sequential (1..n)', async () => {
      expect(body.scoreCard.map((i) => i.inningsId)).toEqual(body.scoreCard.map((_, idx) => idx + 1));
    });

    await test.step('6. Verify batting/bowling teams per innings match matchTeamInfo', async () => {
      body.scoreCard.forEach((inn, idx) => {
        const info = body.matchHeader.matchTeamInfo[idx];
        expect(inn.batTeamDetails.batTeamId).toBe(info.battingTeamId);
        expect(inn.batTeamDetails.batTeamShortName).toBe(info.battingTeamShortName);
        expect(inn.bowlTeamDetails.bowlTeamId).toBe(info.bowlingTeamId);
        expect(inn.batTeamDetails.batTeamId, 'a team cannot bowl to itself').not.toBe(inn.bowlTeamDetails.bowlTeamId);
      });
    });

    await test.step('7. Verify toss winner and match winner are among the two teams', async () => {
      const teamIds = new Set(body.scoreCard.flatMap((i) => [i.batTeamDetails.batTeamId, i.bowlTeamDetails.bowlTeamId]));
      expect(teamIds.size).toBe(2);
      expect(teamIds).toContain(body.matchHeader.tossResults.tossWinnerId);
      expect(teamIds).toContain(body.matchHeader.result.winningteamId);
      expect(body.matchHeader.status).toContain(body.matchHeader.result.winningTeam);
    });
  });
});
