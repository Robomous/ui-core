/**
 * FieldError opens and folds its row instead of popping in. jsdom has no layout, so the proof is
 * here: the field below the message is read at several points of the row's transition, and it
 * must travel gradually, not in one step, and come back. Every wait is for a state, never for a
 * time.
 *
 * The page's clock is held while its transitions are: the exit's fallback timer (twice the fold,
 * 280ms) would otherwise unmount the row mid-sweep whenever the machine is slow enough for the
 * sweep to take longer than that (#291), and only the row's own `transitionend`, which `release`
 * brings, may end the exit here.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

type Tracked = Window & {
  __tops?: number[];
  __stop?: boolean;
  __held?: Animation[];
  __frame?: () => Promise<void>;
};

const top = (locator: Locator) => locator.evaluate((el) => el.getBoundingClientRect().top);
const distinct = (samples: number[]) => [...new Set(samples)];

/**
 * Holds every CSS transition at its first frame the moment it is created (`transitionrun`), so a
 * test can seek it to any point and read the layout there. Sampling a running animation on
 * frames depends on how fast the machine paints; a held one does not.
 *
 * It holds the page's clock too (installed by `openHeld`), so no page timer fires while the
 * transitions are held. That clock holds `requestAnimationFrame` with it, so `__frame` waits for a
 * frame on the document timeline instead, which the clock does not drive: a 1ms animation
 * finishes once a frame has gone by.
 */
async function holdTransitions(page: Page) {
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1_000)));
  await page.evaluate(() => {
    const held: Animation[] = [];
    (window as Tracked).__held = held;
    (window as Tracked).__frame = () =>
      document.documentElement.animate(null, { duration: 1 }).finished.then(() => undefined);
    document.addEventListener("transitionrun", (event) => {
      for (const animation of (event.target as Element).getAnimations()) {
        if (!held.includes(animation)) {
          animation.pause();
          held.push(animation);
        }
      }
    });
  });
}

/**
 * Lets every held transition finish, so what unmounts at the end of an exit does, and returns once
 * the engine has told the page so. A finished transition's `transitionend` is delivered a frame
 * after `finish()`, and the row ends its exit on any `transitionend` of its own rows: left to
 * arrive after the next change, the end of the opening transition cuts the exit short.
 */
async function release(page: Page) {
  await page.evaluate(async () => {
    const held = (window as Tracked).__held ?? [];
    const released = [...held];
    held.length = 0;
    for (const animation of released) animation.finish();
    await Promise.all(released.map((animation) => animation.finished.catch(() => undefined)));
    const frame = (window as Tracked).__frame!;
    await frame();
    await frame();
  });
}

/**
 * Opens the validation demo and waits for the page to have drawn a frame. WebKit starts a
 * transition (and applies an `@starting-style`) only from a style the page has already rendered:
 * a change that lands before the first frame after hydration gets none, and a machine busy enough
 * to starve the page of frames (many WebKit pages in parallel) makes that the common case, not the
 * rare one (#284). The component was right: its row only appeared without its motion.
 */
async function openValidation(page: Page) {
  await openDemo(page, "field/validation");
  await settled(page);
}

/**
 * Opens the validation demo with the page's clock installed, for `holdTransitions` to pause. The
 * clock still runs while the demo opens, so `openValidation` waits for its frame as it would
 * without one.
 */
async function openHeld(page: Page) {
  await page.clock.install();
  await openValidation(page);
  await holdTransitions(page);
}

/**
 * Resolves once the row's transitions have started and are held. A change starts them on the next
 * frame, so a `release` sent before then has nothing to finish, and the transition that starts
 * after it stays held.
 *
 * It resolves only when every transition the page is running has been held, not just the row's
 * `grid-template-rows`. A row moves on two (`grid-template-rows` and an 8px `margin-top`), and the
 * engine announces them as separate events: Firefox on a slow runner delivered the first while the
 * second was still running free, and the first sample read 8px in, the whole of the margin (CI,
 * #285).
 */
async function rowHeld(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const held = (window as Tracked).__held ?? [];
        const rows = held.some(
          (animation) => (animation as CSSTransition).transitionProperty === "grid-template-rows",
        );
        const free = document
          .getAnimations()
          .filter((animation) => animation instanceof CSSTransition)
          .filter((animation) => !held.includes(animation) && animation.playState === "running");
        return rows && free.length === 0;
      }),
    )
    .toBe(true);
}

/**
 * Once an action has started the row's transitions, seeks every held transition to each fraction
 * of the row's duration and returns that duration with the `locator`'s top at each of them. The
 * transitions stay held: `release` lets them finish.
 */
async function sweep(page: Page, locator: Locator, fractions: number[]) {
  await rowHeld(page);
  return locator.evaluate(async (el, points) => {
    const held = (window as Tracked).__held ?? [];
    // A pause is pending until the engine's next frame; seeking before then lets the clock move
    // on (Firefox reads a few pixels in at the first sample).
    await Promise.all(held.map((animation) => animation.ready));
    // Ready says the pause was decided, not that a frame has been drawn with it: Firefox can still
    // answer the first layout reads with the transition's running state, a few pixels in, and on a
    // loaded runner one frame was not always enough (CI, #285). A held transition at a fixed time
    // lays out the same on every frame, so the engine has taken the hold once two frames in a row
    // read the same top.
    const frame = (window as Tracked).__frame!;
    const row = held.find(
      (animation) => (animation as CSSTransition).transitionProperty === "grid-template-rows",
    )!;
    const duration = Number(row.effect!.getComputedTiming().duration);
    const seek = (fraction: number) => {
      for (const animation of held) animation.currentTime = fraction * duration;
    };
    // Firefox restyles a held transition only when its time changes, and a transition held as it
    // starts is already at 0: a seek to 0 is no change, and on a slow runner the row's layout kept
    // the margin-top at its end, 8px in, while the rows were at their start (the first sample
    // only; every later seek is a change). Seeking to the end and back makes it one.
    seek(1);
    el.getBoundingClientRect();
    seek(0);
    let previous = Number.NaN;
    for (let attempt = 0; attempt < 8; attempt++) {
      await frame();
      const top = el.getBoundingClientRect().top;
      if (top === previous) break;
      previous = top;
    }
    const tops = points.map((fraction) => {
      seek(fraction);
      return el.getBoundingClientRect().top;
    });
    return { duration, tops };
  }, fractions);
}

const FRACTIONS = [0, 0.05, 0.1, 0.25, 0.5, 1];

/** The samples are a monotone path from `from` to `to`, with several places strictly between. */
function expectGradual(tops: number[], from: number, to: number) {
  const sign = Math.sign(to - from);
  const message = `samples ${JSON.stringify(tops)}`;
  // `from` and `to` were measured before and after the state change. The first sample is the
  // start of the transition: at `from`, give or take the few milliseconds an engine may have
  // already played (Firefox is a few pixels in), and nowhere near `to`.
  expect(Math.abs(tops[0]! - from), message).toBeLessThan(Math.abs(to - from) * 0.25);
  expect(tops[tops.length - 1], message).toBeCloseTo(to, 0);
  for (let index = 1; index < tops.length; index++) {
    // Firefox lays out in 1/60 px: two samples a hair apart may land either side of a rounding.
    expect(sign * (tops[index]! - tops[index - 1]!), message).toBeGreaterThanOrEqual(-0.05);
  }
  const inside = distinct(tops).filter(
    (value) => Math.min(from, to) + 1 < value && value < Math.max(from, to) - 1,
  );
  expect(inside.length, message).toBeGreaterThanOrEqual(3);
}

test.describe("motion allowed", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the field below slides down as the message opens, and back as it folds", async ({
    page,
  }) => {
    await openHeld(page);
    const email = page.getByLabel("Email");
    const username = page.getByRole("group").filter({ hasText: "Username" });
    await expect(page.locator('[data-slot="field-error"]')).toHaveCount(0);
    const rest = await top(username);

    await email.fill("alex");
    const opening = await sweep(page, username, FRACTIONS);
    expect(opening.duration).toBe(200);
    const open = opening.tops[opening.tops.length - 1]!;
    expect(open - rest, "the message made room").toBeGreaterThan(15);
    expectGradual(opening.tops, rest, open);
    await expect(page.getByRole("alert")).toHaveText("Enter a full address.");
    await release(page);
    await expect.poll(() => top(username)).toBeCloseTo(open, 0);

    await email.fill("alex@example.com");
    const closing = await sweep(page, username, FRACTIONS);
    expect(closing.duration).toBe(140);
    // The fold starts open and ends shut.
    expectGradual(closing.tops, open, rest);
    await release(page);
    await expect(page.locator('[data-slot="field-error"]')).toHaveCount(0);
  });

  test("the last message stays while it folds, and is no alert a reader can reach", async ({
    page,
  }) => {
    await openHeld(page);
    const email = page.getByLabel("Email");
    await email.fill("alex");
    await expect(page.getByRole("alert")).toHaveText("Enter a full address.");
    await rowHeld(page);
    await release(page);

    await email.fill("alex@example.com");
    await rowHeld(page);
    const leaving = page.locator('[data-slot="field-error"]');
    // Held mid-fold: still on the page, and out of the accessibility tree.
    await expect(leaving).toHaveAttribute("aria-hidden", "true");
    await expect(leaving).toHaveText("Enter a full address.");
    await expect(page.getByRole("alert")).toHaveCount(0);

    await release(page);
    await expect(leaving).toHaveCount(0);
  });

  test("a conditionally rendered error still opens, and leaves at once", async ({ page }) => {
    await openHeld(page);
    const username = page.getByLabel("Username");
    const nickname = page.getByRole("group").filter({ hasText: "Nickname" });
    const rest = await top(nickname);

    await username.fill("al");
    const opening = await sweep(page, nickname, FRACTIONS);
    const open = opening.tops[opening.tops.length - 1]!;
    expect(open - rest).toBeGreaterThan(15);
    expectGradual(opening.tops, rest, open);
    await release(page);

    // Unmounted with the caller's condition: the error is gone in the same commit.
    await username.fill("alex");
    await expect(page.locator("#fv-username-error")).toHaveCount(0);
    await expect.poll(() => top(nickname)).toBeCloseTo(rest, 0);
  });
});

/**
 * Records the top of an element on every frame while `action` runs, and returns the samples once
 * the last frames agree. Under reduced motion nothing is held: the page runs as it would for a
 * reader, and a one-step jump leaves no intermediate sample.
 */
async function trackTop(locator: Locator, action: () => Promise<void>): Promise<number[]> {
  await locator.evaluate((el) => {
    const win = window as Tracked;
    const samples = [el.getBoundingClientRect().top];
    win.__tops = samples;
    win.__stop = false;
    const tick = () => {
      samples.push(el.getBoundingClientRect().top);
      if (!win.__stop) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await action();
  await expect
    .poll(() =>
      locator.evaluate(() => {
        const tops = (window as Tracked).__tops ?? [];
        const tail = tops.slice(-6);
        return tops.length > 8 && tail.every((value) => value === tail[0]);
      }),
    )
    .toBe(true);
  return locator.evaluate(() => {
    const win = window as Tracked;
    win.__stop = true;
    return win.__tops ?? [];
  });
}

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the row does not animate, and the exit still completes", async ({ page }) => {
    await openValidation(page);
    const email = page.getByLabel("Email");
    const username = page.getByRole("group").filter({ hasText: "Username" });
    const rest = await top(username);
    const between = (samples: number[], low: number, high: number) =>
      distinct(samples).filter((value) => value > low + 1 && value < high - 1);

    const opening = await trackTop(username, () => email.fill("alex"));
    const open = opening[opening.length - 1]!;
    expect(open - rest).toBeGreaterThan(15);
    expect(between(opening, rest, open), "no frame between the two rests").toEqual([]);

    const closing = await trackTop(username, () => email.fill("alex@example.com"));
    expect(closing[closing.length - 1]).toBeCloseTo(rest, 0);
    expect(between(closing, rest, open)).toEqual([]);
    await expect(page.locator('[data-slot="field-error"]')).toHaveCount(0);
  });
});
