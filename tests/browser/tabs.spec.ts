/**
 * Tabs in a real browser: a vertical list is announced as vertical and answers to ArrowUp and
 * ArrowDown, not ArrowLeft and ArrowRight.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test("a vertical list is announced as vertical and moves with Up and Down", async ({ page }) => {
  await openDemo(page, "tabs/vertical");
  const list = page.getByRole("tablist", { name: "Robot sections" });
  const telemetry = page.getByRole("tab", { name: "Telemetry" });
  const missions = page.getByRole("tab", { name: "Missions" });
  const maintenance = page.getByRole("tab", { name: "Maintenance" });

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
