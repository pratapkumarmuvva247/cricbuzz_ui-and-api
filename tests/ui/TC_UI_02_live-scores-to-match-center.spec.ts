import { test, expect } from '@fixtures/test.fixture';
import nav from '@data/navigation.data.json';
import data from '@data/matches.data.json';

/**
 * TC_UI_02 – Live Scores → Recent → filter → Match Center → Scorecard
 * Uses whichever match is first in "Recent", so it adapts to live data.
 */
test.describe('TC_UI_02 | Live scores to match center', () => {
  test('user can browse recent matches and drill into a scorecard @smoke @ui', async ({
    page,
    homePage,
    liveScoresPage,
    matchCenterPage,
  }) => {
    const liveScoresLink = nav.headerLinks.find((l) => l.label === 'Live Scores')!;
    let card!: Awaited<ReturnType<typeof liveScoresPage.readCard>>;

    await test.step('1. Open home and click "Live Scores" in the header', async () => {
      await homePage.open();
      await homePage.header.navigateTo(liveScoresLink);
      await liveScoresPage.waitForReady();
      await liveScoresPage.expectHeadingContains('Live Cricket Score');
    });

    await test.step('2. Verify Live / Recent / Upcoming tabs; "Live" is active', async () => {
      for (const tab of data.liveScoreTabs) {
        await expect(liveScoresPage.tab(tab)).toBeVisible();
      }
      await liveScoresPage.expectTabActive('Live');
    });

    await test.step('3. Switch to the "Recent" tab', async () => {
      await liveScoresPage.openTab('Recent');
      await liveScoresPage.expectUrl(/\/live-scores\/recent-matches$/);
      await liveScoresPage.expectTabActive('Recent');
      await liveScoresPage.expectTabInactive('Live');
    });

    await test.step('4. Verify filter pills; "All" is selected by default', async () => {
      for (const f of data.recentFilters) {
        await expect(liveScoresPage.filterPill(f)).toBeVisible();
      }
      await liveScoresPage.expectFilterActive('All');
    });

    await test.step('5. Apply the "International" filter', async () => {
      await liveScoresPage.selectFilter('International');
      await liveScoresPage.expectFilterInactive('All');
      await expect(liveScoresPage.matchCards().first()).toBeVisible();
      expect(await liveScoresPage.matchCards().count()).toBeGreaterThan(0);
    });

    await test.step('6. Read the first match card and open it', async () => {
      card = await liveScoresPage.readCard(0);
      expect(card.title, 'card title "Team A vs Team B, desc"').toMatch(/ vs /);
      await liveScoresPage.openCard(0);
      await matchCenterPage.waitForReady();
    });

    await test.step('7. Verify match-center heading names both teams', async () => {
      const [teamA, teamB] = card.teams;
      await matchCenterPage.expectHeadingContains(teamA);
      await matchCenterPage.expectHeadingContains(teamB);
      expect(page.url()).toContain(card.href.split('/')[2]); // same match id
    });

    await test.step('8. Verify match-center tabs all point at this match id', async () => {
      await matchCenterPage.expectTabs(data.matchCenterTabs);
    });

    await test.step('9. Open the "Scorecard" tab', async () => {
      await matchCenterPage.openTab('Scorecard');
      await matchCenterPage.expectUrl(/\/live-cricket-scorecard\/\d+\//);
      await matchCenterPage.expectHeadingContains(/Scorecard$/);
    });
  });
});
