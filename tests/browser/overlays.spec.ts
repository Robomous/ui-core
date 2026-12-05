/**
 * Modal surfaces in a real browser: focus moves into the surface, Tab stays
 * inside it, Escape closes it, and focus returns to the control that opened
 * it. jsdom checks the attributes; only a browser runs the focus trap, the
 * portal and the exit animation that all of this depends on.
 */
import { expect, test, type Page } from "@playwright/test";

import { focusIsWithin, openDemo } from "./fixture";

async function expectModalContract(page: Page, trigger: string, title: string) {
  const opener = page.getByRole("button", { name: trigger, exact: true });
  await opener.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: title });
  await expect(dialog).toBeVisible();
  await expect.poll(() => focusIsWithin(page, '[role="dialog"]')).toBe(true);

  // Tab round the whole surface twice: focus never leaves it.
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(await focusIsWithin(page, '[role="dialog"]'), `after ${i + 1} Tab presses`).toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
}

test("Dialog traps focus, closes on Escape and returns focus to its trigger", async ({ page }) => {
  await openDemo(page, "dialog/default");
  await expectModalContract(page, "New dataset", "New dataset");
});

test("Sheet does the same from each edge", async ({ page }) => {
  await openDemo(page, "sheet/sides");
  for (const side of ["top", "right", "bottom", "left"]) {
    const opener = page.getByRole("button", { name: side, exact: true });
    await opener.click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await expect.poll(() => focusIsWithin(page, '[role="dialog"]')).toBe(true);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(opener).toBeFocused();
  }
});

test("Drawer traps focus, closes on Escape and returns focus to its trigger", async ({ page }) => {
  // Opening a Drawer leaves focus on its trigger, behind the overlay. Remove
  // this marker when #57 is fixed: the test then has to pass.
  test.fail(true, "https://github.com/Robomous/ui-core/issues/57");
  await openDemo(page, "drawer/bottom");
  await expectModalContract(page, "Report", "Report a problem");
});

test("Dialog closes on a click outside it", async ({ page }) => {
  await openDemo(page, "dialog/default");
  await page.getByRole("button", { name: "New dataset" }).click();
  const dialog = page.getByRole("dialog", { name: "New dataset" });
  await expect(dialog).toBeVisible();
  // Click the overlay once it has stopped animating in (Playwright waits for a
  // stable element), at a corner the dialog does not cover.
  await page.locator('[data-slot="dialog-overlay"]').click({ position: { x: 5, y: 5 } });
  await expect(dialog).toBeHidden();
});
