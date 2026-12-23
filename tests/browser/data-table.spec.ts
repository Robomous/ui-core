/**
 * DataTable in a real browser, from the keyboard: the filter, the Columns menu, a sortable header's
 * menu, the row checkboxes and the pager, each reached with Tab and worked with Enter, Space, the
 * arrows and Escape, with focus back on the button a menu came from. It is a table, not a grid
 * (APG): Tab moves between its controls, the arrows stay inside the menus.
 */
import { expect, test, type Page } from "@playwright/test";

import { focusIsWithin, openDemo } from "./fixture";

const rows = (page: Page) =>
  page.getByRole("table", { name: "Training runs" }).getByRole("rowgroup").nth(1).getByRole("row");

test("DataTable: the filter narrows the rows as you type, and the count follows", async ({
  page,
}) => {
  await openDemo(page, "data-table/overview");
  await expect(rows(page)).toHaveCount(10);
  const filter = page.getByRole("searchbox", { name: "Filter runs" });
  await filter.focus();
  await page.keyboard.type("segmenter");
  await expect(rows(page)).toHaveCount(8);
  // One page left: the footer is a count, in its polite live region.
  await expect(page.locator("[data-slot=data-table-pagination] [aria-live=polite]")).toHaveText(
    /8\s*runs/,
  );
  await page.keyboard.press("Escape");
  await expect(filter).toHaveValue("");
  await expect(rows(page)).toHaveCount(10);
});

test("DataTable: Tab reaches the Columns menu; Space toggles a column, Escape returns focus", async ({
  page,
}) => {
  await openDemo(page, "data-table/overview");
  await page.getByRole("searchbox", { name: "Filter runs" }).focus();
  await page.keyboard.press("Tab");
  const columns = page.getByRole("button", { name: "Columns" });
  await expect(columns).toBeFocused();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const model = page.getByRole("menuitemcheckbox", { name: "Model" });
  await expect(model).toBeFocused();
  await page.keyboard.press(" ");
  await expect(model).toHaveAttribute("aria-checked", "false");
  // The menu stays open, so a second column goes in the same visit.
  await expect(menu).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitemcheckbox", { name: "Status" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(columns).toBeFocused();
  await expect(page.getByRole("columnheader", { name: "Model" })).toHaveCount(0);
});

test("DataTable: a header sorts from the keyboard, and aria-sort moves to its th", async ({
  page,
}) => {
  await openDemo(page, "data-table/overview");
  // Tab order: Columns, the select-all checkbox, then each sortable header's button.
  await page.getByRole("button", { name: "Columns" }).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
  const header = page.getByRole("button", { name: "Owner" });
  await expect(header).toBeFocused();
  // Reached from the keyboard, it draws the focus ring.
  expect(await header.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitemradio", { name: "Ascending" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(header).toBeFocused();
  const th = page.getByRole("columnheader", { name: "Owner" });
  await expect(th).toHaveAttribute("aria-sort", "ascending");
  await expect(rows(page).first()).toContainText("Alex Morgan");

  await page.keyboard.press("Enter");
  const ascending = page.getByRole("menuitemradio", { name: "Ascending" });
  await expect(ascending).toHaveAttribute("aria-checked", "true");
  await expect(ascending).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitemradio", { name: "Descending" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(th).toHaveAttribute("aria-sort", "descending");
  await expect(rows(page).first()).toContainText("Sam Rivera");
});

test("DataTable: Space selects a row and the page; the header goes mixed between", async ({
  page,
}) => {
  await openDemo(page, "data-table/overview");
  const all = page.getByRole("checkbox", { name: "Select all rows on this page" });
  const first = page.getByRole("checkbox", { name: "Select run-1042" });
  await first.focus();
  await page.keyboard.press(" ");
  await expect(first).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("row").filter({ has: first })).toHaveAttribute(
    "data-state",
    "selected",
  );
  await expect(all).toHaveAttribute("aria-checked", "mixed");
  await expect(page.getByText("1 of 32 selected")).toBeVisible();
  await all.focus();
  await page.keyboard.press(" ");
  await expect(all).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("10 of 32 selected")).toBeVisible();
});

test("DataTable: the pager pages from the keyboard and announces the range", async ({ page }) => {
  await openDemo(page, "data-table/overview");
  const next = page.getByRole("button", { name: "Next page" });
  await next.focus();
  await page.keyboard.press("Enter");
  const range = page.locator("[data-slot=data-table-pagination] [aria-live=polite]");
  await expect(range).toHaveText(/11–20\s*of\s*32/);
  await expect(rows(page).first()).toContainText("run-1032");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Last page" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(range).toHaveText(/31–32\s*of\s*32/);
  await expect(rows(page)).toHaveCount(2);
});

/** How far the page scrolls sideways: 0 when nothing on it is wider than the viewport. */
const pageOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Where an element's inline edges are, in viewport pixels. */
const edges = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const box = element.getBoundingClientRect();
      return { left: Math.round(box.left), right: Math.round(box.right) };
    });

for (const width of [320, 390, 768]) {
  test.describe(`DataTable at ${width}px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
    });

    test("the docs page and the demo do not scroll sideways", async ({ page }) => {
      await page.goto("/components/data-table/");
      await expect(page.locator("[data-slot=data-table]").first()).toBeVisible();
      expect(await pageOverflow(page), "the docs page scrolls sideways").toBeLessThanOrEqual(0);
      await openDemo(page, "data-table/overview");
      expect(await pageOverflow(page), "the demo page scrolls sideways").toBeLessThanOrEqual(0);
    });

    test("the pager stays in view and pages, however far the table is scrolled", async ({
      page,
    }) => {
      await openDemo(page, "data-table/overview");
      const container = page.locator("[data-slot=table-container]");
      if (width < 768) {
        // The table is wider than its card here; scroll it to its far end first.
        expect(
          await container.evaluate((element) => element.scrollWidth > element.clientWidth),
        ).toBe(true);
        await container.evaluate((element) => element.scrollTo({ left: element.scrollWidth }));
      }
      const pager = page.locator("[data-slot=data-table-pagination]");
      // The pager sits outside the scroller, so its controls are on screen.
      const next = pager.getByRole("button", { name: "Next page" });
      const previous = pager.getByRole("button", { name: "Previous page" });
      await expect(next).toBeInViewport({ ratio: 1 });
      await expect(previous).toBeInViewport({ ratio: 1 });
      await expect(pager.getByText("Page 1 of 4")).toBeAttached();
      await next.click();
      await expect(pager.getByText("Page 2 of 4")).toBeAttached();
      await expect(pager.locator("[aria-live=polite]")).toHaveText(/11–20\s*of\s*32/);
      await expect(rows(page).first()).toContainText("run-1032");
      await previous.click();
      await expect(pager.getByText("Page 1 of 4")).toBeAttached();
      // The selection count is on the footer's left, beside the pager.
      await expect(pager.getByText("0 of 32 selected")).toBeVisible();
      // What the pager shows follows the table's width.
      const select = pager.getByRole("combobox", { name: "Rows per page" });
      const first = pager.getByRole("button", { name: "First page" });
      if (width >= 768) {
        await expect(select).toBeVisible();
        await expect(first).toBeVisible();
      } else {
        await expect(select).toBeHidden();
        await expect(first).toBeHidden();
      }
    });

    test("the filter and the Columns button share the toolbar's line", async ({ page }) => {
      await openDemo(page, "data-table/overview");
      const filter = await page
        .getByRole("searchbox", { name: "Filter runs" })
        .evaluate(
          (element) =>
            element.closest("[data-slot=data-table-filter]")!.getBoundingClientRect().top,
        );
      const columns = page.getByRole("button", { name: "Columns" });
      await expect(columns).toBeInViewport({ ratio: 1 });
      const top = await columns.evaluate((element) => element.getBoundingClientRect().top);
      expect(Math.abs(top - filter)).toBeLessThanOrEqual(1);
    });

    // At 768 the table fits its card, and nothing scrolls under the pinned columns.
    if (width < 768) {
      test("the checkbox and the first column stay in place while the table scrolls sideways", async ({
        page,
      }) => {
        await openDemo(page, "data-table/overview");
        const container = page.locator("[data-slot=table-container]");
        expect(
          await container.evaluate((element) => element.scrollWidth > element.clientWidth),
        ).toBe(true);
        const check = "tbody tr:first-child td:nth-child(1)";
        const run = "tbody tr:first-child td:nth-child(2)";
        const model = "tbody tr:first-child td:nth-child(3)";
        const before = { check: await edges(page, check), run: await edges(page, run) };
        const modelBefore = await edges(page, model);
        await container.evaluate((element) => element.scrollTo({ left: 120 }));
        await expect(container).toHaveAttribute("data-scrolled", "");
        expect(await edges(page, check)).toEqual(before.check);
        expect(await edges(page, run)).toEqual(before.run);
        // The first column sits right after the checkbox, and the rest moved under them.
        expect(before.run.left).toBe(before.check.right);
        expect((await edges(page, model)).left).toBeLessThan(modelBefore.left);
        await container.evaluate((element) => element.scrollTo({ left: 0 }));
        await expect(container).not.toHaveAttribute("data-scrolled");
      });
    }
  });
}

test("DataTable: in a right-to-left page the pinned columns hold the right edge", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await openDemo(page, "data-table/overview");
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const container = page.locator("[data-slot=table-container]");
  const check = "tbody tr:first-child td:nth-child(1)";
  const run = "tbody tr:first-child td:nth-child(2)";
  const before = { check: await edges(page, check), run: await edges(page, run) };
  // The checkbox column is at the start, the right, and the first column just left of it.
  expect(before.run.right).toBe(before.check.left);
  await container.evaluate((element) => element.scrollTo({ left: -120 }));
  await expect(container).toHaveAttribute("data-scrolled", "");
  expect(await edges(page, check)).toEqual(before.check);
  expect(await edges(page, run)).toEqual(before.run);
});

test("DataTable: a menu keeps Tab inside while open", async ({ page }) => {
  // The table behind an open menu is aria-hidden; this is what makes that safe (and the matching
  // exception in a11y.spec.ts true).
  for (const [demo, trigger] of [
    ["data-table/overview", "Columns"],
    ["data-table/sorting", "mAP@50"],
  ] as const) {
    await openDemo(page, demo);
    await page.getByRole("button", { name: trigger }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press("Tab");
      expect(await focusIsWithin(page, '[role="menu"]'), `${demo}, Tab ${i + 1}`).toBe(true);
    }
  }
});

/** The inline edges of the element that has focus. */
const focusedEdges = (page: Page) =>
  page.evaluate(() => {
    const box = document.activeElement!.getBoundingClientRect();
    return { left: Math.round(box.left), right: Math.round(box.right) };
  });

for (const dir of ["ltr", "rtl"] as const) {
  test(`DataTable (${dir}): a header reached with Shift+Tab is not hidden under the pinned columns`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await openDemo(page, "data-table/overview");
    if (dir === "rtl")
      await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
    await page.getByRole("button", { name: "mAP@50" }).focus();
    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("button", { name: "Owner" })).toBeFocused();
    // The pinned columns' inner edge: the end of the first data column's header.
    // Clear of them once the focus has been scrolled into view (the frame after the focus).
    await expect
      .poll(async () => {
        const pinned = await edges(page, "thead th:nth-child(2)");
        const focused = await focusedEdges(page);
        return dir === "ltr" ? focused.left >= pinned.right : focused.right <= pinned.left;
      })
      .toBe(true);
  });
}

test("DataTable: a first column too wide to pin at 320px scrolls with the rest, so every column is reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await openDemo(page, "data-table/overview");
  // A 60-character name in the first data column, on every row.
  await page.evaluate(() => {
    for (const cell of document.querySelectorAll("tbody tr td:nth-child(2) span")) {
      cell.textContent = "run-1042-a-very-long-identifier-that-goes-on-and-on-and-on-x";
    }
  });
  const container = page.locator("[data-slot=table-container]");
  await expect(container).toHaveAttribute("data-unpinned", "");
  await container.evaluate((element) => element.scrollTo({ left: element.scrollWidth }));
  // The last column is on screen inside the scroller, clear of the checkbox column.
  const last = await edges(page, "tbody tr:first-child td:last-child");
  const check = await edges(page, "tbody tr:first-child td:first-child");
  const port = await edges(page, "[data-slot=table-container]");
  expect(last.left).toBeGreaterThanOrEqual(check.right);
  expect(last.right).toBeLessThanOrEqual(port.right);
});

test("DataTable: in a right-to-left page the pager's arrows point the reading way and its ends are round", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  // Right to left from the first paint, as a page that is: Chromium keeps a logical corner it
  // resolved under a container query when `dir` changes afterwards.
  await page.addInitScript(() =>
    document.addEventListener("DOMContentLoaded", () =>
      document.documentElement.setAttribute("dir", "rtl"),
    ),
  );
  await openDemo(page, "data-table/overview");
  const pager = page.locator("[data-slot=data-table-pagination]");
  const next = pager.getByRole("button", { name: "Next page" });
  const previous = pager.getByRole("button", { name: "Previous page" });
  // The arrows are mirrored, so Next points left, the way the page reads.
  expect(await next.locator("svg").evaluate((svg) => getComputedStyle(svg).transform)).not.toBe(
    "none",
  );
  // The two visible buttons are the group's ends: Previous, at the start (the right), rounds its
  // right corners; Next, at the end, its left ones; each draws its outer border.
  const corners = (locator: typeof next) =>
    locator.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        left: parseFloat(style.borderTopLeftRadius),
        right: parseFloat(style.borderTopRightRadius),
        borderLeft: parseFloat(style.borderLeftWidth),
        borderRight: parseFloat(style.borderRightWidth),
      };
    });
  const p = await corners(previous);
  const n = await corners(next);
  expect(p.right).toBeGreaterThan(0);
  expect(p.borderRight).toBeGreaterThan(0);
  expect(n.left).toBeGreaterThan(0);
  expect(n.borderLeft).toBeGreaterThan(0);
  expect((await previous.boundingBox())!.x).toBeGreaterThan((await next.boundingBox())!.x);
});
