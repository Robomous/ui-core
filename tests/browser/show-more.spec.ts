/**
 * ShowMore animates its height and keeps the reader in place. What jsdom cannot see: the height
 * following its animation's timeline instead of jumping, a second press turning the motion around where it is,
 * the control sticking to the viewport while the rest is shown, the page scrolling with a collapse
 * so the control does not move on screen, what lies below the fold being out of the tab order (not out of the tree), a focused link
 * staying clear of the sticky control, and the wash taking the surface it sits on.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const REGION = '[data-slot="show-more-content"]';
const ROW = '[data-slot="show-more-trigger"]';

interface PressOptions {
  slow?: number;
  reverseAfter?: number;
}

interface Frame {
  region: number;
  trigger: number;
  /** The eased progress of the height animation at this frame: 0 before it, 1 after it. */
  progress: number;
}

/**
 * How far each frame's height is from where the animation's timeline puts it. The motion is read
 * against that timeline, not a count of frames: a runner that drops a frame (WebKit on a busy CI
 * machine does) still draws the height the timeline asks for at that moment, and a jump is a height
 * that departs from it.
 */
function strays(frames: Frame[]): number[] {
  const from = frames[0].region;
  const to = frames[frames.length - 1].region;
  return frames.map((frame) => Math.abs(frame.region - (from + (to - from) * frame.progress)));
}

/**
 * Presses the control, then records on every frame the height of the region and the top of the control
 * row, until both have held still for a few frames.
 * `reverseAfter` presses it again once the region has grown by that many px, and `slow` plays the
 * animation at that fraction of its speed, so a runner that drops frames cannot carry it past the
 * middle before the second press.
 */
async function press(page: Page, options: PressOptions = {}): Promise<Frame[]> {
  return page.evaluate(
    ({ slow, reverseAfter, region, row }) =>
      new Promise<Frame[]>((resolve) => {
        const content = document.querySelector(region)!;
        const rowEl = document.querySelector(row)!;
        const button = rowEl.querySelector("button")!;
        const frames: Frame[] = [];
        const sample = (): Frame => {
          const timing = content
            .getAnimations()
            .find((animation) => animation.id === "show-more-height")
            ?.effect?.getComputedTiming();
          return {
            region: content.getBoundingClientRect().height,
            trigger: button.getBoundingClientRect().top,
            progress: timing?.progress ?? 1,
          };
        };
        let still = 0;
        let pressedAgain = false;
        // The state before the press, so the first frame is compared with something.
        frames.push({ ...sample(), progress: 0 });
        const start = frames[0].region;
        button.click();
        // Read in a task after the frame's callbacks, so what is recorded is what the frame
        // painted, including the page's own scroll correction.
        const frame = () =>
          setTimeout(() => {
            if (slow) {
              for (const animation of content.getAnimations()) {
                if (animation.id === "show-more-height") animation.playbackRate = slow;
              }
            }
            const now = sample();
            const last = frames[frames.length - 1];
            if (
              Math.abs(now.region - last.region) < 0.01 &&
              Math.abs(now.trigger - last.trigger) < 0.01
            ) {
              still++;
            } else still = 0;
            frames.push(now);
            if (reverseAfter !== undefined && !pressedAgain && now.region - start >= reverseAfter) {
              pressedAgain = true;
              button.click();
            }
            if (still >= 8) resolve(frames);
            else requestAnimationFrame(frame);
          }, 0);
        requestAnimationFrame(frame);
      }),
    { ...options, region: REGION, row: ROW },
  );
}

/**
 * Presses the control, holds the height animation at its first frame and seeks it to each fraction
 * of its duration, reading the region's height there, then lets it play out and reads where it
 * lands. Sampling a running animation on frames depends on how fast the machine paints: a loaded
 * runner can paint the whole of it between two samples. A held one is read at the points the test
 * chose, so the height can be compared with the animation's own timeline at each of them.
 */
async function sweepOpening(page: Page, fractions: number[]): Promise<Frame[]> {
  return page.evaluate(
    async ({ fractions, region, row }) => {
      const content = document.querySelector(region)!;
      const button = document.querySelector(row)!.querySelector("button")!;
      const read = (progress: number): Frame => ({
        region: content.getBoundingClientRect().height,
        trigger: button.getBoundingClientRect().top,
        progress,
      });
      const before = read(0);
      button.click();
      // The component starts the animation in a layout effect of the commit the press causes: wait
      // for it to exist, a frame at a time, rather than assume it is there.
      let animation: Animation | undefined;
      while (
        !(animation = content.getAnimations().find((item) => item.id === "show-more-height"))
      ) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      animation.pause();
      await animation.ready;
      const duration = Number(animation.effect!.getComputedTiming().duration);
      const frames = [before];
      for (const fraction of fractions) {
        animation.currentTime = fraction * duration;
        // The paused animation holds still, so a read is the layout at this point of the timeline;
        // the next frame having rendered says the engine has applied the seek before it is read.
        await new Promise((resolve) => requestAnimationFrame(resolve));
        frames.push(read(animation.effect!.getComputedTiming().progress ?? 1));
      }
      animation.play();
      await animation.finished;
      await new Promise((resolve) => requestAnimationFrame(resolve));
      frames.push(read(1));
      return frames;
    },
    { fractions, region: REGION, row: ROW },
  );
}

/** Room above and below the demo, so the page can scroll as far as a collapse needs. */
async function addRoom(page: Page) {
  await page.evaluate(() => {
    const spacer = () => {
      const el = document.createElement("div");
      el.style.height = "1600px";
      el.dataset.spacer = "";
      return el;
    };
    const root = document.querySelector('[data-slot="show-more"]')!.parentElement!;
    root.before(spacer());
    root.after(spacer());
  });
}

test.describe("ShowMore motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 520 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openDemo(page, "show-more/anchored");
  });

  test("opening moves the height through frames with no jump", async ({ page }) => {
    const frames = await sweepOpening(page, [0, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9]);
    const heights = frames.map((frame) => frame.region);
    const distance = heights[heights.length - 1] - heights[0];
    expect(distance, "opening makes the region taller").toBeGreaterThan(200);
    const steps = heights.slice(1).map((value, index) => value - heights[index]);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(-0.01);
    expect(Math.max(...strays(frames)), "a frame left the timeline").toBeLessThan(3);
    expect(
      frames.some((frame) => frame.progress > 0.02 && frame.progress < 0.98),
      "it was seen part of the way",
    ).toBe(true);
    // Between the start and the end there are several heights, not one step from one to the other.
    const between = new Set(
      heights.filter(
        (height) => height > heights[0] + 1 && height < heights[heights.length - 1] - 1,
      ),
    );
    expect(between.size, "the height passed through places in between").toBeGreaterThanOrEqual(3);
  });

  test("the control sticks to the bottom of the viewport while the rest is shown", async ({
    page,
  }) => {
    await press(page);
    await settled(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    const row = page.locator(ROW);
    const viewport = page.viewportSize()!.height;
    const box = (await row.boundingBox())!;
    expect(box.y + box.height, "the control sits on the bottom edge").toBeGreaterThan(viewport - 2);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport + 0.5);
    await expect(row.getByRole("button", { name: "Show less" })).toBeInViewport();
  });

  test("closing keeps the control where it was on screen, frame by frame", async ({ page }) => {
    await addRoom(page);
    await press(page);
    await settled(page);
    // Scroll so the end of the text, and the control with it, sit a little above the viewport's
    // bottom edge: it is then in the document flow, not pinned.
    await page.evaluate(
      ({ row }) => {
        const top = document.querySelector(row)!.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top - 260);
      },
      { row: ROW },
    );
    await settled(page);
    const before = await page
      .locator(`${ROW} button`)
      .evaluate((el) => el.getBoundingClientRect().top);
    const frames = await press(page);
    const drift = frames.map((frame) => Math.abs(frame.trigger - before));
    expect(Math.max(...drift), "the control moved on screen").toBeLessThan(2);
    expect(frames[frames.length - 1].region, "and the region closed").toBeLessThan(140);
    const heights = frames.map((frame) => frame.region);
    const steps = heights.slice(1).map((value, index) => value - heights[index]);
    expect(Math.max(...steps)).toBeLessThanOrEqual(0.01);
    expect(Math.max(...strays(frames)), "a frame left the timeline").toBeLessThan(3);
  });

  test("a second press halfway turns the motion around from where it is", async ({ page }) => {
    // Slowed to a fifth; it turns once the region has grown by 150px.
    const frames = await press(page, { slow: 0.2, reverseAfter: 150 });
    const heights = frames.map((frame) => frame.region);
    const closed = heights[0];
    const turn = Math.max(...heights);
    expect(turn - closed, "it had started to open").toBeGreaterThanOrEqual(150);
    const after = heights.slice(heights.indexOf(turn));
    expect(after.length, "and then came back").toBeGreaterThan(2);
    const steps = after.slice(1).map((value, index) => value - after[index]);
    expect(Math.max(...steps), "after the turn it only comes back").toBeLessThanOrEqual(0.5);
    expect(Math.min(...after), "it does not undershoot the fold").toBeGreaterThanOrEqual(
      closed - 0.5,
    );
    expect(heights[heights.length - 1]).toBeCloseTo(closed, 0);
  });

  test("under prefers-reduced-motion it opens in one frame", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const frames = await press(page);
    const moves = frames.filter(
      (frame, i) => i && Math.abs(frame.region - frames[i - 1].region) > 0.01,
    );
    expect(moves.length).toBeLessThanOrEqual(1);
    expect(frames[frames.length - 1].region).toBeGreaterThan(frames[0].region + 200);
  });
});

test("a link below the fold is out of the tab order while collapsed, still in the tree, and back once open", async ({
  page,
}) => {
  await openDemo(page, "show-more/anchored");
  const link = page.locator('a[href="#incident-record"]');
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute("href"));
  const more = page.getByRole("button", { name: "Show more" });

  // Out of the tab order, not out of the tree: a screen reader still reaches its text.
  await expect(link).toHaveAttribute("tabindex", "-1");
  await expect(link).not.toHaveAttribute("inert", "");
  await expect(page.getByRole("link", { name: "Read the incident record" })).toHaveCount(1);

  await more.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Show less" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(link, "its own tabindex (none) is back").not.toHaveAttribute("tabindex", /.*/);
  await link.focus();
  expect(await focused()).toBe("#incident-record");
});

test.describe("ShowMore focus", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 520 });
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("a link focused at the fold is not covered by the sticky control (WCAG 2.4.11)", async ({
    page,
  }) => {
    await openDemo(page, "show-more/anchored");
    await page.getByRole("button", { name: "Show more" }).click();
    await expect(page.getByRole("button", { name: "Show less" })).toBeVisible();
    await settled(page);
    const link = page.locator('a[href="#incident-record"]');
    // Where the browser would leave it: inside the viewport, but under the opaque band the
    // control sits on, which is the case a link focused with Tab at the fold is in.
    await page.evaluate(() => {
      const target = document.querySelector('a[href="#incident-record"]')!;
      const bottom = target.getBoundingClientRect().bottom;
      window.scrollBy(0, bottom - (window.innerHeight - 8));
    });
    const band = await page.locator(ROW).boundingBox();
    const before = (await link.boundingBox())!;
    expect(before.y + before.height, "the setup puts the link under the band").toBeGreaterThan(
      band!.y,
    );

    // Focusing scrolls the way Tab does, in every engine; sequential navigation onto a link is
    // not the same on every platform.
    await link.focus();
    expect(await page.evaluate(() => document.activeElement?.getAttribute("href"))).toBe(
      "#incident-record",
    );
    const after = (await link.boundingBox())!;
    const row = (await page.locator(ROW).boundingBox())!;
    expect(after.y, "the link is inside the viewport").toBeGreaterThanOrEqual(0);
    expect(after.y + after.height, "the link ends above the control").toBeLessThanOrEqual(
      row.y + 0.5,
    );
  });

  test("the wash under the control takes the surface it sits on", async ({ page }) => {
    await openDemo(page, "show-more/card");
    await page.getByRole("button", { name: "Show more" }).click();
    await expect(page.getByRole("button", { name: "Show less" })).toBeVisible();
    const { card, wash } = await page.evaluate(() => ({
      card: getComputedStyle(document.querySelector('[data-slot="card"]')!).backgroundColor,
      wash: getComputedStyle(document.querySelector('[data-slot="show-more-trigger"]')!)
        .backgroundImage,
    }));
    expect(wash, "the wash ends in the card's colour, not the page's").toContain(card);
  });
});
