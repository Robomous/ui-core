/**
 * The dismissible Alert demo is the copy-paste pattern for `AlertAction`. Dismissing unmounts the
 * button that was pressed, so the demo moves focus to the control that takes its place; without it
 * `document.activeElement` falls to `body` and a keyboard reader starts over from the top (#111).
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test("dismissing an Alert keeps focus on a control, and restoring it does too", async ({
  page,
}) => {
  await openDemo(page, "alert/dismissible");
  // Nothing takes focus on load.
  await expect(page.locator("body")).toBeFocused();

  const dismiss = page.getByRole("button", { name: "Dismiss" });
  await dismiss.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toBeHidden();
  const restore = page.getByRole("button", { name: "Show notice again" });
  await expect(restore).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.getByRole("button", { name: "Dismiss" })).toBeFocused();
});
