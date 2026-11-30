import { test, expect } from '@fixtures/test.fixture';
import { ScorecardResponse } from '@api/models/scorecard.model';
import { economy, isDismissed, oversToBalls, strikeRate } from '@utils/cricket.utils';
import { ENV } from '@config/env.config';

/**
 * TC_API_02 – Cricket arithmetic: the numbers inside the scorecard must reconcile with each other.
 */
test.describe('TC_API_02 | Scorecard data integrity', () => {
  test('runs, wickets, balls and rates reconcile for every innings @regression @api', async ({ matchCenterApi }) => {
    let body!: ScorecardResponse;

    await test.step('1. Fetch the reference scorecard', async () => {
      const res = await matchCenterApi.getScorecard(ENV.REFERENCE_MATCH_ID);
      expect(res.status).toBe(200);
      body = res.body!;
    });

    for (let n = 0; n < 4; n++) {
      await test.step(`2.${n + 1} Reconcile innings #${n + 1} (if played)`, async () => {
        const inn = body.scoreCard[n];
        if (!inn) return;
        const tag = `${inn.batTeamDetails.batTeamShortName} inns ${inn.inningsId}`;
        const batters = Object.values(inn.batTeamDetails.batsmenData);
        const bowlers = Object.values(inn.bowlTeamDetails.bowlersData);
        const total = inn.scoreDetails;
        const x = inn.extrasData;
        const sum = <T>(arr: T[], f: (t: T) => number) => arr.reduce((a, t) => a + f(t), 0);

        // a) Extras breakdown adds up
        expect(x.byes + x.legByes + x.noBalls + x.wides + x.penalty, `${tag}: extras breakdown`).toBe(x.total);

        // b) Batter runs + extras = team total
        expect(sum(batters, (b) => b.runs) + x.total, `${tag}: batting runs + extras`).toBe(total.runs);

        // c) Runs conceded by bowlers = total − byes − leg-byes − penalty
        expect(sum(bowlers, (b) => b.runs), `${tag}: bowler runs`).toBe(total.runs - x.byes - x.legByes - x.penalty);

        // d) Balls bowled by all bowlers = innings balls = overs notation
        expect(sum(bowlers, (b) => b.balls), `${tag}: bowler balls`).toBe(total.ballNbr);
        expect(oversToBalls(total.overs), `${tag}: overs→balls`).toBe(total.ballNbr);

        // e) Wickets: dismissed batters = fall-of-wickets entries = team wickets ≥ bowler wickets
        expect(batters.filter((b) => isDismissed(b.outDesc)).length, `${tag}: dismissed batters`).toBe(total.wickets);
        expect(Object.keys(inn.wicketsData).length, `${tag}: FoW entries`).toBe(total.wickets);
        expect(sum(bowlers, (b) => b.wickets), `${tag}: bowler wickets`).toBeLessThanOrEqual(total.wickets);

        // f) Fall of wickets is chronological and never exceeds the final total
        const fow = Object.values(inn.wicketsData).sort((a, b) => a.wktNbr - b.wktNbr);
        fow.forEach((w, i) => {
          expect(w.wktNbr).toBe(i + 1);
          expect(w.wktRuns).toBeLessThanOrEqual(total.runs);
          if (i > 0) expect(w.wktRuns, `${tag}: FoW ${w.wktNbr} runs`).toBeGreaterThanOrEqual(fow[i - 1].wktRuns);
        });

        // g) Derived rates (API rounds economy to 1dp sometimes → 0.05 tolerance)
        for (const b of batters) {
          expect(Math.abs(b.strikeRate - strikeRate(b.runs, b.balls)), `${b.batName} SR`).toBeLessThanOrEqual(0.01);
          expect(b.fours * 4 + b.sixes * 6, `${b.batName} boundary runs`).toBeLessThanOrEqual(b.runs);
        }
        for (const b of bowlers) {
          expect(Math.abs(b.economy - economy(b.runs, b.overs)), `${b.bowlName} economy`).toBeLessThanOrEqual(0.05);
        }
      });
    }

    await test.step('3. Verify the declared winner actually scored more runs', async () => {
      const { result } = body.matchHeader;
      const runsBy = new Map<number, number>();
      for (const inn of body.scoreCard) {
        const id = inn.batTeamDetails.batTeamId;
        runsBy.set(id, (runsBy.get(id) ?? 0) + inn.scoreDetails.runs);
      }
      const winner = runsBy.get(result.winningteamId)!;
      const loser = [...runsBy.entries()].find(([id]) => id !== result.winningteamId)![1];
      expect(winner).toBeGreaterThan(loser);
      if (result.winByRuns) expect(winner - loser).toBe(result.winningMargin);
      else {
        const lastInnings = body.scoreCard[body.scoreCard.length - 1];
        expect(10 - lastInnings.scoreDetails.wickets, 'win margin in wickets').toBe(result.winningMargin);
      }
    });
  });
});
