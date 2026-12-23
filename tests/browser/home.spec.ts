/**
 * The docs site's own pages at a phone's width, and the home's live cells (#288): no page scrolls
 * sideways at 320, 375 or 390px; a cell's picture answers the keyboard, a tap and the pointer; and
 * under reduced motion the hero shows its end state at once.
 */
import { expect, test, type Page } from "@playwright/test";

/** The home, a component page with a long one-word title, a component page whose prose table
 * holds long identifiers, and a foundation page whose reference rows hold a long arbitrary class. */
const PAGES = [
  "/",
  "/components/destructive-action-modal/",
  "/components/filter-bar/",
  "/docs/materials/",
];
const WIDTHS = [320, 375, 390];

/** Opens a page once it has loaded (its module scripts have run) and its fonts are in. An island
 * that hydrates when visible (the hero's copy button) is left to do so. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const width of WIDTHS) {
  test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of PAGES) {
      await open(page, path);
      // The hero plays on load: its pointer and name tag move, so wait for the end state too.
      await expect.poll(() => sideways(page), { message: `${path} at ${width}px` }).toBe(0);
    }
  });
}

test("the home loads without a console error", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  await open(page, "/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Robomous design system" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("the Icons cell is one radio group the arrows move through", async ({ page }) => {
  await open(page, "/");
  const group = page.getByRole("radiogroup", { name: "Button size" });
  // At rest every size is drawn, sm is picked and its column's px is marked.
  await expect(group.getByRole("radio")).toHaveCount(8);
  const sm = group.getByRole("radio", { name: "New, sm", exact: true });
  await expect(sm).toHaveAttribute("aria-checked", "true");
  await expect(page.locator('[data-home-px="12"]')).toHaveAttribute("data-picked", "");
  await sm.focus();
  await page.keyboard.press("ArrowRight");
  const next = group.getByRole("radio", { name: "New, default", exact: true });
  await expect(next).toBeFocused();
  await expect(next).toHaveAttribute("aria-checked", "true");
  await expect(sm).toHaveAttribute("aria-checked", "false");
  // Down reaches the square size of the same column, and the column's px stays marked.
  await page.keyboard.press("ArrowDown");
  const square = group.getByRole("radio", { name: "New, icon", exact: true });
  await expect(square).toBeFocused();
  await expect(square).toHaveAttribute("aria-checked", "true");
  await expect(page.locator('[data-home-px="14"]')).toHaveAttribute("data-picked", "");
  await expect(page.locator('[data-home-px="12"]')).not.toHaveAttribute("data-picked", /.*/);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true });

  test("a tap raises the Materials surface one preset, and Escape sets it down", async ({
    page,
  }) => {
    await open(page, "/");
    const surface = page.getByRole("button", { name: "Card. Raise to popover" });
    await surface.tap();
    const raised = page.getByRole("button", { name: "Popover. Raise to dialog" });
    await expect(raised).toBeVisible();
    await raised.focus();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Card. Raise to popover" })).toBeVisible();
  });
});

test("under reduced motion the hero shows its end state at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/");
  const hero = page.locator("[data-home-hero]");
  await expect(hero).not.toHaveAttribute("data-play", /.*/);
  // The list is closed and the checks have passed: no step of the scene is left to play.
  await expect(hero.locator(".home-h-list")).toBeHidden();
  await expect(hero.locator(".home-h-passed")).toHaveCSS("opacity", "1");
  await expect(hero.locator(".home-h-pending")).toHaveCSS("opacity", "0");
});
