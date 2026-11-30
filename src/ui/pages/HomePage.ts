import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  protected readonly path = '/';

  /** Home has no stable <h1>; the header logo marks readiness. */
  async waitForReady(): Promise<void> {
    await this.header.logo().waitFor({ state: 'visible' });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveTitle(/Cricbuzz/i);
    await expect(this.header.logo()).toBeVisible();
  }
}
