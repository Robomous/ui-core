/**
 * Collapsible opens and closes by animating a grid row from 0fr to 1fr. What jsdom cannot see:
 * that the height moves through intermediate frames instead of one jump, that a second press turns
 * it around where it is, and that a closed region holds nothing a Tab can reach.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

/**
 * Presses the trigger, then records the bottom edge of the root on every frame until it has held
 * still for a few frames. `reverseAfter` presses the trigger again on that frame of the run.
 */
async function recordBottom(page: Page, reverseAfter?: number): Promise<number[]> {
  return page.evaluate(
    ({ reverseAfter }) =>
      new Promise<number[]>((resolve) => {
        const root = document.querySelector('[data-slot="collapsible"]')!;
        const trigger = document.querySelector<HTMLElement>('[data-slot="collapsible-trigger"]')!;
        const bottoms: number[] = [];
        let still = 0;
        trigger.click();
        const frame = () => {
          const bottom = root.getBoundingClientRect().bottom;
          if (bottoms.length && Math.abs(bottom - bottoms[bottoms.length - 1]) < 0.01) still++;
          else still = 0;
          bottoms.push(bottom);
          if (reverseAfter !== undefined && bottoms.length === reverseAfter) trigger.click();
          if (still >= 6) resolve(bottoms);
          else requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }),
    { reverseAfter },
  );
}

test.describe("Collapsible motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openDemo(page, "collapsible/overview");
  });

  test("what follows the region moves through frames, with no single-frame jump", async ({
    page,
  }) => {
    const rest = await page
      .locator('[data-slot="collapsible"]')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    const bottoms = await recordBottom(page);
    const end = bottoms[bottoms.length - 1];
    const distance = end - rest;
    expect(distance, "opening makes the root taller").toBeGreaterThan(20);

    // Never backwards, and no frame covers most of the distance at once.
    const steps = bottoms.slice(1).map((value, index) => value - bottoms[index]);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(-0.01);
    expect(Math.max(...steps), "one frame moved most of the way").toBeLessThan(distance * 0.7);
    expect(steps.filter((step) => step > 0.01).length, "frames spent moving").toBeGreaterThan(4);
  });

  test("closing moves smoothly too", async ({ page }) => {
    const opening = await recordBottom(page);
    const full = opening[opening.length - 1];
    await settled(page);
    const closing = await recordBottom(page);
    const steps = closing.slice(1).map((value, index) => value - closing[index]);
    expect(Math.max(...steps)).toBeLessThanOrEqual(0.01);
    expect(Math.min(...steps), "one frame moved most of the way").toBeGreaterThan(
      -(full - closing[closing.length - 1]) * 0.7,
    );
  });

  test("a second press halfway turns it around from where it is", async ({ page }) => {
    const rest = await page
      .locator('[data-slot="collapsible"]')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    const grown = await page
      .locator('[data-slot="collapsible-content-body"]')
      .evaluate((el) => (el as HTMLElement).offsetHeight);
    // Press again on the 3rd frame, while the region is mid-flight.
    const bottoms = await recordBottom(page, 3);
    const turn = bottoms[2];
    expect(turn, "it had started to open").toBeGreaterThan(rest + 1);
    expect(turn, "and was not done").toBeLessThan(rest + grown * 0.95);
    // No jump at the turn: the next frame is within a frame's travel of the last.
    const after = bottoms.slice(2);
    const steps = after.slice(1).map((value, index) => value - after[index]);
    expect(Math.max(...steps), "after the turn it only comes back").toBeLessThanOrEqual(1);
    expect(Math.min(...after), "it never undershoots the closed edge").toBeGreaterThanOrEqual(
      rest - 0.5,
    );
    expect(Math.max(...after), "or climbs past where it turned").toBeLessThanOrEqual(turn + 0.5);
    expect(bottoms[bottoms.length - 1]).toBeCloseTo(rest, 0);
  });
});

test("a closed region holds nothing Tab can reach, and an open one does", async ({ page }) => {
  await openDemo(page, "collapsible/switch-driven");
  const toggle = page.getByRole("switch", { name: "Notifications" });
  await toggle.focus();
  await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() => document.activeElement?.id),
    "the hidden field took focus",
  ).not.toBe("collapsible-email");
  await expect(page.locator('[data-slot="collapsible-content"]')).toHaveAttribute("inert", "");

  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(toggle).toBeChecked();
  await expect(page.locator('[data-slot="collapsible-content"]')).not.toHaveAttribute("inert", "");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("collapsible-email");
});

test("under prefers-reduced-motion the region opens in a frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDemo(page, "collapsible/overview");
  const duration = await page
    .locator('[data-slot="collapsible-content-grid"]')
    .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
  expect(duration).toBeLessThan(0.001);
  const bottoms = await recordBottom(page);
  expect(
    bottoms.filter((value, i) => i && Math.abs(value - bottoms[i - 1]) > 0.01).length,
  ).toBeLessThanOrEqual(1);
});
