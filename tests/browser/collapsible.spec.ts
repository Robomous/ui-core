/**
 * Collapsible opens and closes by animating a grid row from 0fr to 1fr. What jsdom cannot see:
 * that the height follows the transition's own timeline instead of jumping, that a second press
 * turns it around where it is, and that a closed region holds nothing a Tab can reach.
 *
 * The motion is read against the transition's timeline, not against a count of frames: a runner
 * that drops a frame (WebKit on a busy CI machine does) still renders the height the timeline
 * asks for at that moment, and that is the contract. A jump is a height that departs from it.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

interface Frame {
  /** The bottom edge of the root. */
  bottom: number;
  /** The eased progress of the grid-row transition at this frame: 0 before it, 1 after it. */
  progress: number;
}

interface RunOptions {
  /**
   * Stretches the transition to this many times its length, set before the press so that a frame
   * dropped on a busy runner cannot carry it past the middle before the second press.
   */
  stretch?: number;
  /** Presses the trigger again once the root has grown by this many px. */
  reverseAfter?: number;
}

/**
 * Presses the trigger, then records on every frame the bottom edge of the root and the eased
 * progress of its grid-row transition, until the bottom has held still for a few frames. The
 * state before the press is the first frame.
 */
async function run(page: Page, options: RunOptions = {}): Promise<Frame[]> {
  return page.evaluate(
    ({ stretch, reverseAfter }) =>
      new Promise<Frame[]>((resolve) => {
        const root = document.querySelector('[data-slot="collapsible"]')!;
        const grid = document.querySelector('[data-slot="collapsible-content-grid"]')!;
        const trigger = document.querySelector<HTMLElement>('[data-slot="collapsible-trigger"]')!;
        const rows = () =>
          grid
            .getAnimations()
            .find(
              (animation) =>
                animation instanceof CSSTransition &&
                animation.transitionProperty === "grid-template-rows",
            );
        const sample = (): Frame => {
          const animation = rows();
          const timing = animation?.effect?.getComputedTiming();
          const progress = timing?.progress ?? 1;
          return { bottom: root.getBoundingClientRect().bottom, progress };
        };
        const frames: Frame[] = [{ ...sample(), progress: 0 }];
        const start = frames[0].bottom;
        let still = 0;
        let pressedAgain = false;
        if (stretch) {
          const style = document.createElement("style");
          style.textContent = `[data-slot="collapsible-content-grid"] { transition-duration: ${stretch * 260}ms !important; }`;
          document.head.append(style);
        }
        const before = grid.getAttribute("data-state");
        trigger.click();
        const frame = () => {
          const now = sample();
          const last = frames[frames.length - 1];
          if (Math.abs(now.bottom - last.bottom) < 0.01 && now.progress === last.progress) still++;
          else still = 0;
          frames.push(now);
          if (reverseAfter !== undefined && !pressedAgain && now.bottom - start >= reverseAfter) {
            pressedAgain = true;
            trigger.click();
          }
          if (still >= 6) resolve(frames);
          else requestAnimationFrame(frame);
        };
        // Wait for the new state to be in the DOM, then follow the frames.
        const begin = () => {
          if (grid.getAttribute("data-state") === before) setTimeout(begin, 0);
          else requestAnimationFrame(frame);
        };
        begin();
      }),
    options,
  );
}

/**
 * The length, in ms, of the transition that the next press starts, read from the computed style
 * once the press has put the new state in the DOM. It does not depend on catching the animation
 * in a frame.
 */
async function pressDuration(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const grid = document.querySelector('[data-slot="collapsible-content-grid"]')!;
        const before = grid.getAttribute("data-state");
        document.querySelector<HTMLElement>('[data-slot="collapsible-trigger"]')!.click();
        const read = () => {
          if (grid.getAttribute("data-state") === before) setTimeout(read, 0);
          else resolve(parseFloat(getComputedStyle(grid).transitionDuration) * 1000);
        };
        read();
      }),
  );
}

/** How far each frame's height is from where the transition's timeline puts it. */
function strays(frames: Frame[]): number[] {
  const from = frames[0].bottom;
  const to = frames[frames.length - 1].bottom;
  return frames.map((frame) => Math.abs(frame.bottom - (from + (to - from) * frame.progress)));
}

const rootBottom = (page: Page) =>
  page.locator('[data-slot="collapsible"]').evaluate((el) => el.getBoundingClientRect().bottom);

test.describe("Collapsible motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openDemo(page, "collapsible/overview");
    // Let a frame render before the first press. Pressed straight after the page loaded, WebKit
    // intermittently drew the open as a snap to the end, with no transition running.
    await settled(page);
  });

  test("what follows the region moves with the transition's timeline, never ahead of it", async ({
    page,
  }) => {
    // Stretched, so a frame dropped on a busy runner cannot hide the motion.
    const frames = await run(page, { stretch: 6 });
    const distance = frames[frames.length - 1].bottom - frames[0].bottom;
    expect(distance, "opening makes the root taller").toBeGreaterThan(20);

    // Never backwards, and each frame is where the timeline puts it: a frame that moved more than
    // the timeline allows would be a jump.
    const steps = frames.slice(1).map((frame, index) => frame.bottom - frames[index].bottom);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(-0.01);
    expect(Math.max(...strays(frames)), "a frame left the timeline").toBeLessThan(3);
    expect(
      frames.some((frame) => frame.progress > 0.02 && frame.progress < 0.98),
      "it was seen part of the way",
    ).toBe(true);
  });

  test("closing follows its timeline too", async ({ page }) => {
    await run(page, { stretch: 6 });
    await settled(page);
    const frames = await run(page, { stretch: 6 });
    const steps = frames.slice(1).map((frame, index) => frame.bottom - frames[index].bottom);
    expect(Math.max(...steps)).toBeLessThanOrEqual(0.01);
    expect(Math.max(...strays(frames)), "a frame left the timeline").toBeLessThan(3);
    expect(
      frames.some((frame) => frame.progress > 0.02 && frame.progress < 0.98),
      "it was seen part of the way",
    ).toBe(true);
  });

  test("opens in under 300ms, and closes faster than it opens", async ({ page }) => {
    const opening = await pressDuration(page);
    await settled(page);
    const closing = await pressDuration(page);
    expect(opening).toBeGreaterThan(100);
    expect(opening).toBeLessThan(300);
    expect(closing).toBeLessThan(opening);
  });

  test("a second press halfway turns it around from where it is", async ({ page }) => {
    const rest = await rootBottom(page);
    const grown = await page
      .locator('[data-slot="collapsible-content-body"]')
      .evaluate((el) => (el as HTMLElement).offsetHeight);
    // Stretched six times over; it turns once the root has grown by a third.
    const frames = await run(page, { stretch: 6, reverseAfter: grown / 3 });
    const bottoms = frames.map((frame) => frame.bottom);
    const turn = Math.max(...bottoms);
    expect(turn - rest, "it had started to open").toBeGreaterThan(grown / 3 - 0.5);
    expect(turn - rest, "and was not done").toBeLessThan(grown * 0.95);
    // After the turn it only comes back: no climb past where it turned, no undershoot.
    const after = bottoms.slice(bottoms.indexOf(turn));
    const steps = after.slice(1).map((value, index) => value - after[index]);
    expect(Math.max(...steps), "after the turn it only comes back").toBeLessThanOrEqual(1);
    expect(Math.min(...after), "it never undershoots the closed edge").toBeGreaterThanOrEqual(
      rest - 0.5,
    );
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
  const frames = await run(page);
  const bottoms = frames.map((frame) => frame.bottom);
  expect(
    bottoms.filter((value, i) => i && Math.abs(value - bottoms[i - 1]) > 0.01).length,
  ).toBeLessThanOrEqual(1);
});
