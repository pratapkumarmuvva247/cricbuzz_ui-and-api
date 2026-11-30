import { expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { TeamsLocators } from '../locators/teams.locators';

/** /cricket-team – directory of all teams. */
export class TeamsPage extends BasePage {
  protected readonly path = '/cricket-team';

  categoryTab(name: string): Locator {
    return this.visible(TeamsLocators.categoryTab(name));
  }

  teamLink(path: string): Locator {
    return this.visible(TeamsLocators.teamLink(path));
  }

  async expectCategoryTabs(names: string[]): Promise<void> {
    for (const name of names) {
      await expect(this.categoryTab(name), `Category tab "${name}"`).toBeVisible();
    }
  }

  async expectCategoryActive(name: string): Promise<void> {
    await expect(this.categoryTab(name), `Category "${name}" should be selected`).toHaveClass(
      TeamsLocators.activeCategoryClass,
    );
  }

  async openTeam(path: string): Promise<void> {
    await Promise.all([this.page.waitForURL(`**${path}`), this.teamLink(path).click()]);
  }
}
