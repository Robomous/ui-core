/**
 * CodeBlock's language tabs and line-number links, driven from the keyboard in a real browser. The
 * jsdom tests in `tests/components/code-block.test.tsx` hold the roles, names and `aria-*`; this
 * holds what needs real focus and layout: one Tab stop for the row, the arrows moving focus and the
 * selection together, Tab leaving the row for the code, and a line-number link big enough to hit.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test.describe("CodeBlock language tabs", () => {
  test("the row is one Tab stop, and Tab leaves it for the code", async ({ page }) => {
    await openDemo(page, "code-block/language-tabs");
    const tabs = page.getByRole("tab");
    await expect(tabs).toHaveCount(3);

    await page.keyboard.press("Tab");
    await expect(tabs.nth(0)).toBeFocused();
    // The next stop is not another tab: the roving row has one.
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Copy code" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("tabpanel")).toBeFocused();
  });

  test("the arrows, Home and End move focus and select together", async ({ page }) => {
    await openDemo(page, "code-block/language-tabs");
    const tabs = page.getByRole("tab");
    const panel = page.getByRole("tabpanel");
    await page.keyboard.press("Tab");
    await expect(panel).toContainText("pnpm add");

    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(panel).toContainText("npm install");

    await page.keyboard.press("End");
    await expect(tabs.nth(2)).toBeFocused();
    await expect(panel).toContainText("yarn add");

    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(0)).toBeFocused();
    await expect(panel).toContainText("pnpm add");

    await page.keyboard.press("ArrowLeft");
    await expect(tabs.nth(2)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(tabs.nth(0)).toBeFocused();
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  });

  test("the selected tab is where Tab returns to", async ({ page }) => {
    await openDemo(page, "code-block/language-tabs");
    const tabs = page.getByRole("tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Tab"); // copy button
    await page.keyboard.press("Shift+Tab");
    await expect(tabs.nth(1)).toBeFocused();
  });

  test("a modified arrow is left to the browser", async ({ page }) => {
    await openDemo(page, "code-block/language-tabs");
    const tabs = page.getByRole("tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Alt+ArrowRight");
    await expect(tabs.nth(0)).toBeFocused();
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  });
});

test.describe("CodeBlock line-number links", () => {
  test("each link is at least 24 by 24 CSS pixels and no two overlap", async ({ page }) => {
    await openDemo(page, "code-block/referenced-lines");
    const links = page.getByRole("link", { name: /^Line \d+$/ });
    const count = await links.count();
    expect(count).toBeGreaterThan(1);
    let previousBottom = -Infinity;
    for (let index = 0; index < count; index += 1) {
      const box = await links.nth(index).boundingBox();
      expect(box!.width, `link ${index + 1} width`).toBeGreaterThanOrEqual(24);
      expect(box!.height, `link ${index + 1} height`).toBeGreaterThanOrEqual(24);
      // Rounded: layout may leave a sub-pixel seam between rows.
      expect(box!.y, `link ${index + 1} overlaps the one above`).toBeGreaterThanOrEqual(
        previousBottom - 0.5,
      );
      previousBottom = box!.y + box!.height;
    }
  });

  test("a block with plain line numbers keeps its 20px rows", async ({ page }) => {
    await openDemo(page, "code-block/added-removed");
    const row = await page.locator('[data-line="1"]').boundingBox();
    expect(row!.height).toBe(20);
  });
});
