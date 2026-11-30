import { expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { MatchCenterLocators as L } from '../locators/matchCenter.locators';

/** /live-cricket-scores/{matchId}/{slug} – commentary landing page of a match. */
export class MatchCenterPage extends BasePage {
  protected readonly path: string;

  constructor(page: ConstructorParameters<typeof BasePage>[0], matchId?: number, slug?: string) {
    super(page);
    this.path = matchId ? `/live-cricket-scores/${matchId}/${slug ?? ''}` : '/';
  }

  tab(name: string): Locator {
    return this.visible(L.tab(name));
  }

  /** Match id extracted from the current URL. */
  matchIdFromUrl(): number {
    const m = this.page.url().match(/\/(\d+)\//);
    return m ? Number(m[1]) : NaN;
  }

  async expectTabs(names: string[]): Promise<void> {
    const id = this.matchIdFromUrl();
    for (const name of names) {
      const tab = this.tab(name);
      await expect(tab, `Match-center tab "${name}"`).toBeVisible();
      await expect(tab).toHaveAttribute('href', new RegExp(`/${id}/`));
    }
  }

  async openTab(name: string): Promise<void> {
    const tab = this.tab(name);
    const href = (await tab.getAttribute('href'))!;
    await Promise.all([this.page.waitForURL(`**${href}`), tab.click()]);
    await this.waitForReady();
  }
}
