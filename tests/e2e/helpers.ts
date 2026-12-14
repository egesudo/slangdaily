import type { Locator, Page } from "@playwright/test";

/**
 * A test id on the live screen: the Today carousel keeps off-screen cards in the DOM (inert),
 * so their ids repeat; those are excluded here.
 */
export const live = (page: Page, id: string): Locator =>
  page.locator(`[data-testid="${id}"]:not([inert] *)`);
