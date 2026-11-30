import { test, expect } from '@fixtures/test.fixture';
import { ScorecardPage } from '@ui/pages/ScorecardPage';
import { ScorecardResponse } from '@api/models/scorecard.model';
import { formatInningsScore, ordinal } from '@utils/cricket.utils';
import { ENV } from '@config/env.config';
import data from '@data/matches.data.json';

/**
 * TC_UI_03 – Hybrid test: the rendered scorecard must match the scorecard API exactly.
 * API is the oracle; UI is checked innings by innings, batter by batter, bowler by bowler.
 */
test.describe('TC_UI_03 | Scorecard UI matches API', () => {
  test('every innings, batter and bowler on screen equals the API payload @regression @ui @hybrid', async ({
    page,
    matchCenterApi,
  }) => {
    const matchId = ENV.REFERENCE_MATCH_ID;
    const scorecardPage = new ScorecardPage(page, matchId, data.referenceMatch.slug);
    let api!: ScorecardResponse;

    await test.step('1. Fetch the scorecard from the API (test oracle)', async () => {
      const res = await matchCenterApi.getScorecard(matchId);
      expect(res.status).toBe(200);
      api = res.body!;
      expect(api.scoreCard.length).toBeGreaterThan(0);
    });

    await test.step('2. Open the scorecard page in the browser', async () => {
      await scorecardPage.open();
      await scorecardPage.expectHeadingContains(/Scorecard$/);
    });

    await test.step('3. Verify result banner equals API matchHeader.status', async () => {
      await expect(scorecardPage.resultBanner()).toHaveText(api.matchHeader.status);
    });

    for (let inn = 0; inn < 4; inn++) {
      // Up to 4 innings (Test match); innings that weren't played are skipped.
      await test.step(`4.${inn + 1} Verify innings #${inn + 1} (if played)`, async () => {
        const innings = api.scoreCard[inn];
        if (!innings) return;

        const team = innings.batTeamDetails;
        const score = innings.scoreDetails;
        const label = `${team.batTeamShortName} ${ordinal(innings.inningsId)} innings`;

        // a) Switch to the innings tab and check it is the visible one
        await scorecardPage.selectInnings(team.batTeamShortName, ordinal(innings.inningsId));
        const panel = scorecardPage.inningsPanel(team.batTeamId, innings.inningsId);
        await expect(panel, `${label} panel`).toBeVisible();

        // b) Header: team name + "runs-wkts (overs Ov)"
        const header = scorecardPage.inningsHeader(team.batTeamId, innings.inningsId);
        await expect(header).toContainText(team.batTeamName);
        await expect(header).toContainText(formatInningsScore(score.runs, score.wickets, score.overs));

        // c) Batting card: same batters, same order, same R and B
        const uiBatting = await scorecardPage.readBatting(team.batTeamId, innings.inningsId);
        const apiBatting = Object.values(team.batsmenData);
        expect(uiBatting.length, `${label} batter count`).toBe(apiBatting.length);
        apiBatting.forEach((b, i) => {
          const row = uiBatting[i];
          expect(row.Batter, `${label} row ${i + 1} name`).toContain(b.batName);
          expect(Number(row.R), `${b.batName} runs`).toBe(b.runs);
          expect(Number(row.B), `${b.batName} balls`).toBe(b.balls);
          expect(Number(row['4s']), `${b.batName} fours`).toBe(b.fours);
          expect(Number(row['6s']), `${b.batName} sixes`).toBe(b.sixes);
        });

        // d) Bowling card: same bowlers, same O / R / W
        const uiBowling = await scorecardPage.readBowling(team.batTeamId, innings.inningsId);
        const apiBowling = Object.values(innings.bowlTeamDetails.bowlersData);
        expect(uiBowling.length, `${label} bowler count`).toBe(apiBowling.length);
        apiBowling.forEach((b, i) => {
          const row = uiBowling[i];
          expect(row.Bowler, `${label} bowler row ${i + 1}`).toContain(b.bowlName);
          expect(Number(row.O), `${b.bowlName} overs`).toBe(b.overs);
          expect(Number(row.R), `${b.bowlName} runs`).toBe(b.runs);
          expect(Number(row.W), `${b.bowlName} wickets`).toBe(b.wickets);
        });
      });
    }
  });
});
