/**
 * FilterParamsBar in a real browser: the popover opening over the page, focus
 * moving into the search and back out, the keyboard-only path from Add filter
 * to a pill and back, the readonly note opening on focus, and the URL the
 * `useFilterParams` demo writes. The roles, names and announcements are held by
 * tests/components/filter-params.test.tsx; this holds what needs layout and a
 * real focus model.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test.describe("FilterParamsBar", () => {
  test("opens with focus in the search, filters as you type and applies with the keyboard", async ({
    page,
  }) => {
    await openDemo(page, "filter-params/overview");
    const add = page.getByRole("button", { name: "Add filter" });
    await add.click();

    const search = page.getByRole("combobox", { name: "Search Status options" });
    await expect(search).toBeFocused();
    await expect(page.getByRole("listbox", { name: "Status options" })).toBeVisible();

    await page.keyboard.type("arc");
    await expect(page.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");

    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(add).toBeFocused();
    await expect(page.getByRole("button", { name: "Remove Status filter" })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Status filter set to" })).toHaveText(
      "Status filter set to Archived.",
    );
  });

  test("Escape in the search closes the popover and returns focus to Add filter", async ({
    page,
  }) => {
    await openDemo(page, "filter-params/overview");
    const add = page.getByRole("button", { name: "Add filter" });
    await add.click();
    await expect(page.getByRole("combobox", { name: "Search Status options" })).toBeFocused();
    await page.keyboard.type("run");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(add).toBeFocused();
    await expect(page.getByRole("button", { name: "Remove Status filter" })).toHaveCount(0);
  });

  test("a keyboard alone adds a filter, switches filter, and removes one without losing focus", async ({
    page,
  }) => {
    await openDemo(page, "filter-params/overview");
    const add = page.getByRole("button", { name: "Add filter" });
    await add.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("combobox", { name: "Search Status options" })).toBeFocused();

    // Shift+Tab reaches the filter picker; choosing Priority moves focus to its search.
    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("combobox", { name: "Filter by" })).toBeFocused();
    await page.keyboard.press("Enter");
    await page.getByRole("option", { name: "Priority" }).press("Enter");
    const search = page.getByRole("combobox", { name: "Search Priority options" });
    await expect(search).toBeFocused();

    await page.keyboard.type("low");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(add).toBeFocused();
    await expect(page.getByRole("status").filter({ hasText: "Priority filter set to" })).toHaveText(
      "Priority filter set to Low.",
    );

    // The overview starts with Priority set; Tab to its remove button and press it.
    await page.getByRole("button", { name: "Remove Priority filter" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Remove Priority filter" })).toHaveCount(0);
    await expect(add).toBeFocused();
  });

  test("the applied option reports as checked, and picking it again clears the filter", async ({
    page,
  }) => {
    await openDemo(page, "filter-params/overview");
    await page.getByRole("button", { name: "Add filter" }).click();
    await page.getByRole("combobox", { name: "Filter by" }).click();
    await page.getByRole("option", { name: "Priority" }).click();
    await expect(page.getByRole("combobox", { name: "Search Priority options" })).toBeFocused();
    const applied = page.getByRole("option", { name: "Medium" });
    await expect(applied).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("option", { name: "Low" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await page.keyboard.type("medium");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Remove Priority filter" })).toHaveCount(0);
  });

  test("says when nothing matches", async ({ page }) => {
    await openDemo(page, "filter-params/overview");
    await page.getByRole("button", { name: "Add filter" }).click();
    await page.keyboard.type("zzz");
    await expect(page.getByRole("option")).toHaveCount(0);
    await expect(page.getByText("No matches.", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "No matches." })).toHaveCount(1);
  });

  test("a readonly pill's note opens on keyboard focus and closes on Escape", async ({ page }) => {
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

  test("useFilterParams writes the address in place: other parameters, hash and history stay", async ({
    page,
  }) => {
    await page.goto("/test/filter-params/url/?page=2#robots");
    await expect(page.locator("body")).toHaveAttribute("data-demo-ready", "filter-params/url");
    await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
    const entries = await page.evaluate(() => window.history.length);

    await page.getByRole("button", { name: "Add filter" }).click();
    await page.getByRole("option", { name: "Archived" }).click();
    await expect(page.getByText("1 of 5 items")).toBeVisible();
    await expect(page).toHaveURL(/\/test\/filter-params\/url\/\?page=2&status=archived#robots$/);
    expect(await page.evaluate(() => window.history.length)).toBe(entries);

    await page.getByRole("button", { name: "Remove Status filter" }).click();
    await expect(page).toHaveURL(/\/test\/filter-params\/url\/\?page=2#robots$/);
    await expect(page.getByText("5 of 5 items")).toBeVisible();
  });
});
