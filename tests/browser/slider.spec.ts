/**
 * Slider (Fija, #297) in a real browser: what jsdom cannot compute. One 32px row, a raised block in
 * a trough with a thin handle in `ring`: 45% at rest, 65% while the reader hovers, focuses or drags,
 * and 1.43 times longer on keyboard focus or a drag. Keyboard focus is the field focus of a field
 * with no border (a 1px `--focus-edge` line inside, the `--focus-halo` ring outside); hover is the
 * fields' veil. The pointer is the component's: a press puts the value where it lands, a drag
 * follows 1:1, a touch waits 4px and leaves a swipe across the axis to the page. A keyboard step
 * glides 150ms on the strong ease-in-out; a drag and reduced motion move nothing on their own.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, resolveColour, roleColour, settled, shadowLayers } from "./fixture";

const THEMES = ["light", "dark"] as const;
/** The WCAG 2.2 A/AA rules the audit of every demo runs (a11y.spec.ts). */
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
type Theme = (typeof THEMES)[number];

async function open(page: Page, demo: string, theme: Theme = "light") {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await openDemo(page, demo);
  await page.evaluate(() => document.fonts.ready);
}

const rootOf = (thumb: Locator) => thumb.locator('xpath=ancestor::*[@data-slot="slider"][1]');
const handleOf = (thumb: Locator) => thumb.locator('[data-slot="slider-handle"]');
const valueNow = async (thumb: Locator) => Number(await thumb.getAttribute("aria-valuenow"));

/** The handle as drawn: its ink (sRGB 0..255 and alpha), its `scale` and its opacity. */
async function handle(page: Page, thumb: Locator) {
  const style = await handleOf(thumb).evaluate((el) => {
    const computed = getComputedStyle(el);
    return {
      background: computed.backgroundColor,
      scale: computed.scale,
      opacity: computed.opacity,
    };
  });
  return { ...style, ink: await resolveColour(page, style.background) };
}

/** The length factor of the handle along its own long axis: 1 at rest, 1.43 when grown. */
const growth = (scale: string, vertical = false) => {
  if (scale === "none") return 1;
  const [x, y = x] = scale.split(" ").map(Number);
  return vertical ? x : y;
};

/** The x of a value's centre on a horizontal row: 6px in from each end, as the thumb sits. */
async function xOf(root: Locator, fraction: number) {
  const box = (await root.boundingBox())!;
  return { x: box.x + 6 + (box.width - 12) * fraction, y: box.y + box.height / 2 };
}

async function tabTo(page: Page, thumb: Locator) {
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  for (let i = 0; i < 20 && !(await thumb.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(thumb).toBeFocused();
  await settled(page);
}

const near = (a: ArrayLike<number>, b: ArrayLike<number>, tolerance = 6) =>
  [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tolerance);

for (const theme of THEMES) {
  test(`${theme}: the handle is ring at 45% at rest, 65% under hover and focus; focus is the field focus`, async ({
    page,
  }) => {
    await open(page, "slider/settings", theme);
    const thumb = page.getByRole("slider", { name: "Brightness" });
    const root = rootOf(thumb);
    const ring = await roleColour(page, "ring");

    const rest = await handle(page, thumb);
    expect(near(rest.ink, ring), `the handle is --ring: ${rest.background}`).toBe(true);
    expect(rest.ink[3] / 255).toBeCloseTo(0.45, 1);
    expect(growth(rest.scale)).toBe(1);
    expect(await root.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe("none");

    // A fine pointer's hover: the field veil on the trough and a firmer handle; nothing moves.
    const { x, y } = await xOf(root, 0.9);
    await page.mouse.move(x, y);
    await settled(page);
    const hovered = await handle(page, thumb);
    expect(hovered.ink[3] / 255).toBeCloseTo(0.65, 1);
    expect(growth(hovered.scale), "a hover does not grow the handle").toBe(1);
    expect(await root.evaluate((el) => getComputedStyle(el).backgroundImage)).toMatch(
      /linear-gradient/,
    );
    expect(await valueNow(thumb)).toBe(69);

    await page.mouse.move(0, 0);
    await tabTo(page, thumb);
    const focused = await handle(page, thumb);
    expect(focused.ink[3] / 255).toBeCloseTo(0.65, 1);
    expect(growth(focused.scale)).toBeCloseTo(1.43, 2);

    // The halo outside, on the root; the 1px line of --focus-edge inside, on its ::after.
    const halo = await roleColour(page, "focus-halo");
    const outer = shadowLayers(await root.evaluate((el) => getComputedStyle(el).boxShadow)).filter(
      (layer) => !layer.inset && layer.spread > 0,
    );
    expect(outer, "one ring outside").toHaveLength(1);
    expect(outer[0].spread).toBe(3);
    expect(near(await resolveColour(page, outer[0].colour), halo)).toBe(true);
    const line = shadowLayers(
      await root.evaluate((el) => getComputedStyle(el, "::after").boxShadow),
    ).filter((layer) => layer.inset && layer.spread > 0);
    expect(line, "one line inside, over the block").toHaveLength(1);
    expect(line[0].spread).toBe(1);
    expect(
      near(await resolveColour(page, line[0].colour), await roleColour(page, "focus-edge")),
    ).toBe(true);

    // Focused, the veil is absent under a hover, as on a field.
    await page.mouse.move(x, y);
    await settled(page);
    expect(await root.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe("none");
  });

  test(`${theme}: an invalid slider keeps a destructive line, and its halo turns destructive on focus`, async ({
    page,
  }) => {
    await open(page, "slider/invalid", theme);
    const thumb = page.getByRole("slider", { name: "Battery reserve" });
    await expect(thumb).toHaveAttribute("aria-invalid", "true");
    const root = rootOf(thumb);
    const destructive = await roleColour(page, "destructive");
    const after = () => root.evaluate((el) => getComputedStyle(el, "::after").boxShadow);
    const [line] = shadowLayers(await after()).filter((layer) => layer.inset && layer.spread > 0);
    expect(near(await resolveColour(page, line.colour), destructive, 8)).toBe(true);

    await tabTo(page, thumb);
    const [focusLine] = shadowLayers(await after()).filter((l) => l.inset && l.spread > 0);
    expect(near(await resolveColour(page, focusLine.colour), destructive, 8)).toBe(true);
    const outer = shadowLayers(await root.evaluate((el) => getComputedStyle(el).boxShadow)).filter(
      (layer) => !layer.inset && layer.spread > 0,
    );
    expect(outer).toHaveLength(1);
    expect(outer[0].spread).toBe(3);
    const halo = await resolveColour(page, outer[0].colour);
    expect(near(halo, destructive, 8)).toBe(true);
    expect(halo[3] / 255).toBeCloseTo(0.3, 1);
  });
}

test("the handle fades where it would cross the value, and shows where it is clear", async ({
  page,
}) => {
  await open(page, "slider/settings");
  const full = await handle(page, page.getByRole("slider", { name: "Volume" }));
  expect(Number(full.opacity), "at 100% the handle is under the value").toBe(0);
  const clear = await handle(page, page.getByRole("slider", { name: "Brightness" }));
  expect(Number(clear.opacity)).toBe(1);
});

test("a press puts the value where it lands, a drag follows 1:1, and release commits once", async ({
  page,
}) => {
  await open(page, "slider/commit");
  const thumb = page.getByRole("slider", { name: "Threshold" });
  const root = rootOf(thumb);
  const committed = page.getByText(/^Committed on release:/);
  await expect(committed).toHaveText("Committed on release: 70%");

  const press = await xOf(root, 0.3);
  await page.mouse.move(press.x, press.y);
  await page.mouse.down();
  await expect(thumb).toHaveAttribute("aria-valuenow", "30");
  await expect(root).toHaveAttribute("data-dragging", "");
  await expect(thumb).toBeFocused();
  // Focused by the pointer, not the keyboard: no focus ring, but the handle grows while dragged.
  expect(await thumb.evaluate((el) => el.matches(":focus-visible"))).toBe(false);
  await settled(page);
  expect(growth((await handle(page, thumb)).scale)).toBeCloseTo(1.43, 2);

  for (const fraction of [0.45, 0.6, 0.8]) {
    const to = await xOf(root, fraction);
    await page.mouse.move(to.x, to.y, { steps: 3 });
    await expect(thumb).toHaveAttribute("aria-valuenow", String(Math.round(fraction * 20) * 5));
    // 1:1: nothing glides on its own, and the handle is under the pointer (once the frame the
    // reduced-motion base layer gives every change has passed).
    expect(await thumb.evaluate((el) => el.getAnimations().length)).toBe(0);
    await settled(page);
    const box = (await handleOf(thumb).boundingBox())!;
    expect(Math.abs(box.x + box.width / 2 - to.x)).toBeLessThanOrEqual(1);
  }
  await expect(committed).toHaveText("Committed on release: 70%");

  await page.mouse.up();
  await expect(committed).toHaveText("Committed on release: 80%");
  await expect(root).not.toHaveAttribute("data-dragging");
  await settled(page);
  expect(growth((await handle(page, thumb)).scale)).toBe(1);
});

test("a press anywhere on the 32px row is a target: its two ends set min and max", async ({
  page,
}) => {
  await open(page, "slider/overview");
  const thumb = page.getByRole("slider", { name: "Volume" });
  const root = rootOf(thumb);
  const box = (await root.boundingBox())!;
  expect(box.height).toBe(32);
  expect(await thumb.evaluate((el) => el.getBoundingClientRect().height)).toBe(32);
  expect(await root.evaluate((el) => getComputedStyle(el).cursor)).toBe("ew-resize");
  // The ends, at mid-height: a control's 10px corner (#290) takes the row's extreme corners out of
  // the hit area, as any rounded corner does, so the ends are pressed where the row is square.
  await page.mouse.click(box.x + 1, box.y + box.height / 2);
  await expect(thumb).toHaveAttribute("aria-valuenow", "0");
  await page.mouse.click(box.x + box.width - 1, box.y + box.height / 2);
  await expect(thumb).toHaveAttribute("aria-valuenow", "100");
  // And the row's top and bottom edges, away from the corners, are a target too.
  await page.mouse.click(box.x + box.width / 2, box.y + 1);
  await expect(thumb).toHaveAttribute("aria-valuenow", "50");
  await page.mouse.click(box.x + box.width / 4, box.y + box.height - 1);
  await expect(thumb).toHaveAttribute("aria-valuenow", "25");

  await open(page, "slider/vertical");
  const column = rootOf(page.getByRole("slider", { name: "Mid" }));
  const columnBox = (await column.boundingBox())!;
  expect(columnBox.width).toBe(48);
  expect(await column.evaluate((el) => getComputedStyle(el).cursor)).toBe("ns-resize");
});

test("the nearest thumb of a range moves, and stops at the other one", async ({ page }) => {
  await open(page, "slider/range");
  const [low, high] = await page.getByRole("slider").all();
  await expect(low).toHaveAccessibleName("Columns minimum");
  await expect(high).toHaveAccessibleName("Columns maximum");
  const root = rootOf(low);
  const value = root.locator('[data-slot="slider-value"]');
  await expect(value).toHaveText("4–9");

  // Columns run 1..12: a press at 2 moves the lower thumb; a drag past the upper stops one short.
  const at = (n: number) => xOf(root, (n - 1) / 11);
  const start = await at(2);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await expect(low).toHaveAttribute("aria-valuenow", "2");
  const past = await at(12);
  await page.mouse.move(past.x, past.y, { steps: 6 });
  await expect(low).toHaveAttribute("aria-valuenow", "8");
  await expect(high).toHaveAttribute("aria-valuenow", "9");
  await page.mouse.up();
  await expect(value).toHaveText("8–9");
});

test("the keys step, page and jump, and a range thumb stops at its neighbour", async ({ page }) => {
  await open(page, "slider/range");
  const [low, high] = await page.getByRole("slider").all();
  await tabTo(page, low);
  await page.keyboard.press("End");
  await expect(low).toHaveAttribute("aria-valuenow", "8");
  await page.keyboard.press("ArrowRight");
  await expect(low).toHaveAttribute("aria-valuenow", "8");
  await expect(low).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(high).toBeFocused();
  await page.keyboard.press("Home");
  await expect(high).toHaveAttribute("aria-valuenow", "9");
  await page.keyboard.press("PageUp");
  await expect(high).toHaveAttribute("aria-valuenow", "12");

  await open(page, "slider/vertical");
  const mid = page.getByRole("slider", { name: "Mid" });
  await tabTo(page, mid);
  await page.keyboard.press("ArrowUp");
  await expect(mid).toHaveAttribute("aria-valuenow", "31");
  await page.keyboard.press("Shift+ArrowDown");
  await expect(mid).toHaveAttribute("aria-valuenow", "21");
});

test("a disabled slider takes no press and no veil", async ({ page }) => {
  await open(page, "slider/disabled");
  const thumb = page.getByRole("slider", { name: "Volume" });
  const root = rootOf(thumb);
  expect(await thumb.getAttribute("tabindex")).toBeNull();
  const to = await xOf(root, 0.9);
  await page.mouse.click(to.x, to.y);
  await expect(thumb).toHaveAttribute("aria-valuenow", "40");
  expect(await root.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe("none");
  expect(await root.evaluate((el) => getComputedStyle(el).cursor)).toBe("not-allowed");
});

test.describe("touch", () => {
  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "touch is driven through the Chrome DevTools Protocol");
  });

  test("a finger waits 4px before it drags, then follows; a tap sets the value", async ({
    page,
  }) => {
    await open(page, "slider/overview");
    const thumb = page.getByRole("slider", { name: "Volume" });
    const root = rootOf(thumb);
    expect(await root.evaluate((el) => getComputedStyle(el).touchAction)).toBe("pan-y");
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });

    const start = await xOf(root, 0.2);
    await touch("touchStart", start.x, start.y);
    await expect(root).toHaveAttribute("data-held", "");
    await touch("touchMove", start.x + 3, start.y);
    // Under the slop: not a drag yet, and the value has not moved.
    await expect(thumb).toHaveAttribute("aria-valuenow", "60");
    await expect(root).not.toHaveAttribute("data-dragging");
    const along = await xOf(root, 0.4);
    for (let step = 1; step <= 4; step++) {
      await touch("touchMove", start.x + ((along.x - start.x) * step) / 4, start.y);
    }
    await expect(root).toHaveAttribute("data-dragging", "");
    await expect(thumb).toHaveAttribute("aria-valuenow", "40");
    await touch("touchEnd", along.x, along.y);
    await expect(root).not.toHaveAttribute("data-dragging");
    await expect(root).not.toHaveAttribute("data-held");

    const tap = await xOf(root, 0.9);
    await touch("touchStart", tap.x, tap.y);
    await expect(thumb).toHaveAttribute("aria-valuenow", "40");
    await touch("touchEnd", tap.x, tap.y);
    await expect(thumb).toHaveAttribute("aria-valuenow", "90");
  });

  test("a vertical swipe that starts on the slider scrolls the page and leaves the value", async ({
    page,
  }) => {
    await open(page, "slider/overview");
    await page.evaluate(() => {
      document.body.style.minHeight = "300vh";
    });
    // The pan is the compositor's, which scrolls only what a rendered frame told it is scrollable:
    // wait for the taller page to be laid out and painted before swiping.
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            new Promise<boolean>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() =>
                  resolve(document.documentElement.scrollHeight > window.innerHeight * 2),
                ),
              ),
            ),
        ),
      )
      .toBe(true);
    const thumb = page.getByRole("slider", { name: "Volume" });
    const root = rootOf(thumb);
    const cdp = await page.context().newCDPSession(page);
    const from = await xOf(root, 0.3);
    // A finger, touch by touch, as the test above drives one: the browser's own gesture detector
    // decides whether it is a pan. `Input.synthesizeScrollGesture` cannot stand in for it: on
    // Linux Chromium (CI, and the pinned Playwright image) its touch pans no page at all, not even
    // from a blank spot with no slider under it, while these touches pan from the slider and do
    // not once the slider is `touch-action: none`.
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", y: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: from.x, y }],
      });
    await touch("touchStart", from.y);
    for (let step = 1; step <= 10; step++) await touch("touchMove", from.y - 20 * step);
    await touch("touchEnd", from.y - 200);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(50);
    await expect(thumb).toHaveAttribute("aria-valuenow", "60");
    await expect(root).not.toHaveAttribute("data-dragging");
    await expect(root).not.toHaveAttribute("data-held");
  });
});

test.describe("motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("a keyboard step glides the thumb and the block 150ms on the strong ease-in-out", async ({
    page,
  }) => {
    await openDemo(page, "slider/overview");
    const thumb = page.getByRole("slider", { name: "Volume" });
    const root = rootOf(thumb);
    await tabTo(page, thumb);
    // The glide lasts 150ms, and a loaded runner can take longer than that to read it after the
    // key (WebKit in CI found none left, run 51293174115): record it when it starts instead.
    const started = thumb.evaluate(
      (el) =>
        new Promise<{ property: string; duration: unknown; easing: string | undefined }[]>(
          (resolve) => {
            el.addEventListener("transitionrun", function onRun(event) {
              if ((event as TransitionEvent).propertyName !== "transform") return;
              el.removeEventListener("transitionrun", onRun);
              resolve(
                el.getAnimations().map((animation) => {
                  const timing = animation.effect!.getTiming();
                  return {
                    property: (animation as CSSTransition).transitionProperty,
                    duration: timing.duration,
                    easing: timing.easing,
                  };
                }),
              );
            });
          },
        ),
    );
    // The listener is in place before the key is pressed.
    await thumb.evaluate(() => undefined);
    await page.keyboard.press("ArrowRight");
    await expect(thumb).toHaveAttribute("aria-valuenow", "65");
    const glides = await started;
    expect(glides).toContainEqual({
      property: "transform",
      duration: 150,
      easing: "cubic-bezier(0.77, 0, 0.175, 1)",
    });
    const block = root.locator('[data-slot="slider-range"]');
    expect(
      await block.evaluate((el) => [
        getComputedStyle(el).transitionProperty,
        getComputedStyle(el).transitionDuration,
        getComputedStyle(el).transitionTimingFunction,
      ]),
    ).toEqual(["clip-path", "0.15s", "cubic-bezier(0.77, 0, 0.175, 1)"]);
    await settled(page);
    expect(await thumb.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  });

  test("a drag moves nothing on its own: the block's clip does not transition", async ({
    page,
  }) => {
    await openDemo(page, "slider/overview");
    const thumb = page.getByRole("slider", { name: "Volume" });
    const root = rootOf(thumb);
    const from = await xOf(root, 0.2);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await expect(root).toHaveAttribute("data-dragging", "");
    const block = root.locator('[data-slot="slider-range"]');
    expect(await block.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("none");
    const to = await xOf(root, 0.7);
    await page.mouse.move(to.x, to.y, { steps: 5 });
    expect(await thumb.evaluate((el) => el.getAnimations().length)).toBe(0);
    await page.mouse.up();
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("a keyboard step moves the thumb in a frame", async ({ page }) => {
    await openDemo(page, "slider/overview");
    const thumb = page.getByRole("slider", { name: "Volume" });
    await tabTo(page, thumb);
    await page.keyboard.press("ArrowRight");
    await expect(thumb).toHaveAttribute("aria-valuenow", "65");
    expect(await thumb.evaluate((el) => el.style.transform)).toBe("");
    expect(
      await thumb.evaluate((el) =>
        el.getAnimations().filter((a) => Number(a.effect!.getTiming().duration) > 1),
      ),
    ).toHaveLength(0);
  });
});

test.describe("axe", () => {
  for (const theme of THEMES) {
    test(`${theme}: focused and mid-drag, the settings and the range pass`, async ({ page }) => {
      for (const demo of ["slider/settings", "slider/range"]) {
        await open(page, demo, theme);
        const thumb = page.getByRole("slider").first();
        await tabTo(page, thumb);
        const focused = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(
          focused.violations.map((v) => `${v.id}: ${v.help}`),
          `${demo} focused`,
        ).toEqual([]);

        const root = rootOf(thumb);
        const from = await xOf(root, 0.5);
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
        await expect(root).toHaveAttribute("data-dragging", "");
        const dragging = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        await page.mouse.up();
        expect(
          dragging.violations.map((v) => `${v.id}: ${v.help}`),
          `${demo} dragging`,
        ).toEqual([]);
      }
    });
  }
});
