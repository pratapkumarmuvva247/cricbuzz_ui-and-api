import { test, expect } from '@fixtures/test.fixture';
import { TeamProfilePage } from '@ui/pages/TeamProfilePage';
import nav from '@data/navigation.data.json';
import teams from '@data/teams.data.json';

/**
 * TC_UI_01 – Header navigation & team squad journey
 * Home → verify every primary nav link → Teams → India → Players
 */
test.describe('TC_UI_01 | Header navigation and team squad', () => {
  test('header links are correct and India squad is reachable via Teams @smoke @ui', async ({
    page,
    homePage,
    teamsPage,
  }) => {
    const teamsLink = nav.headerLinks.find((l) => l.label === 'Teams')!;
    const india = teams.india;
    const indiaPage = new TeamProfilePage(page, india.path);

    await test.step('1. Open the Cricbuzz home page', async () => {
      await homePage.open();
      await homePage.expectLoaded();
    });

    await test.step('2. Verify every primary header link (text, title, href)', async () => {
      for (const link of nav.headerLinks) {
        await homePage.header.expectLinkRendered(link);
      }
    });

    await test.step('3. Click "Teams" in the header', async () => {
      await homePage.header.navigateTo(teamsLink);
      await teamsPage.waitForReady();
      await teamsPage.expectUrl(/\/cricket-team$/);
      await teamsPage.expectHeadingContains('Cricket Teams');
    });

    await test.step('4. Verify team category pills; "International" is selected by default', async () => {
      await teamsPage.expectCategoryTabs(nav.teamCategories);
      await teamsPage.expectCategoryActive('International');
    });

    await test.step(`5. Open the "${india.name}" team page`, async () => {
      await teamsPage.openTeam(india.path);
      await indiaPage.waitForReady();
      await indiaPage.expectHeadingContains(india.name);
      await expect(page).toHaveTitle(new RegExp(india.pageTitleContains));
    });

    await test.step('6. Verify all team sub-tabs are present', async () => {
      await indiaPage.expectSubTabs(nav.teamSubTabs);
    });

    await test.step('7. Open the "Players" tab and validate the squad list', async () => {
      await indiaPage.openSubTab('Players');
      await indiaPage.expectUrl(new RegExp(`${india.path}/players$`));

      const players = await indiaPage.players();
      expect(players.length, 'squad size').toBeGreaterThanOrEqual(india.minSquadSize);

      for (const p of players) {
        expect(p.name, `player name for ${p.href}`).not.toBe('');
        expect(p.href).toMatch(/^\/profiles\/\d+\/[a-z0-9-]+$/);
      }
      const ids = players.map((p) => p.href.split('/')[2]);
      expect(new Set(ids).size, 'no duplicate players').toBe(ids.length);
    });
  });
});
