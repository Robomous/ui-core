import { expect, type Page } from "@playwright/test";

/**
 * Opens one demo's fixture page and waits until React has hydrated it: Astro
 * drops the `ssr` attribute from an island once it has hydrated, and before
 * that the server-rendered markup does not respond to keys or clicks.
 */
export async function openDemo(page: Page, demo: string): Promise<void> {
  await page.goto(`/test/${demo}/`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

/** Whether the focused element is inside the element the locator names. */
export async function focusIsWithin(page: Page, selector: string): Promise<boolean> {
  return page.evaluate(
    (css) => document.querySelector(css)?.contains(document.activeElement) ?? false,
    selector,
  );
}
