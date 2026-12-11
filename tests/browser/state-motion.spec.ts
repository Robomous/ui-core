/**
 * The change of state of Checkbox, RadioGroupItem and Switch, measured in a real browser: what
 * moves, how long, and that the state never waits for it. The motion is a CSS transition on
 * `clip-path` (the tick), `scale` and `opacity` (the radio dot) and `transform` (the switch
 * thumb), 150 to 180ms on `cubic-bezier(0.23, 1, 0.32, 1)`. It runs after the state is set, so
 * `aria-checked` is already final when the first frame draws, and the base layer collapses it
 * under `prefers-reduced-motion`.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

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

/** CSS transitions running right now on `part`. */
const running = (part: Locator) =>
  part.evaluate((el) => el.getAnimations().filter((a) => a.playState === "running").length);

test.describe("motion allowed", () => {
  test.use({ reducedMotion: "no-preference" });

  test("nothing animates when a checked control is first drawn", async ({ page }) => {
    for (const demo of ["checkbox/overview", "switch/overview", "radio-group/default"]) {
      await openDemo(page, demo);
      expect(
        await page.evaluate(() => document.getAnimations().length),
        `${demo}: a control that mounts checked does not play its change of state`,
      ).toBe(0);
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
    expect(await running(tick), "the tick is drawing in").toBeGreaterThan(0);
    await settled(page);

    await box.click();
    await expect(box).toHaveAttribute("aria-checked", "false");
    expect((await motion(tick)).property, "unchecking has no transition").toBe("none");
    expect(await running(tick)).toBe(0);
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
    expect(await running(dot), "the dot is scaling in").toBeGreaterThan(0);
    await settled(page);
    expect(await dot.evaluate((el) => window.getComputedStyle(el).opacity)).toBe("1");

    const standard = page.getByRole("radio", { name: "Standard" });
    await standard.click();
    const left = page.getByRole("radio", { name: "Express" }).locator("span > span");
    expect(seconds((await motion(left.first())).duration), "the dot leaves at once").toBe(0);
  });

  test("the switch thumb slides under 200ms on the strong ease-out, back a little faster", async ({
    page,
  }) => {
    await openDemo(page, "switch/overview");
    const toggle = page.getByRole("switch", { name: "Weekly digest" });
    const thumb = toggle.locator('[data-slot="switch-thumb"]');

    await toggle.click();
    await expect(toggle).toBeChecked();
    const on = await motion(thumb);
    expect(on.property).toContain("translate");
    expect(on.easing).toBe(EASE_OUT);
    expect(seconds(on.duration)).toBeLessThan(0.2);
    expect(await running(thumb), "the thumb is sliding").toBeGreaterThan(0);
    await settled(page);

    await toggle.click();
    await expect(toggle).not.toBeChecked();
    const off = await motion(thumb);
    expect(seconds(off.duration)).toBeLessThanOrEqual(seconds(on.duration));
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
