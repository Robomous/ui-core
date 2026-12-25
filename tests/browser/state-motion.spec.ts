/**
 * The change of state of Checkbox, RadioGroupItem and Switch, measured in a real browser: what
 * moves, how long, and that the state never waits for it. The motion is a CSS transition on
 * `clip-path` (the tick), `scale` and `opacity` (the radio dot) and `translate` (the switch's
 * key), 150 to 180ms. The tick and the dot take the strong ease-out,
 * `cubic-bezier(0.23, 1, 0.32, 1)`; the key, which travels end to end, the strong ease-in-out,
 * `cubic-bezier(0.77, 0, 0.175, 1)` (#294). It runs after the state is set, so `aria-checked` is
 * already final when the first frame draws, and the base layer collapses it under
 * `prefers-reduced-motion`.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

const motion = (part: Locator) =>
  part.evaluate((el) => {
    const style = window.getComputedStyle(el);
    return {
      property: style.transitionProperty,
      duration: style.transitionDuration,
      easing: style.transitionTimingFunction,
    };
  });

const seconds = (value: string) => Number.parseFloat(value.split(",")[0]!);

/** Every distinct value of a comma-separated computed list: "0.18s, 0.18s" is one value, "0.18s". */
const distinct = (value: string) => [...new Set(value.split(",").map((part) => part.trim()))];

/**
 * A log of every CSS transition the page starts, kept from before the first script runs so that
 * nothing a part does while mounting is missed. `transitionrun` fires when a transition is created,
 * whatever the frame rate or the load of the machine, so a test reads the log instead of sampling
 * animations that may already have ended, or not yet begun.
 */
type Started = { slot: string | null; parent: string | null; property: string };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const log: Started[] = [];
    (window as unknown as { __transitions: Started[] }).__transitions = log;
    document.addEventListener(
      "transitionrun",
      (event) => {
        const el = event.target as HTMLElement;
        log.push({
          slot: el.dataset.slot ?? null,
          parent: el.parentElement?.dataset.slot ?? null,
          property: event.propertyName,
        });
      },
      true,
    );
  });
});

const started = (page: Page) =>
  page.evaluate(() => (window as unknown as { __transitions: Started[] }).__transitions);

/** The properties transitioned so far on the part, named by its own `data-slot` or its parent's. */
async function startedOn(page: Page, part: { slot?: string; parent?: string }) {
  return (await started(page))
    .filter((t) => (part.slot ? t.slot === part.slot : t.parent === part.parent && !t.slot))
    .map((t) => t.property);
}

test.describe("motion allowed", () => {
  test.use({ reducedMotion: "no-preference" });

  test("nothing animates when a checked control is first drawn", async ({ page }) => {
    const ours = /^(checkbox|radio-group-(item|circle|indicator)|switch)/;
    for (const demo of ["checkbox/overview", "switch/overview", "radio-group/default"]) {
      await openDemo(page, demo);
      // Two frames: a transition the mount started would have been created by now.
      await settled(page);
      const log = await started(page);
      expect(
        log.filter((t) => ours.test(t.slot ?? "") || ours.test(t.parent ?? "")),
        `${demo}: a control that mounts checked does not play its change of state`,
      ).toEqual([]);
    }
  });

  test("a check is revealed in 150ms on the strong ease-out, and removed on the same frame", async ({
    page,
  }) => {
    await openDemo(page, "checkbox/overview");
    const box = page.getByRole("checkbox", { name: "Send me product updates" });
    const tick = box.locator('[data-slot="checkbox-indicator"]');

    await box.click();
    // The state is final before the first frame of the reveal.
    await expect(box).toHaveAttribute("aria-checked", "true");
    expect(await motion(tick)).toEqual({
      property: "clip-path",
      duration: "0.15s",
      easing: EASE_OUT,
    });
    await expect
      .poll(() => startedOn(page, { slot: "checkbox-indicator" }), "the tick is drawing in")
      .toEqual(["clip-path"]);
    await settled(page);

    await box.click();
    await expect(box).toHaveAttribute("aria-checked", "false");
    expect((await motion(tick)).property, "unchecking has no transition").toBe("none");
    await settled(page);
    expect(
      await startedOn(page, { slot: "checkbox-indicator" }),
      "unchecking starts no transition",
    ).toEqual(["clip-path"]);
  });

  test("the radio dot scales in from 0.6 with opacity, and is gone at once when another is chosen", async ({
    page,
  }) => {
    await openDemo(page, "radio-group/default");
    const express = page.getByRole("radio", { name: "Express" });
    const dot = express.locator('[data-slot="radio-group-indicator"] > span');

    const rest = await dot.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { opacity: style.opacity, scale: style.scale };
    });
    expect(rest, "unchecked, the dot sits at 0.6 and invisible").toEqual({
      opacity: "0",
      scale: "0.6",
    });

    await express.click();
    await expect(express).toBeChecked();
    expect(await motion(dot)).toEqual({
      property: "scale, opacity",
      duration: "0.15s",
      easing: EASE_OUT,
    });
    await expect
      .poll(
        async () => (await startedOn(page, { parent: "radio-group-indicator" })).sort(),
        "the dot is scaling in",
      )
      .toEqual(["opacity", "scale"]);
    await settled(page);
    expect(await dot.evaluate((el) => window.getComputedStyle(el).opacity)).toBe("1");

    const standard = page.getByRole("radio", { name: "Standard" });
    await standard.click();
    const left = page.getByRole("radio", { name: "Express" }).locator("span > span");
    expect(seconds((await motion(left.first())).duration), "the dot leaves at once").toBe(0);
  });

  test("the switch's key slides in 180ms each way on the strong ease-in-out", async ({ page }) => {
    await openDemo(page, "switch/overview");
    const toggle = page.getByRole("switch", { name: "Weekly digest" });
    const thumb = toggle.locator('[data-slot="switch-thumb"]');

    await toggle.click();
    await expect(toggle).toBeChecked();
    const on = await motion(thumb);
    expect(on.property).toContain("translate");
    expect(on.easing).toBe(EASE_IN_OUT);
    expect(distinct(on.duration), "the key slides out in 180ms").toEqual(["0.18s"]);
    await expect
      .poll(() => startedOn(page, { slot: "switch-thumb" }), "the thumb is sliding")
      .toContain("translate");
    await settled(page);

    await toggle.click();
    await expect(toggle).not.toBeChecked();
    const off = await motion(thumb);
    expect(off.easing).toBe(EASE_IN_OUT);
    expect(distinct(off.duration), "and back in 180ms").toEqual(["0.18s"]);
    await settled(page);
    expect(
      (await startedOn(page, { slot: "switch-thumb" })).filter((p) => p === "translate"),
      "each way is one slide",
    ).toHaveLength(2);
  });

  test("a keyboard toggle is final the moment the key is pressed", async ({ page }) => {
    await openDemo(page, "switch/overview");
    const toggle = page.getByRole("switch", { name: "Weekly digest" });
    await toggle.focus();
    await page.keyboard.press("Space");
    // No wait for the slide: the state a screen reader reads is already the new one.
    expect(await toggle.getAttribute("aria-checked")).toBe("true");
    await page.keyboard.press("Space");
    expect(await toggle.getAttribute("aria-checked")).toBe("false");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  async function collapsed(page: Page, part: Locator) {
    await expect
      .poll(async () => seconds((await motion(part)).duration))
      .toBeLessThanOrEqual(0.0001);
    await settled(page);
  }

  test("the tick, the dot and the thumb change state in a frame", async ({ page }) => {
    await openDemo(page, "checkbox/overview");
    const box = page.getByRole("checkbox", { name: "Send me product updates" });
    await box.click();
    await expect(box).toHaveAttribute("aria-checked", "true");
    await collapsed(page, box.locator('[data-slot="checkbox-indicator"]'));

    await openDemo(page, "radio-group/default");
    const express = page.getByRole("radio", { name: "Express" });
    await express.click();
    await collapsed(page, express.locator('[data-slot="radio-group-indicator"] > span'));

    await openDemo(page, "switch/overview");
    const toggle = page.getByRole("switch", { name: "Weekly digest" });
    await toggle.click();
    await collapsed(page, toggle.locator('[data-slot="switch-thumb"]'));
  });
});
