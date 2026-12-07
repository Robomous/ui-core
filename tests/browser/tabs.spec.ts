/**
 * Tabs in a real browser: a vertical list is announced as vertical and answers to ArrowUp and
 * ArrowDown, not ArrowLeft and ArrowRight.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test("a vertical list is announced as vertical and moves with Up and Down", async ({ page }) => {
  await openDemo(page, "tabs/vertical");
  const list = page.getByRole("tablist", { name: "Sections" });
  const telemetry = page.getByRole("tab", { name: "Account" });
  const missions = page.getByRole("tab", { name: "Security" });
  const maintenance = page.getByRole("tab", { name: "Billing" });

  await expect(list).toHaveAttribute("aria-orientation", "vertical");

  await telemetry.focus();
  await page.keyboard.press("ArrowRight");
  await expect(telemetry).toBeFocused();

  await page.keyboard.press("ArrowDown");
  await expect(missions).toBeFocused();
  await expect(missions).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("ArrowDown");
  await expect(maintenance).toBeFocused();

  await page.keyboard.press("ArrowLeft");
  await expect(maintenance).toBeFocused();

  await page.keyboard.press("ArrowUp");
  await expect(missions).toBeFocused();
});
