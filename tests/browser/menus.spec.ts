/**
 * Menus, listboxes and popovers in a real browser: opened by keyboard and by
 * pointer, navigated with the arrows, dismissed by Escape and by a click
 * outside, with focus back on the trigger, and positioned inside the viewport.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { focusIsWithin, openDemo } from "./fixture";

async function expectInViewport(page: Page, surface: Locator) {
  const box = await surface.boundingBox();
  const viewport = page.viewportSize()!;
  expect(box, "the surface is rendered").not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
}

test("DropdownMenu: keyboard opens it, arrows move, Escape returns focus", async ({ page }) => {
  await openDemo(page, "dropdown-menu/basic");
  const trigger = page.getByRole("button", { name: "María López" });
  await trigger.focus();
  await page.keyboard.press("Enter");

  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await expectInViewport(page, menu);
  await expect(page.getByRole("menuitem", { name: /Profile/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: /Billing/ })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("DropdownMenu: a click outside closes it, and the trigger opens it again at once", async ({
  page,
}) => {
  await openDemo(page, "dropdown-menu/basic");
  const trigger = page.getByRole("button", { name: "María López" });
  await trigger.click();
  await expect(page.getByRole("menu")).toBeVisible();
  // Radix moves focus into the menu once its dismissable layer is listening;
  // a click outside before then would land on nothing.
  await expect.poll(() => focusIsWithin(page, '[role="menu"]')).toBe(true);
  await page.mouse.click(5, 5);
  await expect(page.getByRole("menu")).toBeHidden();
  // No exit animation (DESIGN, Motion): the next press lands.
  await trigger.click();
  await expect(page.getByRole("menu")).toBeVisible();
});

test("DropdownMenu and Select keep Tab inside while open", async ({ page }) => {
  // The page behind them is aria-hidden while they are open; this is what
  // makes that safe (and the matching exception in a11y.spec.ts true).
  for (const [demo, open, surface] of [
    [
      "dropdown-menu/basic",
      () => page.getByRole("button", { name: "María López" }).click(),
      "menu",
    ],
    [
      "select/overview",
      () => page.getByRole("combobox", { name: "Base model" }).click(),
      "listbox",
    ],
  ] as const) {
    await openDemo(page, demo);
    await open();
    await expect(page.getByRole(surface)).toBeVisible();
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press("Tab");
      expect(await focusIsWithin(page, `[role="${surface}"]`), `${demo}, Tab ${i + 1}`).toBe(true);
    }
  }
});

test("ContextMenu opens on right-click, inside the viewport, and closes on Escape", async ({
  page,
}) => {
  await openDemo(page, "context-menu/basic");
  await page.getByText("frame-000184.jpg").click({ button: "right" });
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await expectInViewport(page, menu);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("Select: keyboard picks an option and focus returns to the trigger", async ({ page }) => {
  await openDemo(page, "select/overview");
  const trigger = page.getByRole("combobox", { name: "Base model" });
  await expect(trigger).toHaveText(/detector-v3\.2/);
  await trigger.focus();
  await page.keyboard.press("Enter");

  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  await expectInViewport(page, listbox);
  // Radix focuses the selected option once the list is positioned; a key sent
  // before that is lost, so wait for it rather than for time.
  await expect(page.getByRole("option", { name: /detector-v3\.2/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: /detector-v3\.1/ })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(listbox).toBeHidden();
  await expect(trigger).toHaveText(/detector-v3\.1/);
  await expect(trigger).toBeFocused();
});

test("Combobox: typing filters the list, arrows and Enter choose", async ({ page }) => {
  await openDemo(page, "combobox/single-select");
  const input = page.getByRole("combobox", { name: "Base model" });
  await input.click();
  await input.pressSequentially("seg");
  const options = page.getByRole("option");
  await expect(options.first()).toBeVisible();
  for (const name of await options.allTextContents()) expect(name.toLowerCase()).toContain("seg");

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(input).toHaveValue(/seg/i);
  await expect(input).toBeFocused();
});

test("Popover moves focus in, and Escape returns it to the trigger", async ({ page }) => {
  await openDemo(page, "popover/rename");
  const trigger = page.getByRole("button", { name: "Rename" });
  await trigger.click();
  const field = page.getByRole("textbox", { name: "Robot name" });
  await expect(field).toBeVisible();
  await expect(field).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(field).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("Tooltip appears on keyboard focus and Escape dismisses it", async ({ page }) => {
  await openDemo(page, "tooltip/overview");
  const button = page.getByRole("button", { name: "Previous frame" });
  await button.focus();
  const tooltip = page.getByRole("tooltip", { name: "Previous frame" });
  await expect(tooltip).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tooltip).toBeHidden();
  await expect(button).toBeFocused();
});

test("HoverCard appears while the pointer rests on its trigger", async ({ page }) => {
  await openDemo(page, "hover-card/overview");
  await page.getByRole("button", { name: "Aisha Bello" }).hover();
  const card = page.locator('[data-slot="hover-card-content"]');
  await expect(card).toBeVisible();
  await expectInViewport(page, card);
  await page.mouse.move(1, 1);
  await expect(card).toBeHidden();
});
