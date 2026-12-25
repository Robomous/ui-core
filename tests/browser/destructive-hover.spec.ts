/**
 * The destructive Button's text against its own surface (WCAG 1.4.3), at rest
 * and under the pointer, in the light and the dark theme. Since #298 the
 * surface is a tint of the role (`/10`, `/20` in dark) and the ink the role
 * itself; the hover deepens the tint (`/20`, `/30` in dark). It is measured
 * where it is drawn, in a real browser, once the transition has ended: the ink
 * the browser computed over the surface it computed, composited on whatever is
 * behind the button. `tests/theme/tokens.test.ts` holds the same pairs from the
 * stylesheet and the components' classes; this holds the whole chain, the
 * utilities compiled and nothing overriding them on the part. The light hover
 * reads under 4.5:1 by the maintainer's decision (#298): it is held at its floor
 * in `tests/theme/contrast-exceptions.ts`, and every other state keeps 4.5:1.
 */
import { expect, test, type Page } from "@playwright/test";

import { contrast, type Rgb } from "../theme/contrast";
import { exceptionNote, minimumFor, type ContrastExceptionId } from "../theme/contrast-exceptions";
import { openDemo } from "./fixture";

const THEMES = ["light", "dark"] as const;
const DESTRUCTIVE = '[data-slot="button"][data-variant="destructive"]';
/** The light hover reads under 4.5:1 by the maintainer's decision (#298), held at its floor. */
const HOVER_EXCEPTION: Record<(typeof THEMES)[number], ContrastExceptionId | undefined> = {
  light: "destructive-button-hover-light",
  dark: undefined,
};

interface Measured {
  ink: Rgb;
  /** The button's own surface composited over what is behind it. */
  surface: Rgb;
}

/** Read the button's ink and surface once its transitions have ended. */
async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async (selector) => {
    const button = document.querySelector<HTMLElement>(selector)!;
    // Hover starts a transition on the next frame; wait for it, however long a loaded machine takes.
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    await Promise.allSettled(button.getAnimations().map((animation) => animation.finished));
    await new Promise(requestAnimationFrame);

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    const toRgba = (css: string): [number, number, number, number] => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = "#000";
      context.fillStyle = css;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a];
    };

    // Surfaces from the nearest opaque ancestor out to the button, composited over white.
    const stack: [number, number, number, number][] = [];
    for (let el: HTMLElement | null = button; el; el = el.parentElement) {
      const colour = toRgba(getComputedStyle(el).backgroundColor);
      if (colour[3] > 0) stack.push(colour);
      if (colour[3] === 255) break;
    }
    let surface: [number, number, number] = [255, 255, 255];
    for (const [r, g, b, a] of stack.reverse()) {
      const alpha = a / 255;
      surface = [
        r * alpha + surface[0] * (1 - alpha),
        g * alpha + surface[1] * (1 - alpha),
        b * alpha + surface[2] * (1 - alpha),
      ];
    }
    const [r, g, b, a] = toRgba(getComputedStyle(button).color);
    if (a !== 255) throw new Error(`the ink is translucent: alpha ${a}`);
    return { ink: [r / 255, g / 255, b / 255], surface: surface.map((c) => c / 255) };
  }, DESTRUCTIVE) as Promise<Measured>;
}

test.describe("destructive Button text contrast", () => {
  for (const theme of THEMES) {
    const hoverMinimum = minimumFor(HOVER_EXCEPTION[theme]);
    test(`reads 4.5:1 at rest and ${hoverMinimum}:1 on hover in ${theme}${exceptionNote(HOVER_EXCEPTION[theme])}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      await openDemo(page, "button/variants");
      await expect(page.locator("html")).toHaveClass(
        theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/,
      );
      const button = page.locator(DESTRUCTIVE);

      await page.mouse.move(0, 0);
      const rest = await measure(page);
      const restRatio = contrast(rest.ink, rest.surface);
      test.info().annotations.push({ type: "contrast", description: `${theme} rest ${restRatio}` });
      expect(restRatio, `${theme}, at rest`).toBeGreaterThanOrEqual(minimumFor());

      await button.hover();
      const hovered = await measure(page);
      expect(
        hovered.surface,
        `${theme}: hovering the button did not change its surface`,
      ).not.toEqual(rest.surface);
      const hoveredRatio = contrast(hovered.ink, hovered.surface);
      test
        .info()
        .annotations.push({ type: "contrast", description: `${theme} hover ${hoveredRatio}` });
      expect(hoveredRatio, `${theme}, hovered`).toBeGreaterThanOrEqual(hoverMinimum);
    });
  }
});
