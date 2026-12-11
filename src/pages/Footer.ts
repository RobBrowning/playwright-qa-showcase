import { type Locator, type Page } from '@playwright/test';

/**
 * The page footer, present on every logged-in page. Visual specs mask the
 * copyright line because it carries the current year (ADR 0008).
 */
export class Footer {
  readonly copyright: Locator;

  constructor(page: Page) {
    this.copyright = page.getByTestId('footer-copy');
  }
}
