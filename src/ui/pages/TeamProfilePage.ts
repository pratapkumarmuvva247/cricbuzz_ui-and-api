import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { TeamProfileLocators } from '../locators/teams.locators';

export interface PlayerCard {
  name: string;
  href: string;
}

/** /cricket-team/{slug}/{id} and its sub tabs. */
export class TeamProfilePage extends BasePage {
  constructor(page: Page, protected readonly path: string) {
    super(page);
  }

  subTab(name: string): Locator {
    return this.visible(TeamProfileLocators.subTab(name, this.path));
  }

  async expectSubTabs(names: string[]): Promise<void> {
    for (const name of names) {
      await expect(this.subTab(name), `Team sub-tab "${name}"`).toBeVisible();
    }
  }

  async openSubTab(name: string): Promise<void> {
    const tab = this.subTab(name);
    const href = (await tab.getAttribute('href'))!;
    await Promise.all([this.page.waitForURL(`**${href}`), tab.click()]);
  }

  async players(): Promise<PlayerCard[]> {
    const links = this.visibleAll(TeamProfileLocators.playerLink);
    await links.first().waitFor();
    return links.evaluateAll((els) =>
      els.map((a) => ({
        name: (a.getAttribute('title') || (a as HTMLElement).innerText).trim(),
        href: a.getAttribute('href') ?? '',
      })),
    );
  }
}
