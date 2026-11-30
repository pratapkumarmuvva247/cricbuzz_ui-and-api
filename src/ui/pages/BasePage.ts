import { expect, Locator, Page } from '@playwright/test';
import { HeaderNav } from '../components/HeaderNav';

/** Behaviour shared by every Cricbuzz page object. */
export abstract class BasePage {
  readonly header: HeaderNav;

  constructor(protected readonly page: Page) {
    this.header = new HeaderNav(page);
  }

  /** Relative path the page object represents (used by open()). */
  protected abstract readonly path: string;

  async open(): Promise<void> {
    await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
    await this.assertNotBlocked();
    await this.waitForReady();
  }

  /**
   * Cricbuzz's CDN serves an "Access Denied" page to some automated (e.g. headless) browsers.
   * Fail fast with an actionable message instead of a confusing locator timeout.
   */
  async assertNotBlocked(): Promise<void> {
    const blocked =
      /access denied/i.test(await this.page.title()) ||
      (await this.page.locator('h1', { hasText: /access denied/i }).count()) > 0;
    if (blocked) {
      throw new Error(
        `Cricbuzz CDN returned "Access Denied" for ${this.page.url()}. ` +
          'The site blocks this browser mode – run the UI suite headed (HEADLESS=false / npm run test:headed). See README "Known limitations".',
      );
    }
  }

  /** Cricbuzz is server-rendered; an <h1> means main content is in the DOM. */
  async waitForReady(): Promise<void> {
    await this.page.locator('h1').first().waitFor({ state: 'visible' });
  }

  heading(): Locator {
    return this.page.locator('h1').first();
  }

  /**
   * Cricbuzz headings are often lower-case in the DOM and capitalised by CSS
   * (e.g. "live cricket score"), and some contain a hidden mobile copy of the title.
   * So compare the rendered text (innerText), ignoring case.
   */
  async expectHeadingContains(text: string | RegExp): Promise<void> {
    const pattern =
      typeof text === 'string'
        ? new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
        : new RegExp(text.source, text.flags.includes('i') ? text.flags : text.flags + 'i');
    await expect(this.heading()).toContainText(pattern, { useInnerText: true });
  }

  async expectUrl(pattern: RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }

  /** Cricbuzz renders hidden mobile duplicates of many links – always pick the visible one. */
  protected visible(selector: string): Locator {
    return this.page.locator(selector).filter({ visible: true }).first();
  }

  protected visibleAll(selector: string): Locator {
    return this.page.locator(selector).filter({ visible: true });
  }
}
