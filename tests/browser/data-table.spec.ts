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

test("DataTable: a wide table scrolls inside its card on a phone, and the toolbar wraps", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await openDemo(page, "data-table/overview");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "the page scrolls sideways").toBeLessThanOrEqual(0);
  const container = page.locator("[data-slot=table-container]");
  expect(await container.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
    true,
  );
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
