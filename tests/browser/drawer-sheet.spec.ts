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

/**
 * Pulls the sheet down by its grip, 140px of the 156px Peek shows, in ten moves `stepMs` of page
 * time apart. vaul tells a flick from a slow pull by the speed it measures with the page's clock
 * between press and release: above 0.4px/ms a pull from Peek closes the sheet, below it the sheet
 * settles on the nearest size. Ten real mouse moves take 170ms on an idle machine and over 350ms
 * on a loaded one, so the same gesture was a flick in one run and a slow pull in the next (#291).
 * The clock is held through the gesture and moved by the test, so its speed is the test's.
 */
async function pull(page: Page, sheet: ReturnType<Page["getByRole"]>, stepMs: number) {
  const grip = sheet.locator('[data-slot="drawer-handle"]');
  const box = (await grip.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1_000)));
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let step = 1; step <= 10; step++) {
    await page.clock.runFor(stepMs);
    await page.mouse.move(x, y + 14 * step);
  }
  await page.mouse.up();
  await page.clock.resume();
}

test("a flick down from Peek closes it and hands focus back too", async ({ page }) => {
  await page.clock.install();
  const { opener, sheet } = await openSheet(page);
  // 140px in 100ms: 1.4px/ms.
  await pull(page, sheet, 10);

  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
});

test("a slow pull from Peek settles back at Peek, open", async ({ page }) => {
  await page.clock.install();
  const { sheet } = await openSheet(page);
  const peek = await shownHeight(page, sheet);
  // 140px in 1000ms: 0.14px/ms.
  await pull(page, sheet, 100);

  await settled(page);
  await expect(sheet).toBeVisible();
  await expect(page.getByRole("radio", { name: "Peek" })).toHaveAttribute("aria-checked", "true");
  await expect.poll(() => shownHeight(page, sheet)).toBeCloseTo(peek, 0);
  await expect.poll(() => focusIsWithin(page, '[role="dialog"]')).toBe(true);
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
