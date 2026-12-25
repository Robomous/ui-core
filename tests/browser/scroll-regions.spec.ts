/**
 * The scrolling regions a component renders, driven from the keyboard in a real browser (WCAG
 * 2.1.1): Tab reaches ScrollArea's viewport, AttachmentGroup's row, and Snippet's text and Table's
 * card where they overflow at a phone width, they are named regions, the
 * arrow keys scroll them, and they draw a focus ring. A region whose content Tab already reaches
 * takes no stop of its own. The tab-stop decision itself is held by
 * `tests/components/scroll-regions.test.tsx`; the axe audit holds that no region is left
 * unreachable (`a11y.spec.ts`).
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

/** Tabs until `region` has focus, so the test does not hard-code what precedes it on the page. */
async function tabTo(page: Page, region: Locator) {
  for (let step = 0; step < 12; step += 1) {
    await page.keyboard.press("Tab");
    if (await region.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error("Tab never reached the region");
}

/**
 * Resolves once the region has stopped scrolling: its position is the same for three frames. A
 * smooth-scrolled arrow step is still moving when its first pixel shows, and a key pressed before
 * it comes to rest can be lost to it (Chromium under load keeps the arrow's target and drops an
 * End) or start from wherever it is (WebKit), so each key waits for the one before to land.
 */
const atRest = (region: Locator) =>
  region.evaluate(
    (el) =>
      new Promise<void>((resolve) => {
        let last = [-1, -1];
        let still = 0;
        const frame = () => {
          const now = [el.scrollTop, el.scrollLeft];
          still = now[0] === last[0] && now[1] === last[1] ? still + 1 : 0;
          last = now;
          if (still >= 3) resolve();
          else requestAnimationFrame(frame);
        };
        frame();
      }),
  );

const ring = (element: Locator) => element.evaluate((el) => getComputedStyle(el).boxShadow);

const SCROLL_AREAS = [
  { demo: "scroll-area/overview", name: "Items", axis: "y" },
  { demo: "scroll-area/vertical-list", name: "Items", axis: "y" },
  { demo: "scroll-area/fixed-header", name: "Items", axis: "y" },
  { demo: "scroll-area/horizontal", name: "Items", axis: "x" },
  { demo: "scroll-area/both", name: "Lines", axis: "y" },
] as const;

test.describe("ScrollArea from the keyboard", () => {
  for (const { demo, name, axis } of SCROLL_AREAS) {
    test(`${demo}: Tab reaches the region and the arrow keys scroll it`, async ({ page }) => {
      await openDemo(page, demo);
      const region = page.getByRole("region", { name });
      await expect(region).toHaveAttribute("tabindex", "0");

      await tabTo(page, region);
      await expect(region).toBeFocused();

      const position = () =>
        region.evaluate((el, a) => (a === "y" ? el.scrollTop : el.scrollLeft), axis);
      expect(await position()).toBe(0);
      await page.keyboard.press(axis === "y" ? "ArrowDown" : "ArrowRight");
      await expect.poll(position).toBeGreaterThan(0);
      await atRest(region);

      // Assert where each key lands, not that it moved: one smooth-scrolled arrow step can already
      // reach the end of a short region (scroll-area/both travels 29px), after which End is a no-op.
      if (axis === "y") {
        const end = await region.evaluate((el) => el.scrollHeight - el.clientHeight);
        await page.keyboard.press("End");
        await expect.poll(position).toBe(end);
        await page.keyboard.press("Home");
        await expect.poll(position).toBe(0);
      } else {
        // A sideways strip answers to ArrowLeft; one step back covers the one step forward.
        await page.keyboard.press("ArrowLeft");
        await expect.poll(position).toBe(0);
      }
    });
  }

  test("the focus ring is drawn on the root, which the fade's mask does not reach", async ({
    page,
  }) => {
    await openDemo(page, "scroll-area/vertical-list");
    const region = page.getByRole("region", { name: "Items" });
    const root = page.locator('[data-slot="scroll-area"]');
    expect(await ring(root)).toBe("none");

    await tabTo(page, region);
    expect(await ring(root)).not.toBe("none");
    expect(await region.evaluate((el) => getComputedStyle(el).maskImage)).not.toBe("none");
  });

  test("a region of focusable items takes no stop of its own", async ({ page, browserName }) => {
    await openDemo(page, "sortable-list/long-list");
    const region = page.getByRole("region", { name: "Scrollable items" });
    await expect(region).not.toHaveAttribute("tabindex", /.*/);
    expect(await region.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

    await page.keyboard.press("Tab");
    // Firefox makes every scroll container a Tab stop, whatever it holds, where Chromium and
    // WebKit skip one that holds focusable content. The markup is the same (asserted above: no
    // tabindex), so in Firefox the region is a stop the browser adds, and the handle is next.
    if (browserName === "firefox") await expect(region).toBeFocused();
    if (browserName === "firefox") await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: /^Reorder / }).first()).toBeFocused();
  });
});

test.describe("AttachmentGroup from the keyboard", () => {
  test("Tab reaches the row and the arrow keys scroll it", async ({ page }) => {
    await openDemo(page, "attachment/group");
    const row = page.getByRole("region", { name: "Files to upload" });
    await expect(row).toHaveAttribute("tabindex", "0");
    expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);

    await tabTo(page, row);
    await expect(row).toBeFocused();

    await page.keyboard.press("ArrowRight");
    await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test("the focus ring shows on the row, which takes the fade off while focused", async ({
    page,
  }) => {
    await openDemo(page, "attachment/group");
    const row = page.getByRole("region", { name: "Files to upload" });
    expect(await ring(row)).toBe("none");
    expect(await row.evaluate((el) => getComputedStyle(el).maskImage)).not.toBe("none");

    await tabTo(page, row);
    expect(await ring(row)).not.toBe("none");
    expect(await row.evaluate((el) => getComputedStyle(el).maskImage)).toBe("none");
  });
});

test.describe("Snippet and DataTable from the keyboard, at a phone width", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
  });

  test("Snippet: Tab reaches the overflowing command, which scrolls and shows a ring", async ({
    page,
  }) => {
    await openDemo(page, "snippet/overview");
    const text = page.getByRole("region", { name: "Command" }).last();
    await expect(text).toHaveAttribute("tabindex", "0");
    expect(await text.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(await ring(text)).toBe("none");

    await tabTo(page, text);
    await expect(text).toBeFocused();
    expect(await ring(text)).not.toBe("none");
    // The ring replaces the edge fade while focused: the fade's mask would erase it.
    expect(await text.evaluate((el) => getComputedStyle(el).maskImage)).toBe("none");

    await page.keyboard.press("ArrowRight");
    await expect.poll(() => text.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test("Snippet: only the commands that overflow are regions with a stop", async ({ page }) => {
    await openDemo(page, "snippet/variants");
    const states = await page.locator("pre").evaluateAll((pres) =>
      pres.map((el) => ({
        overflows: el.scrollWidth > el.clientWidth,
        stop: el.getAttribute("tabindex") === "0" && el.getAttribute("role") === "region",
        plain: !el.hasAttribute("tabindex") && !el.hasAttribute("role"),
      })),
    );
    expect(states.some((s) => s.overflows)).toBe(true);
    expect(states.some((s) => !s.overflows)).toBe(true);
    for (const s of states) expect(s.overflows ? s.stop : s.plain).toBe(true);
  });

  test("DataTable: Tab reaches the overflowing card, a named region that scrolls", async ({
    page,
  }) => {
    await openDemo(page, "data-table/wide");
    const region = page.getByRole("region", { name: "Wide table" });
    await expect(region).toHaveAttribute("tabindex", "0");

    await tabTo(page, region);
    await expect(region).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test("DataTable: cells that are controls bring their own stop, so the card takes none", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await openDemo(page, "data-table/overview");
    const region = page.locator('[data-slot="table-container"]').first();
    await expect(region).toHaveAttribute("role", "region");
    expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await expect(region).not.toHaveAttribute("tabindex", /.*/);

    // From the toolbar's last control, Tab lands on the select-all checkbox inside the card.
    await page.getByRole("button", { name: "Columns" }).focus();
    await page.keyboard.press("Tab");
    expect(await region.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  });
});
