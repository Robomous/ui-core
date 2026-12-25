/**
 * CodeBlock's language tabs and line-number links, driven from the keyboard in a real browser. The
 * jsdom tests in `tests/components/code-block.test.tsx` hold the roles, names and `aria-*`; this
 * holds what needs real focus and layout: one Tab stop for the row, the arrows moving focus and the
 * selection together, Tab leaving the row for the code, and a line-number link big enough to hit.
 */
import { expect, test, type Page } from "@playwright/test";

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

test.describe("CodeBlock as a scroll region", () => {
  test("the code is plain text while it fits and a named, focusable region once it overflows", async ({
    page,
  }) => {
    await openDemo(page, "code-block/overview");
    const pre = page.locator("pre");
    expect(await pre.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(false);
    await expect(pre).not.toHaveAttribute("tabindex", /.*/);
    await expect(pre).not.toHaveAttribute("role", /.*/);
    await expect(pre).not.toHaveAttribute("aria-label", /.*/);

    await page.setViewportSize({ width: 240, height: 800 });
    const region = page.getByRole("region", { name: "example.ts source" });
    await expect(region).toHaveAttribute("tabindex", "0");
    expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);

    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press("Tab");
      if (await region.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(region).toBeFocused();
    // The ring is drawn on the figure, which the fade's mask does not reach.
    expect(await page.locator("figure").evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe(
      "none",
    );
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test("a block whose line numbers are links takes no stop of its own, even when it overflows", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 240, height: 800 });
    await openDemo(page, "code-block/referenced-lines");
    const pre = page.locator("pre");
    expect(await pre.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await expect(pre).not.toHaveAttribute("tabindex", /.*/);
    await expect(pre).not.toHaveAttribute("aria-label", /.*/);
  });
});

test.describe("CodeBlock copy announcement", () => {
  test("a polite live region says Copied after the copy button is pressed", async ({
    browserName,
    context,
    page,
  }) => {
    // Only Chromium has clipboard permissions to grant; WebKit allows the write on a click.
    if (browserName === "chromium") {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    }
    await openDemo(page, "code-block/overview");
    const status = page.locator('figure > [aria-live="polite"]');
    await expect(status).toHaveText("");
    await page.getByRole("button", { name: "Copy code" }).click();
    await expect(status).toHaveText("Copied");
    await expect(status).toHaveText("", { timeout: 4000 });
  });
});

/**
 * No scrollbar (#290's follow-up, the Snippet treatment): a classic one drew a grey bar under the
 * last line. The code still scrolls, says when a line overflows (`data-overflowing`, which also
 * draws the static end fade where scroll timelines are missing), and keyboard focus drops the fade.
 */
test.describe("CodeBlock overflow", () => {
  const code = (page: Page) => page.locator("[data-slot=code-block] pre").first();
  const style = (page: Page) =>
    code(page).evaluate((pre: HTMLElement) => {
      const css = getComputedStyle(pre);
      return {
        scrollbarWidth: css.scrollbarWidth,
        scrollbarBox: pre.offsetHeight - pre.clientHeight,
        mask: css.maskImage || css.webkitMaskImage,
        scrolls: pre.scrollWidth > pre.clientWidth,
      };
    });

  test("a line that overflows scrolls with no scrollbar, under its fade", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await openDemo(page, "code-block/overview");
    await expect(code(page)).toHaveAttribute("data-overflowing", "true");
    const at = await style(page);
    expect(at.scrolls).toBe(true);
    expect(at.scrollbarWidth).toBe("none");
    // No box is given to a scrollbar, where Chromium's classic one took about 15px.
    expect(at.scrollbarBox).toBe(0);
    expect(at.mask).toContain("gradient");
    // The overflowing code is a tab stop: focus shows it whole, and the arrows scroll it.
    await code(page).focus();
    await expect(code(page)).toBeFocused();
    await expect.poll(async () => (await style(page)).mask).toBe("none");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => code(page).evaluate((pre) => pre.scrollLeft)).toBeGreaterThan(0);
  });

  test("says it overflows when its line links make it no tab stop of its own", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await openDemo(page, "code-block/referenced-lines");
    await expect(code(page)).not.toHaveAttribute("role", "region");
    await expect(code(page)).toHaveAttribute("data-overflowing", "true");
    expect((await style(page)).scrollbarBox).toBe(0);
  });

  test("code that fits draws no scrollbar and does not say it overflows", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openDemo(page, "code-block/added-removed");
    await expect(code(page)).not.toHaveAttribute("data-overflowing");
    const at = await style(page);
    expect(at.scrolls).toBe(false);
    expect(at.scrollbarBox).toBe(0);
  });
});
