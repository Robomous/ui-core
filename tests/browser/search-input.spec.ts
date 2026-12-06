/**
 * SearchInput's document-level behaviour in a real browser: ⌘K with several
 * fields mounted, and Escape inside a Dialog. jsdom cannot run Radix's capture
 * phase Escape listener or tell a hidden field from a visible one.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

const SHORTCUT = process.platform === "darwin" ? "Meta+k" : "Control+k";

test("the newest visible field owns the shortcut, and gives it back when it goes", async ({
  page,
}) => {
  await openDemo(page, "search-input/in-dialog");
  const robots = page.getByRole("searchbox", { name: "Search robots" });

  await page.keyboard.press(SHORTCUT);
  await expect(robots).toBeFocused();

  await page.getByRole("button", { name: "Choose a site" }).click();
  const dialog = page.getByRole("dialog", { name: "Choose a site" });
  const sites = dialog.getByRole("searchbox", { name: "Search sites" });
  await expect(dialog).toBeVisible();

  // The dialog's field is the newest: it takes the key even from the page field.
  await page.keyboard.press("Tab");
  await page.keyboard.press(SHORTCUT);
  await expect(sites).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  // Closed, the dialog's field is unmounted and the page's field owns the key again.
  await page.keyboard.press(SHORTCUT);
  await expect(robots).toBeFocused();
});

test("the shortcut skips a field that is not visible, and leaves the browser's key alone", async ({
  page,
}) => {
  await openDemo(page, "search-input/in-dialog");
  const robots = page.getByRole("searchbox", { name: "Search robots" });
  const press = () =>
    page.evaluate(() => {
      const event = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true });
      document.dispatchEvent(event);
      return event.defaultPrevented;
    });

  expect(await press()).toBe(true);
  await expect(robots).toBeFocused();

  await robots.evaluate((input) => {
    (input.closest('[data-slot="search-input"]') as HTMLElement).style.display = "none";
    input.blur();
  });
  await expect(robots).toBeHidden();
  expect(await press()).toBe(false);
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
});

test("Escape on an empty field closes the dialog", async ({ page }) => {
  await openDemo(page, "search-input/in-dialog");
  await page.getByRole("button", { name: "Choose a site" }).click();
  const dialog = page.getByRole("dialog", { name: "Choose a site" });
  const sites = dialog.getByRole("searchbox", { name: "Search sites" });
  await sites.focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("Escape on a field with text clears it and keeps the dialog open, then a second Escape closes it", async ({
  page,
}) => {
  await openDemo(page, "search-input/in-dialog");
  await page.getByRole("button", { name: "Choose a site" }).click();
  const dialog = page.getByRole("dialog", { name: "Choose a site" });
  const sites = dialog.getByRole("searchbox", { name: "Search sites" });
  await sites.fill("laredo");
  await sites.press("Escape");
  await expect(sites).toHaveValue("");
  await expect(sites).toBeFocused();
  // "open", not just visible: a dismissed dialog stays visible while it fades out.
  await expect(dialog).toHaveAttribute("data-state", "open");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
