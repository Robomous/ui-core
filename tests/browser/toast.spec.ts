/**
 * The Toaster's buttons in a real browser. Sonner draws a translucent black
 * `box-shadow` on a focused button, which falls under 3:1 on the card in both
 * themes (WCAG 1.4.11, 2.4.11); axe cannot measure a focus indicator, so this
 * reads the computed ring of each button after a real Tab and holds it to the
 * catalog's recipe: two opaque pixels of `ring`, at least 3:1 against the card.
 * It also holds that a toast reaches the live region, which is what announces
 * it.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

const THEMES = ["light", "dark"] as const;

const MIN_CONTRAST = 3;

/** The demo to fire, the button that fires it, and the toast's buttons in the order they are drawn. */
const TOASTS = [
  {
    demo: "toast/with-action",
    trigger: "Save changes",
    message: "Changes saved",
    buttons: ["View", "Close toast"],
  },
  {
    demo: "toast/undo",
    trigger: "Remove",
    message: "Item removed.",
    // With a cancel button the X is hidden, so there is no close button to reach.
    buttons: ["Dismiss", "Undo"],
  },
] as const;

interface Ring {
  /** Width of the ring in CSS px, 0 when the button draws none. */
  width: number;
  /** The ring's alpha: 1 is opaque. */
  alpha: number;
  /** WCAG contrast of the ring against the card's own surface. */
  contrast: number;
  /** WCAG contrast of the ring against the page behind the toast. */
  contrastOnPage: number;
  /** Every shadow the button draws, for the failure message. */
  boxShadow: string;
}

/** The ring the focused element draws and how it reads on the card, measured in the page. */
async function readFocusRing(page: Page): Promise<Ring> {
  return page.evaluate(() => {
    const button = document.activeElement as HTMLElement;
    const card = button.closest<HTMLElement>("[data-sonner-toast]")!;

    // Any CSS colour, `oklch()` and `color-mix()` included, as sRGB + alpha.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const rgba = (css: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "#000";
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return { r, g, b, a: a / 255 };
    };
    const luminance = ({ r, g, b }: { r: number; g: number; b: number }) => {
      const lin = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    };
    const contrast = (a: { r: number; g: number; b: number }, b: typeof a) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    // The first opaque background up the tree: what the toast is laid over.
    const surface = (from: HTMLElement | null) => {
      for (let el = from; el; el = el.parentElement) {
        const c = rgba(getComputedStyle(el).backgroundColor);
        if (c.a === 1) return c;
      }
      return { r: 255, g: 255, b: 255, a: 1 };
    };

    // `a 0 0 0 2px, b 0 0 0 0 …`: split at the commas outside a colour's parentheses.
    const shadows: string[] = [];
    let depth = 0;
    let start = 0;
    const value = getComputedStyle(button).boxShadow;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === "(") depth++;
      else if (value[i] === ")") depth--;
      else if (value[i] === "," && depth === 0) {
        shadows.push(value.slice(start, i).trim());
        start = i + 1;
      }
    }
    shadows.push(value.slice(start).trim());

    // The widest drawn shadow is the ring: each is `<colour> x y blur spread`.
    let ring = { width: 0, alpha: 0, color: { r: 0, g: 0, b: 0 } };
    for (const shadow of shadows) {
      const m =
        /^(.*?)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px(\s+inset)?$/.exec(
          shadow,
        );
      if (!m || m[6]) continue;
      const color = rgba(m[1]!);
      const spread = Number(m[5]);
      if (color.a > 0 && spread > ring.width) ring = { width: spread, alpha: color.a, color };
    }

    return {
      width: ring.width,
      alpha: ring.alpha,
      contrast: contrast(ring.color, rgba(getComputedStyle(card).backgroundColor)),
      contrastOnPage: contrast(ring.color, surface(card.parentElement)),
      boxShadow: value,
    };
  });
}

/**
 * Waits for the 0.01ms transitions of reduced motion, so the ring is read at its end state. A
 * scroll-driven edge fade runs on the scroll and never ends: only the document's timeline counts.
 */
async function settled(page: Page) {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          !(animation.timeline instanceof DocumentTimeline) || animation.playState !== "running",
      ),
  );
}

for (const { demo, trigger, message, buttons } of TOASTS) {
  test.describe(`${demo}`, () => {
    for (const theme of THEMES) {
      test(`announces its message and shows an opaque 2px ring on each button, in ${theme}`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: theme });
        await openDemo(page, demo);
        await expect(page.locator("html")).toHaveClass(
          theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/,
        );
        await page.getByRole("button", { name: trigger, exact: true }).click();

        // The message reaches the region that announces it.
        const region = page.getByRole("region", { name: /^Notifications/ });
        await expect(region).toHaveAttribute("aria-live", "polite");
        await expect(region.getByText(message)).toBeVisible();

        // Reach each button the way a keyboard does, from the page.
        await page.locator("body").click({ position: { x: 1, y: 1 } });
        await page.keyboard.press("Alt+KeyT");
        // Alt+T lands on the list; the toast is the first stop after it.
        await page.keyboard.press("Tab");
        const toast = page.locator("[data-sonner-toast]").first();
        await expect(toast).toBeFocused();
        // The card is a stop of its own, and its ring lies over the page, not over itself.
        await settled(page);
        const card = await readFocusRing(page);
        expect(card.width, `ring width on the card in ${theme}: ${card.boxShadow}`).toBe(2);
        expect(card.alpha, `ring opacity on the card in ${theme}`).toBe(1);
        expect(card.contrastOnPage, `card ring on the page in ${theme}`).toBeGreaterThanOrEqual(
          MIN_CONTRAST,
        );

        // Sonner puts the X first in the DOM, so which button each Tab lands on is
        // read from the page rather than assumed; every one must be reached.
        const reached: string[] = [];
        for (let i = 0; i < buttons.length; i++) {
          await page.keyboard.press("Tab");
          const focused = toast.locator(":focus");
          await expect(focused).toHaveJSProperty("tagName", "BUTTON");
          await settled(page);

          const name = (await focused.getAttribute("aria-label")) ?? (await focused.innerText());
          reached.push(name);
          const ring = await readFocusRing(page);
          const where = `${name} in ${theme}: ${ring.boxShadow}`;
          expect(ring.width, `ring width, ${where}`).toBe(2);
          expect(ring.alpha, `ring opacity, ${where}`).toBe(1);
          expect(ring.contrast, `ring on the card, ${where}`).toBeGreaterThanOrEqual(MIN_CONTRAST);
        }
        expect(reached.sort()).toEqual([...buttons].sort());
      });
    }
  });
}

// WCAG 2.4.3: sonner puts the X first in the DOM and the card paints it last, so Tab used to
// reach it before the action it is drawn after.
for (const { demo, trigger, buttons } of TOASTS) {
  test(`${demo}: Tab visits the toast's buttons in the order they are drawn`, async ({ page }) => {
    await openDemo(page, demo);
    await page.getByRole("button", { name: trigger, exact: true }).click();
    const toast = page.locator("[data-sonner-toast]").first();
    await expect(toast).toBeVisible();
    await settled(page);

    // The order the eye reads: the toast's buttons by where they are painted, left to right
    // (an LTR page). Measured in the page, so it holds whatever order the DOM is in.
    const drawn = await toast.getByRole("button").evaluateAll((nodes) =>
      nodes
        .map((node) => ({
          name: node.getAttribute("aria-label") ?? (node as HTMLElement).innerText,
          left: node.getBoundingClientRect().left,
        }))
        .sort((a, b) => a.left - b.left)
        .map(({ name }) => name),
    );
    expect(drawn).toEqual(buttons);

    // The order the keyboard walks: Alt+T lands on the list, then the card, then each button.
    await page.locator("body").click({ position: { x: 1, y: 1 } });
    await page.keyboard.press("Alt+KeyT");
    await page.keyboard.press("Tab");
    await expect(toast).toBeFocused();
    const tabbed: string[] = [];
    for (let i = 0; i < drawn.length; i++) {
      await page.keyboard.press("Tab");
      const focused = toast.locator(":focus");
      await expect(focused).toHaveJSProperty("tagName", "BUTTON");
      tabbed.push((await focused.getAttribute("aria-label")) ?? (await focused.innerText()));
    }
    expect(tabbed).toEqual(drawn);
  });
}
