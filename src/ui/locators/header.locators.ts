/**
 * Global header / top navigation.
 * Cricbuzz uses utility (Tailwind) classes that change often, so locators rely on
 * stable `title` + `href` attributes instead of class names.
 */
export const HeaderLocators = {
  /** Cricbuzz logo – first link to the site root. */
  logo: 'a[href="/"]',
  /** A primary nav link, e.g. navLink('Cricket Teams', '/cricket-team'). */
  navLink: (title: string, href: string) => `a[title="${title}"][href="${href}"]`,
  /** "More" dropdown trigger. */
  moreMenu: 'a[title="More Options"]',
  /** Horizontal match ticker shown under the header. */
  tickerAllMatches: 'a[title="All Matches"]',
} as const;
