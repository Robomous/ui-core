/**
 * The press feedback (#261): a pressed Button scales to 0.97 from its centre, and a SplitButton
 * scales as one object whichever half is pressed. A keyboard press never animates and reduced
 * motion leaves everything still. The chevron is the hard case: Radix opens the menu on its
 * `pointerdown` and the page goes inert, so `:active` is gone at once and the split's own
 * `data-pressed` carries the press. The menu must still sit where it does when opened without a
 * press, since it measures its trigger while the split is scaling.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const SPLIT = '[data-slot="split-button"]';

/** The computed `scale` of an element as a number: 1 at rest (`none` or `1`), 0.97 while pressed. */
const scaleOf = (locator: Locator) =>
  locator.evaluate((element) => {
    const { scale } = getComputedStyle(element);
    return scale === "none" ? 1 : Number(scale);
  });

/**
 * Resolves once the split's press has ended and its scale has finished returning: the press is
 * held for a minimum after the pointer is released, so a scale read at 1 before then is the
 * frame before the press has started, not the end of it.
 */
async function released(page: Page, split: Locator) {
  await expect(split).not.toHaveAttribute("data-pressed", "");
  await settled(page);
  expect(await scaleOf(split)).toBe(1);
}

/** The centre of a locator, where a real pointer would press it. */
async function centre(locator: Locator) {
  const box = (await locator.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function pressSplit(page: Page, half: "primary" | "chevron") {
  await openDemo(page, "split-button/default");
  const split = page.locator(SPLIT).first();
  const primary = split.locator("button").first();
  const chevron = split.locator("button").last();
  const point = await centre(half === "primary" ? primary : chevron);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  return { split, primary, chevron };
}

for (const half of ["primary", "chevron"] as const) {
  test(`SplitButton: pressing the ${half} half scales the whole split and neither half alone`, async ({
    page,
  }) => {
    const { split, primary, chevron } = await pressSplit(page, half);
    await expect.poll(() => scaleOf(split)).toBe(0.97);
    expect(await scaleOf(primary)).toBe(1);
    expect(await scaleOf(chevron)).toBe(1);

    await page.mouse.up();
    await released(page, split);
    expect(await scaleOf(primary)).toBe(1);
    expect(await scaleOf(chevron)).toBe(1);
  });
}

test("SplitButton: the press goes in over 90ms and out over 170ms, transform only", async ({
  page,
}) => {
  await openDemo(page, "split-button/default");
  const split = page.locator(SPLIT).first();
  // Record each transition as it starts, from its own `transitionrun`: a poll for a transition
  // still running races it, since a 90ms or 170ms transition can end before the first sample on a
  // slow runner.
  await split.evaluate((element) => {
    const runs: { property: string; duration: unknown }[] = [];
    (window as unknown as { __runs: typeof runs }).__runs = runs;
    element.addEventListener("transitionrun", (event) => {
      const { propertyName, target } = event as TransitionEvent;
      if (target !== element) return;
      const animation = element
        .getAnimations()
        .find(
          (candidate): candidate is CSSTransition =>
            "transitionProperty" in candidate &&
            (candidate as CSSTransition).transitionProperty === propertyName,
        );
      runs.push({
        property: propertyName,
        duration: animation?.effect?.getComputedTiming().duration,
      });
    });
  });
  const runs = () =>
    page.evaluate(() => (window as unknown as { __runs: unknown[] }).__runs.slice());

  const point = await centre(split.locator("button").first());
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await expect.poll(runs).toEqual([{ property: "scale", duration: 90 }]);
  await expect.poll(() => scaleOf(split)).toBe(0.97);

  await page.mouse.up();
  await expect.poll(runs).toEqual([
    { property: "scale", duration: 90 },
    { property: "scale", duration: 170 },
  ]);
});

test("SplitButton: a quick tap on the chevron holds the press for at least 110ms", async ({
  page,
}) => {
  await openDemo(page, "split-button/default");
  const split = page.locator(SPLIT).first();
  const chevron = split.locator("button").last();
  // Time the press from the pointerdown to the frame the attribute is removed.
  await split.evaluate((element) => {
    const win = window as unknown as { __pressed?: number[] };
    win.__pressed = [];
    let down = 0;
    window.addEventListener("pointerdown", (event) => (down = event.timeStamp), true);
    new MutationObserver(() => {
      if (!element.hasAttribute("data-pressed") && down) {
        win.__pressed!.push(performance.now() - down);
      }
    }).observe(element, { attributes: true, attributeFilter: ["data-pressed"] });
  });
  const point = await centre(chevron);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.up();
  await expect(split).not.toHaveAttribute("data-pressed", "");
  const held = await page.evaluate(() => (window as unknown as { __pressed: number[] }).__pressed);
  expect(held).toHaveLength(1);
  // A timer may fire a millisecond or two early.
  expect(held[0]).toBeGreaterThanOrEqual(108);
});

test("SplitButton: a press on a menu item does not scale the split", async ({ page }) => {
  const { split } = await pressSplit(page, "chevron");
  await page.mouse.up();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const item = menu.getByRole("menuitem").first();
  // The split has settled from the chevron press before the item is pressed.
  await released(page, split);
  const point = await centre(item);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await settled(page);
  expect(await scaleOf(split)).toBe(1);
  await expect(split).not.toHaveAttribute("data-pressed", "");
  await page.mouse.up();
});

test("SplitButton: a disabled split does not scale", async ({ page }) => {
  await openDemo(page, "split-button/disabled");
  const split = page.locator(SPLIT).first();
  const point = await centre(split.locator("button").first());
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await settled(page);
  expect(await scaleOf(split)).toBe(1);
  await expect(split).not.toHaveAttribute("data-pressed", "");
  await page.mouse.up();
});

test("SplitButton: the menu sits where it does when opened by keyboard, after a press on the chevron", async ({
  page,
}) => {
  await openDemo(page, "split-button/default");
  const split = page.locator(SPLIT).first();
  const chevron = split.locator("button").last();
  const menu = page.getByRole("menu");

  /** The menu's offset from the trigger it hangs from. */
  const offset = async () => {
    const trigger = (await chevron.boundingBox())!;
    const surface = (await menu.boundingBox())!;
    return { x: surface.x - trigger.x, y: surface.y - (trigger.y + trigger.height) };
  };

  await chevron.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toBeVisible();
  await settled(page);
  const unpressed = await offset();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  const point = await centre(chevron);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await expect(menu).toBeVisible();
  // The menu is placed while the split is only starting to scale. Hold until the split is fully
  // pressed and its transition has ended, then compare, and compare again after the release.
  await expect.poll(() => scaleOf(split)).toBe(0.97);
  await settled(page);
  const held = await offset();
  await page.mouse.up();
  await released(page, split);
  const pressed = await offset();

  for (const measured of [held, pressed]) {
    expect(Math.abs(measured.x - unpressed.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(measured.y - unpressed.y)).toBeLessThanOrEqual(1);
  }
});

test("Button: a pointer press scales it, a keyboard press does not", async ({ page }) => {
  await openDemo(page, "button/overview");
  const button = page.getByRole("button", { name: "Save changes" });
  const point = await centre(button);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await expect.poll(() => scaleOf(button)).toBe(0.97);
  await page.mouse.up();
  await expect.poll(() => scaleOf(button)).toBe(1);

  await page.mouse.move(0, 0);
  await button.focus();
  await page.keyboard.down("Space");
  await settled(page);
  expect(await scaleOf(button)).toBe(1);
  await page.keyboard.up("Space");
});

test("a keyboard press on either half of a SplitButton does not scale anything", async ({
  page,
}) => {
  await openDemo(page, "split-button/default");
  const split = page.locator(SPLIT).first();
  const primary = split.locator("button").first();
  await primary.focus();
  await page.keyboard.down("Space");
  await settled(page);
  expect(await scaleOf(split)).toBe(1);
  expect(await scaleOf(primary)).toBe(1);
  await page.keyboard.up("Space");

  const chevron = split.locator("button").last();
  await chevron.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  expect(await scaleOf(split)).toBe(1);
});

test("under prefers-reduced-motion a press scales nothing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDemo(page, "button/overview");
  const button = page.getByRole("button", { name: "Save changes" });
  const point = await centre(button);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  // Prove the press is live, so a still button is the media query's doing.
  await expect.poll(() => button.evaluate((element) => element.matches(":active"))).toBe(true);
  await settled(page);
  expect(await scaleOf(button)).toBe(1);
  await page.mouse.up();

  const { split, primary } = await pressSplit(page, "primary");
  await expect(split).toHaveAttribute("data-pressed", "");
  await settled(page);
  expect(await scaleOf(split)).toBe(1);
  expect(await scaleOf(primary)).toBe(1);
  await page.mouse.up();
});

test("a ButtonGroup of independent buttons keeps the press on each button", async ({ page }) => {
  await openDemo(page, "button-group/overview");
  const group = page.locator('[data-slot="button-group"]').first();
  const buttons = group.getByRole("button");
  const point = await centre(buttons.first());
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await expect.poll(() => scaleOf(buttons.first())).toBe(0.97);
  expect(await scaleOf(group)).toBe(1);
  expect(await scaleOf(buttons.nth(1))).toBe(1);
  await page.mouse.up();
});
