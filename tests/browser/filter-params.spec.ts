/**
 * FilterParamsBar in a real browser: the row staying on one line and collapsing into "+n" by
 * measured width, the Filter menu over the page with focus moving into it and back out, the
 * keyboard-only path through the toolbar, the "+n" list as a popover and as a drawer on a phone,
 * the readonly note opening on focus, and the URL the `useFilterParams` demo writes. The roles,
 * names and announcements are held by tests/components/filter-params.test.tsx; this holds what
 * needs layout and a real focus model.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const toolbar = (page: Page) => page.getByRole("toolbar", { name: "Filters" });

/** The vertical centre of every visible part of the row: one line means one centre. */
async function rowCentres(page: Page) {
  return toolbar(page).evaluate((row) =>
    [...row.children]
      .filter((child) => child.getAttribute("data-slot") !== "filter-params-ruler")
      .map((child) => child.getBoundingClientRect())
      .filter((box) => box.width > 1 && box.height > 1)
      .map((box) => Math.round(box.top + box.height / 2)),
  );
}

test.describe("FilterParamsBar", () => {
  test("opens Filter with focus in the search, finds a value by typing and keeps a multiple filter open", async ({
    page,
  }) => {
    await openDemo(page, "filter-params/overview");
    const filter = page.getByRole("button", { name: "Filter", exact: true });
    await filter.click();

    const search = page.getByRole("combobox", { name: "Filter by" });
    await expect(search).toBeFocused();
    await page.keyboard.type("fail");
    await expect(page.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("Enter");

    await expect(page.getByRole("dialog", { name: "Filter" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Status Running +2: Running, Paused, Failed" }),
    ).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Status filter set to" })).toHaveText(
      "Status filter set to Running, Paused, Failed.",
    );

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(filter).toBeFocused();
  });

  test("steps from the filters to a filter's values and back", async ({ page }) => {
    await openDemo(page, "filter-params/overview");
    await page.getByRole("button", { name: "Filter", exact: true }).click();
    await page.getByRole("option", { name: /^Zone / }).click();
    const search = page.getByRole("combobox", { name: "Search Zone options" });
    await expect(search).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("option", { name: "B · Picking" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await page.keyboard.press("Backspace");
    await expect(page.getByRole("combobox", { name: "Filter by" })).toBeFocused();
    await expect(page.getByRole("option", { name: "Zone B: B · Picking" })).toBeVisible();
  });

  test("a keyboard alone moves through the toolbar and removes a token, focus going to its neighbour", async ({
    page,
  }) => {
    await openDemo(page, "filter-params/overview");
    const filter = page.getByRole("button", { name: "Filter", exact: true });
    await filter.focus();
    await page.keyboard.press("ArrowRight");
    const status = page.getByRole("button", { name: "Status Running, Paused" });
    await expect(status).toBeFocused();
    await page.keyboard.press("Delete");
    await expect(status).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Environment prod" })).toBeFocused();
    await expect(
      page.getByRole("status").filter({ hasText: "Status filter removed." }),
    ).toHaveCount(1);
    await expect(page.getByText("7 of 10 robots")).toBeVisible();

    // A token's own editor: Enter opens it, a single pick closes it and focus comes back.
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "Edit Environment filter" })).toBeVisible();
    await page.getByRole("option", { name: "staging" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("button", { name: "Environment staging" })).toBeFocused();
  });

  test("keeps the row on one line, and collapses what does not fit into +n", async ({ page }) => {
    await openDemo(page, "filter-params/overflow");
    const row = toolbar(page);
    const more = row.getByRole("button", { name: /more filters?$/ });
    await expect(more).toBeVisible();
    expect(new Set(await rowCentres(page)).size).toBe(1);
    expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

    // "+4", or "5 more filters" when nothing fits beside it: the name always leads with the count.
    const hiddenBefore = Number(/^\d+/.exec((await more.getAttribute("aria-label")) ?? "")?.[0]);
    expect(hiddenBefore).toBeGreaterThan(0);
    await more.click();
    const list = page.getByRole("listbox", { name: "Hidden filters" });
    await expect(list).toBeVisible();
    await expect(list.getByRole("option")).toHaveCount(hiddenBefore);
    await expect(list.getByRole("option").first()).toBeFocused();

    // Enter edits in place; Backspace in the empty search goes back to the list.
    await page.keyboard.press("Enter");
    await expect(page.getByRole("combobox", { name: /^Search .* options$/ })).toBeFocused();
    await page.keyboard.press("Backspace");
    await expect(list.getByRole("option").first()).toBeFocused();

    // Delete removes one and focus stays in the list while it lasts.
    await page.keyboard.press("Delete");
    if (hiddenBefore > 1) {
      await expect(list.getByRole("option")).toHaveCount(hiddenBefore - 1);
      await expect(list.getByRole("option").first()).toBeFocused();
    }
    await page.keyboard.press("Escape");
    await settled(page);
    expect(new Set(await rowCentres(page)).size).toBe(1);
  });

  test("the +n list is a bottom drawer on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await openDemo(page, "filter-params/overflow");
    await toolbar(page)
      .getByRole("button", { name: /more filters?$/ })
      .click();
    const drawer = page.locator('[data-slot="drawer-content"]');
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText("Tap one to edit it.")).toBeVisible();
    await expect(drawer.getByRole("listbox", { name: "Hidden filters" })).toBeVisible();
    const option = drawer.getByRole("option").first();
    expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });

  test("a readonly token's note opens on keyboard focus and closes on Escape", async ({ page }) => {
    await openDemo(page, "filter-params/readonly");
    const info = page.getByRole("button", { name: "Why Workspace is fixed" });
    await info.focus();
    const card = page.locator('[data-slot="hover-card-content"]');
    await expect(card).toBeVisible();
    await expect(card).toContainText("Switch workspaces from the sidebar");
    await expect(info).toHaveAccessibleDescription(/Switch workspaces from the sidebar/);
    await page.keyboard.press("Escape");
    await expect(card).toBeHidden();
    await expect(info).toBeFocused();
  });

  test("useFilterParams writes the address in place, a multiple filter as one list", async ({
    page,
  }) => {
    await page.goto("/test/filter-params/url/?page=2#robots");
    await expect(page.locator("body")).toHaveAttribute("data-demo-ready", "filter-params/url");
    await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
    const entries = await page.evaluate(() => window.history.length);

    await page.getByRole("button", { name: "Filter", exact: true }).click();
    await page.getByRole("option", { name: /^Status / }).click();
    await page.getByRole("option", { name: "Archived" }).click();
    await expect(page.getByText("1 of 5 items")).toBeVisible();
    await expect(page).toHaveURL(/\/test\/filter-params\/url\/\?page=2&status=archived#robots$/);
    await page.getByRole("option", { name: "Paused" }).click();
    await expect(page.getByText("3 of 5 items")).toBeVisible();
    await expect(page).toHaveURL(
      /\/test\/filter-params\/url\/\?page=2&status=paused,archived#robots$/,
    );
    expect(await page.evaluate(() => window.history.length)).toBe(entries);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Remove Status filter" }).click();
    await expect(page).toHaveURL(/\/test\/filter-params\/url\/\?page=2#robots$/);
    await expect(page.getByText("5 of 5 items")).toBeVisible();
  });
});
