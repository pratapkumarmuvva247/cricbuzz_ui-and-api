import { expect, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { LiveScoresLocators as L } from '../locators/liveScores.locators';

export interface MatchCardInfo {
  title: string;
  href: string;
  teams: [string, string];
}

/** /cricket-match/live-scores (+ /recent-matches, /upcoming-matches). */
export class LiveScoresPage extends BasePage {
  protected readonly path = '/cricket-match/live-scores';

  tab(name: string): Locator {
    return this.visible(L.tab(name));
  }

  filterPill(name: string): Locator {
    return this.visible(L.filterPill(name));
  }

  matchCards(): Locator {
    return this.visibleAll(L.matchCard);
  }

  async expectTabActive(name: string): Promise<void> {
    await expect(this.tab(name)).toHaveClass(L.activeTabClass);
  }

  async expectTabInactive(name: string): Promise<void> {
    await expect(this.tab(name)).not.toHaveClass(L.activeTabClass);
  }

  async openTab(name: string): Promise<void> {
    const tab = this.tab(name);
    const href = (await tab.getAttribute('href'))!;
    await Promise.all([this.page.waitForURL(`**${href}`), tab.click()]);
    await this.waitForReady();
  }

  async selectFilter(name: string): Promise<void> {
    await this.filterPill(name).click();
    await expect(this.filterPill(name)).toHaveClass(L.activePillClass);
  }

  async expectFilterActive(name: string): Promise<void> {
    await expect(this.filterPill(name)).toHaveClass(L.activePillClass);
  }

  async expectFilterInactive(name: string): Promise<void> {
    await expect(this.filterPill(name)).not.toHaveClass(L.activePillClass);
  }

  /** Reads the title attribute ("England vs Australia, 4th T20I") and splits out both team names. */
  async readCard(index: number): Promise<MatchCardInfo> {
    const card = this.matchCards().nth(index);
    const title = ((await card.getAttribute('title')) ?? '').trim();
    const href = (await card.getAttribute('href')) ?? '';
    const [teamA, rest = ''] = title.split(' vs ');
    const teamB = rest.split(',')[0];
    return { title, href, teams: [teamA.trim(), teamB.trim()] };
  }

  async openCard(index: number): Promise<void> {
    const card = this.matchCards().nth(index);
    await Promise.all([this.page.waitForURL(/\/live-cricket-scores\/\d+\//), card.click()]);
  }
}
