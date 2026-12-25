/**
 * Layout a browser computes and jsdom does not: overflow that becomes a
 * scroller, the Sidebar's switch to a Sheet below 768px, and the collapse of
 * every animation under `prefers-reduced-motion`.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test("DataTable scrolls inside its card at a phone width, never the page", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await openDemo(page, "data-table/overview");
  const scroller = page.locator('[data-slot="table-container"]').first();
  const overflow = await scroller.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow, "the table is wider than its container").toBeGreaterThan(0);
  await scroller.evaluate((el) => el.scrollBy({ left: 200 }));
  expect(await scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  const pageOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(pageOverflow, "the page itself does not scroll sideways").toBeLessThanOrEqual(0);
});

test("a docs page's wide Markdown table scrolls in its own box at 390px, never the page (#291)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // FilterBar's page holds the widest one: its Composition table of filter types.
  await page.goto("/components/filter-bar/");
  const region = page.getByRole("region", { name: "Composition" });
  await expect(region).toHaveAttribute("tabindex", "0");
  expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => window.innerWidth),
  );

  await region.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

  // Wide enough for the table, the box is neither a region nor a tab stop.
  await page.setViewportSize({ width: 1920, height: 1080 });
  await expect(page.locator("[data-prose-table]").first()).not.toHaveAttribute("tabindex");
  await expect(page.getByRole("region", { name: "Composition" })).toHaveCount(0);
});

test("ScrollArea's viewport is the element that scrolls", async ({ page }) => {
  await openDemo(page, "scroll-area/horizontal");
  const viewport = page.locator('[data-slot="scroll-area-viewport"]').first();
  expect(await viewport.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await viewport.evaluate((el) => el.scrollBy({ left: 150 }));
  expect(await viewport.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test("Sidebar is a panel on a desktop and a Sheet on a phone", async ({ page }) => {
  await openDemo(page, "sidebar/overview");
  await expect(page.getByRole("button", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.setViewportSize({ width: 375, height: 800 });
  await openDemo(page, "sidebar/overview");
  await expect(page.getByRole("button", { name: "Dashboard" })).toBeHidden();
  const toggle = page.getByRole("button", { name: "Toggle Sidebar" }).first();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  // The modal Sheet hides the trigger from the accessibility tree, so find it by its slot.
  await expect(
    page.locator('[data-slot="sidebar-edge-trigger"][data-placement="page"]').first(),
  ).toHaveAttribute("aria-expanded", "true");
  await expect(sheet.getByRole("button", { name: "Dashboard" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
});

test("an open Sidebar's trigger announces it without looking pressed", async ({ page }) => {
  await openDemo(page, "sidebar/header-trigger");
  // The rail shares the name, so take the trigger by its slot.
  const toggle = page.locator('[data-slot="sidebar-trigger"]').first();
  await expect(toggle).toHaveAccessibleName("Toggle Sidebar");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const background = () => toggle.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.mouse.move(0, 0);
  expect(await background()).toBe("rgba(0, 0, 0, 0)");
  // Hover still fills it, as on any ghost button.
  await toggle.hover();
  await expect.poll(background).not.toBe("rgba(0, 0, 0, 0)");
});

test.describe("reduced motion", () => {
  async function dialogAnimation(page: import("@playwright/test").Page) {
    await openDemo(page, "dialog/default");
    await page.getByRole("button", { name: "Open dialog" }).click();
    const content = page.getByRole("dialog", { name: "Share link" });
    await expect(content).toBeVisible();
    return content.evaluate((el) => parseFloat(getComputedStyle(el).animationDuration));
  }

  test("a dialog animates in when motion is allowed", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    expect(await dialogAnimation(page)).toBeGreaterThan(0.01);
  });

  test("under prefers-reduced-motion it appears and leaves in a frame", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await dialogAnimation(page)).toBeLessThan(0.001);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});
