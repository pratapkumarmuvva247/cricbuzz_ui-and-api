import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ScorecardLocators as L } from '../locators/matchCenter.locators';

export type GridRow = Record<string, string>;

/** /live-cricket-scorecard/{matchId}/{slug} */
export class ScorecardPage extends BasePage {
  protected readonly path: string;

  constructor(page: Page, matchId: number, slug: string) {
    super(page);
    this.path = `/live-cricket-scorecard/${matchId}/${slug}`;
  }

  resultBanner(): Locator {
    return this.visible(L.resultBanner);
  }

  inningsTab(teamShortName: string, ordinal: string): Locator {
    return this.visible(L.inningsTab(teamShortName, ordinal));
  }

  inningsHeader(teamId: number, inningsId: number): Locator {
    return this.page.locator(L.inningsHeader(teamId, inningsId));
  }

  inningsPanel(teamId: number, inningsId: number): Locator {
    return this.page.locator(L.inningsPanel(teamId, inningsId));
  }

  async selectInnings(teamShortName: string, ordinal: string): Promise<void> {
    const tab = this.inningsTab(teamShortName, ordinal);
    await tab.click();
    await expect(tab).toHaveClass(L.activeInningsTabClass);
  }

  /**
   * Reads a grid (batting or bowling) into objects keyed by its own header row,
   * e.g. { Batter: "Shamyl Hussain c X b Y", R: "40", B: "43", ... }.
   * Keying by header text keeps the test resilient to column re-ordering.
   */
  private async readGrid(panel: Locator, rowSelector: string): Promise<GridRow[]> {
    return panel.locator(rowSelector).evaluateAll((rows) => {
      const cells = (r: Element) =>
        Array.from(r.children).map((c) => (c as HTMLElement).innerText.replace(/\s+/g, ' ').trim());
      const [header, ...body] = rows.map(cells);
      return body.map((vals) => Object.fromEntries(header.map((h, i) => [h, vals[i] ?? ''])));
    });
  }

  async readBatting(teamId: number, inningsId: number): Promise<GridRow[]> {
    return this.readGrid(this.inningsPanel(teamId, inningsId), L.battingRow);
  }

  async readBowling(teamId: number, inningsId: number): Promise<GridRow[]> {
    return this.readGrid(this.inningsPanel(teamId, inningsId), L.bowlingRow);
  }
}
