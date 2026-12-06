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

/**
 * Radix starts listening for a press outside a layer one task after it mounts the layer, so a click
 * that lands before then is not an outside click yet. Resolves once that task has run: it waits
 * for the event loop to turn, not for time.
 */
const layerIsListening = (page: Page) =>
  page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve)));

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

test.describe("typeahead", () => {
  test("DropdownMenu: a letter moves focus to the next item that starts with it", async ({
    page,
  }) => {
    await openDemo(page, "dropdown-menu/basic");
    await page.getByRole("button", { name: "María López" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: /Profile/ })).toBeFocused();

    await page.keyboard.press("s");
    await expect(page.getByRole("menuitem", { name: /Settings/ })).toBeFocused();
    // The same letter again moves on to the next match, past the separator.
    await page.keyboard.press("s");
    await expect(page.getByRole("menuitem", { name: /Sign out/ })).toBeFocused();
    // Repeating the letter cycles through its matches and wraps round.
    await page.keyboard.press("s");
    await expect(page.getByRole("menuitem", { name: /Settings/ })).toBeFocused();
    // Typeahead only moves focus: nothing is chosen and the menu stays open.
    await expect(page.getByRole("menu")).toBeVisible();
  });

  test('DropdownMenu: typed letters make a prefix, so "si" skips Settings', async ({ page }) => {
    await openDemo(page, "dropdown-menu/basic");
    await page.getByRole("button", { name: "María López" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: /Profile/ })).toBeFocused();

    await page.keyboard.type("si");
    await expect(page.getByRole("menuitem", { name: /Sign out/ })).toBeFocused();
  });

  test("ContextMenu: a letter moves focus to the matching item", async ({ page }) => {
    await openDemo(page, "context-menu/basic");
    await page.getByText("frame-000184.jpg").click({ button: "right" });
    await expect(page.getByRole("menu")).toBeVisible();
    await expect.poll(() => focusIsWithin(page, '[role="menu"]')).toBe(true);

    await page.keyboard.press("d");
    await expect(page.getByRole("menuitem", { name: /Download/ })).toBeFocused();
    // The same letter again moves on to the next match.
    await page.keyboard.press("d");
    await expect(page.getByRole("menuitem", { name: /Delete/ })).toBeFocused();
    await expect(page.getByRole("menu")).toBeVisible();
  });

  test("Select, closed: a letter on the focused trigger picks the matching option", async ({
    page,
  }) => {
    await openDemo(page, "select/overview");
    const trigger = page.getByRole("combobox", { name: "Dataset" });
    await expect(trigger).toHaveText(/Choose a dataset/);
    await trigger.focus();

    await page.keyboard.press("f");
    await expect(trigger).toHaveText(/forklift-night/);
    // The list never opened, and focus never left the trigger.
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("Select, closed: several letters make a prefix", async ({ page }) => {
    await openDemo(page, "select/overview");
    const trigger = page.getByRole("combobox", { name: "Base model" });
    await trigger.focus();

    // "d" alone would pick the first detector, which is already chosen: the prefix has to carry.
    await page.keyboard.type("seg");
    await expect(trigger).toHaveText(/segmenter-v1\.4/);
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("Select, open: a letter moves focus to the matching option without choosing it", async ({
    page,
  }) => {
    await openDemo(page, "select/overview");
    // While the list is open the page behind it is hidden from the accessibility tree.
    const trigger = page.getByRole("combobox", { name: "Base model", includeHidden: true });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("option", { name: /detector-v3\.2/ })).toBeFocused();

    await page.keyboard.press("s");
    await expect(page.getByRole("option", { name: /segmenter-v1\.4/ })).toBeFocused();
    // Only Enter chooses.
    await expect(trigger).toHaveText(/detector-v3\.2/);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(trigger).toHaveText(/segmenter-v1\.4/);
  });
});

test.describe("outside click", () => {
  // Dialog is covered in overlays.spec.ts, DropdownMenu above, and the HoverCard's pointer leave
  // in the last test of this group.
  test("Popover: a click outside closes it without submitting", async ({ page }) => {
    await openDemo(page, "popover/rename");
    await page.getByRole("button", { name: "Rename" }).click();
    const field = page.getByRole("textbox", { name: "Robot name" });
    await expect(field).toBeFocused();
    await layerIsListening(page);

    await page.mouse.click(5, 5);
    await expect(field).toBeHidden();
    await expect(page.getByText("Renamed to")).toHaveCount(0);
    // And the trigger opens it again at once.
    await page.getByRole("button", { name: "Rename" }).click();
    await expect(field).toBeVisible();
  });

  test("Popover: a click inside it does not close it", async ({ page }) => {
    await openDemo(page, "popover/rename");
    await page.getByRole("button", { name: "Rename" }).click();
    const field = page.getByRole("textbox", { name: "Robot name" });
    await expect(field).toBeFocused();

    await page.getByText("Rename robot").click();
    await expect(field).toBeVisible();
  });

  test("Select: a click outside closes the list without choosing, and focus returns to the trigger", async ({
    page,
  }) => {
    await openDemo(page, "select/overview");
    const trigger = page.getByRole("combobox", { name: "Base model" });
    await trigger.click();
    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();
    // The list takes focus once it is positioned; a click before then lands on nothing.
    await expect.poll(() => focusIsWithin(page, '[role="listbox"]')).toBe(true);
    await layerIsListening(page);

    await page.mouse.click(5, 5);
    await expect(listbox).toBeHidden();
    await expect(trigger).toHaveText(/detector-v3\.2/);
    await expect(trigger).toBeFocused();
  });

  test("HoverCard: it stays while the pointer is on the card and closes when it leaves both", async ({
    page,
  }) => {
    await openDemo(page, "hover-card/overview");
    await page.getByRole("button", { name: "Aisha Bello" }).hover();
    const card = page.locator('[data-slot="hover-card-content"]');
    await expect(card).toBeVisible();

    // Moving onto the card keeps it open: the trigger and the card are one hover region.
    await card.hover();
    await expect(card).toBeVisible();
    await page.mouse.move(1, 1);
    await expect(card).toBeHidden();
  });
});
