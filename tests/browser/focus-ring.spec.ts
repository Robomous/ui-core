/**
 * The focus indicator (WCAG 1.4.11, 2.4.7), measured where it is drawn. Each
 * target is reached the way a keyboard reaches it, by Tab, and the ring is read
 * from the element that paints it: the `box-shadow` the browser computed. It
 * must be one opaque band, 2px wide, of at least 3:1 against what is behind it
 * (the nearest surface up the tree, composited when it has alpha), in the light
 * and the dark theme. The recipe is the `focus-ring` utility in `styles.css`;
 * `tests/theme/tokens.test.ts` holds the role against every surface, and this
 * holds the whole chain in a real browser: the utility compiled, applied by the
 * component and not overridden by anything else on the part.
 *
 * Reduced motion is emulated so the 150ms colour transition a control carries
 * has finished by the time the ring is read.
 */
import { expect, test, type Page } from "@playwright/test";

import { contrast, type Rgb } from "../theme/contrast";
import { openDemo } from "./fixture";

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

interface Target {
  name: string;
  demo: string;
  /** The part Tab lands on. */
  focus: string;
  /** The part that draws the ring, when it is not the focused one. */
  ring?: { inside: string } | { closest: string };
}

const TARGETS: Target[] = [
  { name: "Button", demo: "button/overview", focus: '[data-slot="button"]' },
  {
    name: "Button destructive",
    demo: "button/variants",
    focus: '[data-slot="button"][data-variant="destructive"]',
  },
  { name: "Input", demo: "input/overview", focus: '[data-slot="input"]' },
  { name: "Textarea", demo: "textarea/overview", focus: '[data-slot="textarea"]' },
  {
    name: "InputGroup",
    demo: "input-group/overview",
    focus: '[data-slot="input-group-control"]',
    ring: { closest: '[data-slot="input-group"]' },
  },
  {
    name: "Checkbox",
    demo: "checkbox/overview",
    focus: '[data-slot="checkbox"]',
    ring: { inside: '[data-slot="checkbox-box"]' },
  },
  {
    name: "Switch",
    demo: "switch/overview",
    focus: '[data-slot="switch"]',
    ring: { inside: '[data-slot="switch-track"]' },
  },
  {
    name: "RadioGroupItem",
    demo: "radio-group/overview",
    focus: '[data-slot="radio-group-item"]',
    ring: { inside: '[data-slot="radio-group-circle"]' },
  },
  { name: "SelectTrigger", demo: "select/overview", focus: '[data-slot="select-trigger"]' },
  { name: "Slider thumb", demo: "slider/overview", focus: '[data-slot="slider-thumb"]' },
  { name: "Toggle", demo: "toggle/overview", focus: '[data-slot="toggle"]' },
  {
    name: "ToggleGroupItem",
    demo: "toggle-group/overview",
    focus: '[data-slot="toggle-group-item"]',
  },
  { name: "TabsTrigger", demo: "tabs/overview", focus: '[data-slot="tabs-trigger"]' },
  {
    name: "AccordionTrigger",
    demo: "accordion/overview",
    focus: '[data-slot="accordion-trigger"]',
  },
  { name: "BreadcrumbLink", demo: "breadcrumb/overview", focus: '[data-slot="breadcrumb-link"]' },
  {
    name: "AttachmentTrigger",
    demo: "attachment/trigger",
    focus: '[data-slot="attachment-trigger"]',
    ring: { closest: '[data-slot="attachment"]' },
  },
  {
    name: "SidebarMenuButton",
    demo: "sidebar/anatomy",
    focus: '[data-slot="sidebar-menu-button"]',
  },
  // An invalid control wears a destructive ring at rest; focus must replace it with the ring.
  {
    name: "Input, invalid",
    demo: "input/invalid",
    focus: '[data-slot="input"][aria-invalid="true"]',
  },
  {
    name: "Textarea, invalid",
    demo: "textarea/invalid",
    focus: '[data-slot="textarea"][aria-invalid="true"]',
  },
  {
    name: "Checkbox, invalid",
    demo: "checkbox/invalid",
    focus: '[data-slot="checkbox"][aria-invalid="true"]',
    ring: { inside: '[data-slot="checkbox-box"]' },
  },
  {
    name: "Switch, invalid",
    demo: "switch/invalid",
    focus: '[data-slot="switch"][aria-invalid="true"]',
    ring: { inside: '[data-slot="switch-track"]' },
  },
  {
    name: "RadioGroupItem, invalid",
    demo: "radio-group/invalid",
    focus: '[data-slot="radio-group-item"][aria-invalid="true"]',
    ring: { inside: '[data-slot="radio-group-circle"]' },
  },
];

interface Layer {
  colour: string;
  inset: boolean;
  spread: number;
  blur: number;
}

/** The shadow layers the browser computed, split on the top-level commas. */
function layers(boxShadow: string): Layer[] {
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

interface Measured {
  boxShadow: string;
  /** What is behind it: the surfaces up the tree composited, sRGB 0..255. */
  behind: [number, number, number];
}

/** Tab until `focus` is the active element, then read the ring off the part that paints it. */
async function tabTo(page: Page, target: Target): Promise<Measured> {
  const focused = (selector: string) =>
    page.evaluate((css) => document.activeElement?.matches(css) ?? false, selector);
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  for (let i = 0; i < 80 && !(await focused(target.focus)); i++) await page.keyboard.press("Tab");
  expect(await focused(target.focus), `${target.name}: Tab never reached ${target.focus}`).toBe(
    true,
  );
  return page.evaluate(async (ringAt) => {
    const active = document.activeElement as HTMLElement;
    const painter =
      (ringAt && "inside" in ringAt
        ? active.querySelector<HTMLElement>(ringAt.inside)
        : ringAt && "closest" in ringAt
          ? active.closest<HTMLElement>(ringAt.closest)
          : active) ?? active;
    // Read the ring once its transition has ended, however long a loaded machine takes; a fixed
    // wait could catch it mid-transition, still translucent.
    await Promise.allSettled(painter.getAnimations().map((animation) => animation.finished));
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

    const boxShadow = getComputedStyle(painter).boxShadow;

    // The surfaces behind the ring, outermost first, composited over white.
    const stack: [number, number, number, number][] = [];
    for (let el = painter.parentElement; el; el = el.parentElement) {
      const colour = toRgba(getComputedStyle(el).backgroundColor);
      if (colour[3] > 0) stack.push(colour);
      if (colour[3] === 255) break;
    }
    let behind: [number, number, number] = [255, 255, 255];
    for (const [r, g, b, a] of stack.reverse()) {
      const alpha = a / 255;
      behind = [
        r * alpha + behind[0] * (1 - alpha),
        g * alpha + behind[1] * (1 - alpha),
        b * alpha + behind[2] * (1 - alpha),
      ];
    }
    return { boxShadow, behind };
  }, target.ring ?? null);
}

/** Resolve a shadow layer's colour string to RGBA in the page, where colour spaces are understood. */
async function resolveColour(page: Page, css: string): Promise<[number, number, number, number]> {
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

async function openInTheme(page: Page, demo: string, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await openDemo(page, demo);
  await expect(page.locator("html")).toHaveClass(theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/);
}

const rgb01 = (c: ArrayLike<number>): Rgb => [c[0] / 255, c[1] / 255, c[2] / 255];

test.describe("focus ring", () => {
  for (const target of TARGETS) {
    for (const theme of THEMES) {
      test(`${target.name} in ${theme}: an opaque 2px ring, 3:1 against its surface`, async ({
        page,
      }) => {
        await openInTheme(page, target.demo, theme);
        const measured = await tabTo(page, target);

        const drawn = layers(measured.boxShadow).filter(
          (layer) => layer.spread > 0 && layer.blur === 0,
        );
        expect(
          drawn,
          `${target.name} draws no ring: box-shadow is ${measured.boxShadow}`,
        ).toHaveLength(1);
        const [ring] = drawn;
        expect(ring.spread, "the ring is 2px").toBe(2);

        const colour = await resolveColour(page, ring.colour);
        expect(colour[3], `the ring is opaque: ${ring.colour}`).toBe(255);

        const ratio = contrast(rgb01(colour), rgb01(measured.behind));
        expect(
          ratio,
          `${target.name}, ${theme}: ring ${ring.colour} on rgb(${measured.behind.map(Math.round)}) is ${ratio.toFixed(2)}:1`,
        ).toBeGreaterThanOrEqual(3);
      });
    }
  }
});

test.describe("focus ring, where it must not show or must stand apart", () => {
  const shadowOf = (page: Page, selector: string, nth = 0) =>
    page
      .locator(selector)
      .nth(nth)
      .evaluate((el) => getComputedStyle(el).boxShadow);

  test("AttachmentTrigger: a mouse click draws no ring", async ({ page }) => {
    await openInTheme(page, "attachment/trigger", "light");
    // The click selects the card, and the demo marks the selection with a 1px ring of its own;
    // the focus ring is 2px, so that is the one that must be absent.
    await page.locator('[data-slot="attachment-trigger"]').nth(1).click();
    await page.waitForTimeout(100);
    const rings = layers(await shadowOf(page, '[data-slot="attachment"]', 1)).filter(
      (layer) => layer.spread === 2,
    );
    expect(rings, "no focus ring after a pointer click").toEqual([]);
  });

  test("Slider thumb: focus looks different from hover", async ({ page }) => {
    await openInTheme(page, "slider/overview", "light");
    const thumb = '[data-slot="slider-thumb"]';
    await page.locator(thumb).first().hover();
    await page.waitForTimeout(100);
    const [hover] = layers(await shadowOf(page, thumb)).filter((layer) => layer.spread > 0);
    expect(hover, "hover draws a ring").toBeDefined();
    expect(
      (await resolveColour(page, hover.colour))[3],
      "the hover ring is translucent",
    ).toBeLessThan(255);

    await page.mouse.move(0, 0);
    await tabTo(page, { name: "Slider thumb", demo: "slider/overview", focus: thumb });
    const [focus] = layers(await shadowOf(page, thumb)).filter((layer) => layer.spread > 0);
    expect((await resolveColour(page, focus.colour))[3], "the focus ring is opaque").toBe(255);
  });
});
