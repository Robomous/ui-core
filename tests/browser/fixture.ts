import { expect, type Page } from "@playwright/test";

/**
 * Opens one demo's fixture page and waits until the demo has rendered and every
 * island has hydrated: `DemoHost` marks `<body data-demo-ready>` once its demo
 * is on the page, and Astro drops the `ssr` attribute from an island (the
 * Toaster) once it has hydrated.
 */
export async function openDemo(page: Page, demo: string): Promise<void> {
  await page.goto(`/test/${demo}/`);
  await expect(page.locator("body")).toHaveAttribute("data-demo-ready", demo);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

/** Whether the focused element is inside the element the locator names. */
export async function focusIsWithin(page: Page, selector: string): Promise<boolean> {
  return page.evaluate(
    (css) => document.querySelector(css)?.contains(document.activeElement) ?? false,
    selector,
  );
}
