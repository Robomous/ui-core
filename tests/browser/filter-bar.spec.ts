/**
 * FilterBar in a real browser: an editor opening anchored to its chip (and staying there when its
 * pill turns into a chip under it), the keyboard-only path through the row, the menu and an editor,
 * the narrow layout without sideways scrolling, and the chips' motion: none at mount, none on a
 * keyboard removal, none under reduced motion, and an entrance and an exit otherwise. Roles,
 * names, values and the URL are held by tests/components/filter-bar.test.tsx.
 *
 * Motion is read from `animationstart` events recorded from the first script on the page, so a test
 * asks what played, never how long to wait for it.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

declare global {
  interface Window {
    __filterBarMotion: string[];
  }
}

/** Records every animation a chip or a pill starts, by slot and animation name, from page load. */
async function recordMotion(page: Page) {
  await page.addInitScript(() => {
    window.__filterBarMotion = [];
    document.addEventListener("animationstart", (event) => {
      const slot = (event.target as HTMLElement).dataset?.slot ?? "";
      if (slot === "filter-bar-chip" || slot === "filter-bar-pill") {
        const leaving = (event.target as HTMLElement).hasAttribute("inert") ? "-leaving" : "";
        window.__filterBarMotion.push(`${slot}${leaving}:${event.animationName}`);
      }
    });
  });
}

const motion = (page: Page) => page.evaluate(() => window.__filterBarMotion);
const toolbar = (page: Page) => page.getByRole("toolbar", { name: "Filters" });
const item = (page: Page, name: string | RegExp) =>
  toolbar(page).getByRole("button", { name, exact: typeof name === "string" });

/**
 * Resolves once the element's own animations have finished. Not `settled`: an open options list
 * carries a scroll-driven fade, an animation that never finishes.
 */
async function entered(locator: Locator) {
  await locator.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  );
}

async function box(locator: Locator) {
  const rect = await locator.boundingBox();
  expect(rect).not.toBeNull();
  return rect!;
}

test.describe("FilterBar", () => {
  test("opens an editor under its chip, start-aligned, and keeps it there as a pill becomes a chip", async ({
    page,
  }) => {
    await openDemo(page, "filter-bar/overview");
    const chip = item(page, "Status: Paid, Overdue");
    await chip.click();
    const editor = page.getByRole("dialog", { name: "Status" });
    await expect(editor).toBeVisible();
    // Measured once the surface's own entrance (a zoom) has finished.
    await entered(editor);
    const anchor = await box(page.locator('[data-slot="filter-bar-chip"]').first());
    const surface = await box(editor);
    expect(Math.abs(surface.x - anchor.x)).toBeLessThanOrEqual(1);
    expect(surface.y).toBeGreaterThanOrEqual(anchor.y + anchor.height);
    await page.keyboard.press("Escape");
    await expect(editor).toBeHidden();

    // A pill takes its first value with its editor open: the editor stays with the new chip.
    await item(page, "Owner").click();
    const owner = page.getByRole("dialog", { name: "Owner" });
    await owner.getByRole("option", { name: /Mateo Ríos/ }).click();
    await expect(item(page, "Owner: Mateo Ríos")).toBeVisible();
    const ownerChip = page.locator('[data-slot="filter-bar-chip"]', {
      has: page.getByRole("button", { name: "Owner: Mateo Ríos" }),
    });
    // The new chip plays its entrance (a scale) under the open editor, which follows it.
    await entered(ownerChip);
    await entered(owner);
    const anchored = await box(ownerChip);
    await expect
      .poll(async () => Math.abs((await box(owner)).x - anchored.x))
      .toBeLessThanOrEqual(1);
    expect((await box(owner)).y).toBeGreaterThanOrEqual(anchored.y + anchored.height);
  });

  test("goes through the row, an editor and the menu with the keyboard alone", async ({ page }) => {
    await openDemo(page, "filter-bar/overview");
    await page.getByRole("searchbox", { name: "Search" }).focus();
    await page.keyboard.press("Tab");
    await expect(item(page, "Status: Paid, Overdue")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "Owner")).toBeFocused();

    await page.keyboard.press("Enter");
    const editor = page.getByRole("dialog", { name: "Owner" });
    await expect(editor.getByRole("combobox", { name: "Search Owner" })).toBeFocused();
    await page.keyboard.type("ana");
    await page.keyboard.press("Enter");
    await expect(item(page, "Owner: Ana Cárdenas")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(editor).toBeHidden();
    await expect(item(page, "Owner: Ana Cárdenas")).toBeFocused();

    await page.keyboard.press("Delete");
    await expect(item(page, "Owner")).toBeFocused();

    await page.keyboard.press("End");
    await expect(item(page, "Filter")).toBeFocused();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    // The menu opened from the keyboard lands on its first item.
    await expect(menu.getByRole("menuitem", { name: "Client" })).toBeFocused();
    await page.keyboard.press("Enter");
    const client = page.getByRole("dialog", { name: "Client" });
    await expect(client.getByRole("combobox", { name: "Search Client" })).toBeFocused();
    // Closed empty, the new chip goes and «+ Filter» has focus again.
    await page.keyboard.press("Escape");
    await expect(client).toBeHidden();
    await expect(item(page, /^Client/)).toHaveCount(0);
    await expect(item(page, "Filter")).toBeFocused();

    // Tab leaves the row in one step.
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Clear all" })).toBeFocused();
  });

  test("follows the row as drawn with the arrows, right to left", async ({ page }) => {
    await openDemo(page, "filter-bar/overview");
    await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
    await item(page, "Status: Paid, Overdue").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(item(page, "Owner")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "Status: Paid, Overdue")).toBeFocused();
  });

  test("puts the search on its own row at 390px and never scrolls the page sideways", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openDemo(page, "filter-bar/overview");
    const search = await box(page.locator('[data-slot="filter-bar-search"]'));
    const row = await box(page.locator('[data-slot="filter-bar-row"]'));
    const filters = await box(toolbar(page));
    expect(Math.abs(search.width - row.width)).toBeLessThanOrEqual(1);
    expect(filters.y).toBeGreaterThanOrEqual(search.y + search.height);
    // Each pill and chip stays inside the bar: they wrap rather than overflow.
    for (const element of await toolbar(page).locator("[data-filter-bar-item]").all()) {
      const rect = await box(element);
      expect(rect.x + rect.width).toBeLessThanOrEqual(row.x + row.width + 1);
    }
    await item(page, "Status: Paid, Overdue").click();
    await expect(page.getByRole("dialog", { name: "Status" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "the page does not scroll sideways").toBeLessThanOrEqual(0);
  });

  test("plays no motion at mount, and none on a keyboard removal", async ({ page }) => {
    await recordMotion(page);
    await openDemo(page, "filter-bar/overview");
    await settled(page);
    expect(await motion(page)).toEqual([]);

    await item(page, "Status: Paid, Overdue").focus();
    await page.keyboard.press("Backspace");
    await expect(item(page, "Status")).toBeFocused();
    await settled(page);
    expect(await motion(page)).toEqual([]);
  });

  test("enters a chip and lets one leave when the pointer adds or removes it", async ({ page }) => {
    await recordMotion(page);
    await openDemo(page, "filter-bar/overview");

    // A pill that takes a value turns into a chip that enters.
    await item(page, "Owner").click();
    await page
      .getByRole("dialog", { name: "Owner" })
      .getByRole("option", { name: /Lucía Herrera/ })
      .click();
    await expect.poll(() => motion(page)).toContain("filter-bar-chip:enter");
    await page.keyboard.press("Escape");

    // A chip that is not quick leaves through a copy that plays its exit, then goes.
    await item(page, "Filter").click();
    await page.getByRole("menuitem", { name: "Site" }).click();
    await page
      .getByRole("dialog", { name: "Site" })
      .getByRole("option", { name: /Monterrey/ })
      .click();
    await page.keyboard.press("Escape");
    await expect(item(page, "Site: Monterrey")).toBeFocused();
    await page.getByRole("button", { name: "Remove Site filter" }).click();
    await expect.poll(() => motion(page)).toContain("filter-bar-chip-leaving:exit");
    await expect(page.locator('[data-slot="filter-bar-chip"][inert]')).toHaveCount(0);
    await expect(item(page, "Filter")).toBeFocused();

    // A quick chip removed by its × turns back into its pill, which enters.
    await page.getByRole("button", { name: "Remove Owner filter" }).click();
    await expect.poll(() => motion(page)).toContain("filter-bar-pill:enter");
    await expect(item(page, "Owner")).toBeFocused();
  });

  test("plays no chip motion under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await recordMotion(page);
    await openDemo(page, "filter-bar/overview");
    await item(page, "Owner").click();
    await page
      .getByRole("dialog", { name: "Owner" })
      .getByRole("option", { name: /Lucía Herrera/ })
      .click();
    await expect(item(page, "Owner: Lucía Herrera")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Remove Owner filter" }).click();
    await expect(item(page, "Owner")).toBeFocused();
    await page.getByRole("button", { name: "Remove Status filter" }).click();
    await expect(item(page, "Status")).toBeFocused();
    await settled(page);
    expect(await motion(page)).toEqual([]);
    await expect(page.locator('[data-slot="filter-bar-chip"][inert]')).toHaveCount(0);
  });

  test("speaks the result count once it settles", async ({ page }) => {
    await openDemo(page, "filter-bar/overview");
    const status = page.locator('[data-slot="filter-bar-footer"] [role="status"]');
    await expect(status).toHaveText("");
    await page.getByRole("button", { name: "Remove Status filter" }).click();
    await expect(status).toHaveText("12 of 12 results");
  });

  test("writes the URL and reads it back on a reload", async ({ page }) => {
    await openDemo(page, "filter-bar/url");
    await item(page, "State").click();
    const editor = page.getByRole("dialog", { name: "State" });
    await editor.getByRole("option", { name: "Running" }).click();
    await editor.getByRole("option", { name: "Error" }).click();
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\?state=running&state=error$/);
    await page.reload();
    await expect(page.locator("body")).toHaveAttribute("data-demo-ready", "filter-bar/url");
    await expect(item(page, "State: Running, Error")).toBeVisible();
    await expect(page.getByText("4 of 5 results")).toBeVisible();
  });
});
