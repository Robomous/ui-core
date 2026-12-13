/**
 * The bottom sheet (Drawer, `variant="sheet"`) in a real browser: vaul places it at each snap
 * point, `inert` keeps Tab out of what a size does not show, and focus goes back to the button
 * that opened it, which is not a `DrawerTrigger`, on every way it closes, the drag included.
 * jsdom implements neither the transforms, `inert` nor pointer capture this rests on.
 */
import { expect, test, type Page } from "@playwright/test";

import { focusIsWithin, openDemo, settled } from "./fixture";

test.use({ viewport: { width: 390, height: 844 } });

async function openSheet(page: Page) {
  await openDemo(page, "drawer/bottom-sheet");
  const opener = page.getByRole("button", { name: "Show amr-07" });
  await opener.focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog", { name: "amr-07" });
  await expect(sheet).toBeVisible();
  await expect.poll(() => focusIsWithin(page, '[role="dialog"]')).toBe(true);
  await settled(page);
  return { opener, sheet };
}

/** How much of the sheet is above the bottom of the window. */
async function shownHeight(page: Page, sheet: ReturnType<Page["getByRole"]>) {
  const box = (await sheet.boundingBox())!;
  return page.viewportSize()!.height - box.y;
}

test("rises to Peek, and the size control moves it to Half and Full from the keyboard", async ({
  page,
}) => {
  const { sheet } = await openSheet(page);
  const peek = await shownHeight(page, sheet);
  // "220px" counts the 4rem gap the sheet leaves above itself: 156px of sheet is up.
  expect(peek).toBeGreaterThan(140);
  expect(peek).toBeLessThan(170);

  const half = page.getByRole("radio", { name: "Half" });
  await half.focus();
  await page.keyboard.press("Space");
  await expect(half).toHaveAttribute("aria-checked", "true");
  await settled(page);
  await expect.poll(() => shownHeight(page, sheet)).toBeGreaterThan(peek + 200);

  const full = page.getByRole("radio", { name: "Full" });
  await full.focus();
  await page.keyboard.press("Enter");
  await expect(full).toHaveAttribute("aria-checked", "true");
  await settled(page);
  // Full stops 4rem short of the top of the window.
  await expect.poll(async () => (await sheet.boundingBox())!.y).toBeCloseTo(64, -1);
});

test("Tab never lands in a section the current size does not show", async ({ page }) => {
  const { sheet } = await openSheet(page);
  const hidden = sheet.getByRole("region", { name: "Mission" });

  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    expect(
      await hidden.evaluate((el) => el.contains(document.activeElement)),
      `after ${i + 1} Tab presses`,
    ).toBe(false);
  }

  const half = page.getByRole("radio", { name: "Half" });
  await half.focus();
  await page.keyboard.press("Space");
  await expect(half).toHaveAttribute("aria-checked", "true");
  await expect(sheet.getByRole("button", { name: "Pause" })).toBeEnabled();
  await sheet.getByRole("button", { name: "Pause" }).focus();
  await expect(sheet.getByRole("button", { name: "Pause" })).toBeFocused();
});

test("Escape closes it and hands focus back to the button that opened it", async ({ page }) => {
  const { opener, sheet } = await openSheet(page);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
});

test("a pull down from Peek closes it and hands focus back too", async ({ page }) => {
  const { opener, sheet } = await openSheet(page);
  const grip = sheet.locator('[data-slot="drawer-handle"]');
  const box = (await grip.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 140, { steps: 10 });
  await page.mouse.up();

  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
});

test("reopens at Peek after it closed at Full", async ({ page }) => {
  const { opener, sheet } = await openSheet(page);
  await page.getByRole("radio", { name: "Full" }).click();
  await expect(page.getByRole("radio", { name: "Full" })).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(sheet).toBeVisible();
  await expect(page.getByRole("radio", { name: "Peek" })).toHaveAttribute("aria-checked", "true");
});
