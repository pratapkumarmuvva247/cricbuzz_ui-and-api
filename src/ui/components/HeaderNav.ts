import { expect, Locator, Page } from '@playwright/test';
import { HeaderLocators } from '../locators/header.locators';

export interface NavLink {
  label: string;
  title: string;
  href: string;
}

/** Reusable component: the top navigation bar present on every page. */
export class HeaderNav {
  constructor(private readonly page: Page) {}

  logo(): Locator {
    return this.page.locator(HeaderLocators.logo).filter({ visible: true }).first();
  }

  link(item: NavLink): Locator {
    return this.page.locator(HeaderLocators.navLink(item.title, item.href)).filter({ visible: true }).first();
  }

  async expectLinkRendered(item: NavLink): Promise<void> {
    const link = this.link(item);
    await expect(link, `Header link "${item.label}" should be visible`).toBeVisible();
    await expect(link).toHaveText(item.label);
    await expect(link).toHaveAttribute('href', item.href);
  }

  async navigateTo(item: NavLink): Promise<void> {
    await Promise.all([
      this.page.waitForURL((url) => url.pathname.startsWith(item.href)),
      this.link(item).click(),
    ]);
  }
}
