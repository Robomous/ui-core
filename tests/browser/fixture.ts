import { expect, type Page } from "@playwright/test";

/**
 * Opens one demo's fixture page and waits until the demo has rendered and every
 * island has hydrated: `DemoHost` marks `<body data-demo-ready>` once its demo
 * is on the page, and Astro drops the `ssr` attribute from an island (the
 * Toaster) once it has hydrated.
 */
export async function openDemo(page: Page, demo: string): Promise<void> {
  await page.goto(`/test/${demo}/`);
  await expect(page.locator("body")).toHaveAttribute("data-demo-ready", demo);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

/** Whether the focused element is inside the element the locator names. */
export async function focusIsWithin(page: Page, selector: string): Promise<boolean> {
  return page.evaluate(
    (css) => document.querySelector(css)?.contains(document.activeElement) ?? false,
    selector,
  );
}

/**
 * Resolves once the page has rendered the frame after the last interaction and every finite CSS
 * transition and animation running on it has finished. Use it instead of a fixed wait before reading a
 * computed style that a transition drives: it waits for the state, not for a guess at its length.
 */
export async function settled(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    // An endless animation (a spinner) never finishes; a cancelled one rejects. Neither is pending.
    // A scroll-driven one (an edge fade, `scroll-fade*`) runs on the scroll, not on time, and
    // finishes only at the end of it, so only animations on the document's timeline are awaited.
    await Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.timeline instanceof DocumentTimeline)
        .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
        .map((animation) => animation.finished.catch(() => undefined)),
    );
  });
}

/** One layer of a computed `box-shadow`. */
export interface ShadowLayer {
  colour: string;
  blur: number;
  spread: number;
  inset: boolean;
}

/** The layers of a computed `box-shadow`, split on the top-level commas. */
export function shadowLayers(boxShadow: string): ShadowLayer[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < boxShadow.length; i++) {
    if (boxShadow[i] === "(") depth++;
    else if (boxShadow[i] === ")") depth--;
    else if (boxShadow[i] === "," && depth === 0) {
      parts.push(boxShadow.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(boxShadow.slice(start).trim());
  return parts.flatMap((part) => {
    const match = part.match(
      /^(.*?)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px(\s+inset)?$/,
    );
    if (!match) return [];
    return [
      { colour: match[1], blur: Number(match[4]), spread: Number(match[5]), inset: !!match[6] },
    ];
  });
}

/** What the page computes a colour to, `[r, g, b, a]` in sRGB 0..255: `oklch()` and `var()` included. */
export async function resolveColour(
  page: Page,
  css: string,
): Promise<[number, number, number, number]> {
  return page.evaluate((value) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.fillStyle = "#000";
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a] as [number, number, number, number];
  }, css);
}

/** The colour of a role (`input`, `ring-soft`, `destructive`) as the page resolves it. */
export async function roleColour(
  page: Page,
  role: string,
): Promise<[number, number, number, number]> {
  const value = await page.evaluate(
    (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
    `--${role}`,
  );
  return resolveColour(page, value);
}
