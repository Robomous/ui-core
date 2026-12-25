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
import { openDemo, settled } from "./fixture";

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

interface Target {
  name: string;
  demo: string;
  /** The part Tab lands on. */
  focus: string;
  /** The part that draws the ring, when it is not the focused one. */
  ring?: { inside: string } | { closest: string };
  /**
   * A part that darkens its own border and wears the soft focus (`focus-ring-soft`): a 3px ring
   * at 30% of `--ring-soft`, or of `--destructive` when the control is invalid. A selection
   * control (Checkbox, Radio, Switch) wears it in the selection blue
   * (`focus-ring-selection`): its edge turns `--selection` and the ring is `--selection` at 30%,
   * 34% in dark. A text field (`"field"`) wears the field focus (`focus-ring-field`, #270 and #278):
   * `--focus-edge` and a ring of `--focus-halo`, which are the same 3px at 30% of `--ring-soft` as
   * the soft focus; invalid, it is `"destructive"`. The rest wear the opaque 2px `focus-ring`.
   */
  soft?: "neutral" | "destructive" | "selection" | "field";
  /**
   * The opt-in `filled` InputGroup (#264): it has no border to darken, so its border stays at 0px,
   * and the 3px ring is drawn with a 1px inset line of the same role around the whole piece. Every
   * other field has a border and draws no inner line (#278).
   */
  filled?: true;
  /**
   * Shares of the role a part sets for itself instead of the soft focus's: the destructive Button
   * (#298) wears `--destructive` at 20% for its ring (40% in dark) and at 40% for its edge.
   */
  shares?: { ring: Record<Theme, number>; border: Record<Theme, number> };
}

const TARGETS: Target[] = [
  { name: "Button", demo: "button/overview", focus: '[data-slot="button"]', soft: "neutral" },
  {
    name: "Button destructive",
    demo: "button/variants",
    focus: '[data-slot="button"][data-variant="destructive"]',
    soft: "destructive",
    shares: { ring: { light: 0.2, dark: 0.4 }, border: { light: 0.4, dark: 0.4 } },
  },
  { name: "Input", demo: "input/overview", focus: '[data-slot="input"]', soft: "field" },
  {
    name: "Textarea",
    demo: "textarea/overview",
    focus: '[data-slot="textarea"]',
    soft: "field",
  },
  {
    name: "InputGroup",
    demo: "input-group/overview",
    focus: '[data-slot="input-group-control"]',
    ring: { closest: '[data-slot="input-group"]' },
    soft: "field",
  },
  {
    name: "InputGroup, filled",
    demo: "input-group/filled",
    focus: '[data-slot="input-group-control"]',
    ring: { closest: '[data-slot="input-group"]' },
    soft: "field",
    filled: true,
  },
  {
    name: "ButtonGroup with an Input",
    demo: "button-group/text-input",
    focus: '[data-slot="input"]',
    ring: { closest: '[data-slot="button-group"]' },
    soft: "field",
  },
  // The fields built on InputGroup are outlined too: the field focus on a border.
  {
    name: "SearchInput",
    demo: "search-input/overview",
    focus: '[data-slot="input-group-control"]',
    ring: { closest: '[data-slot="search-input"]' },
    soft: "field",
  },
  {
    name: "NumberStepper",
    demo: "number-stepper/overview",
    focus: '[data-slot="number-stepper-input"]',
    ring: { closest: '[role="group"]' },
    soft: "field",
  },
  {
    name: "Combobox input",
    demo: "combobox/overview",
    focus: '[role="combobox"]',
    ring: { closest: '[role="group"]' },
    soft: "field",
  },
  // A Composer is a Textarea with its actions inside (#273): the outline group wears the field focus
  // for a textarea that keeps its own slot.
  {
    name: "Composer",
    demo: "composer/overview",
    focus: '[data-slot="composer-textarea"]',
    ring: { closest: '[data-slot="composer"]' },
    soft: "field",
  },
  {
    name: "Checkbox",
    demo: "checkbox/overview",
    focus: '[data-slot="checkbox"]',
    ring: { inside: '[data-slot="checkbox-box"]' },
    soft: "selection",
  },
  {
    name: "Switch",
    demo: "switch/overview",
    focus: '[data-slot="switch"]',
    ring: { inside: '[data-slot="switch-track"]' },
    soft: "selection",
  },
  {
    name: "RadioGroupItem",
    demo: "radio-group/overview",
    focus: '[data-slot="radio-group-item"]',
    ring: { inside: '[data-slot="radio-group-circle"]' },
    soft: "selection",
  },
  {
    name: "SelectTrigger",
    demo: "select/overview",
    focus: '[data-slot="select-trigger"]',
    soft: "neutral",
  },
  // The Slider wears the field focus on its root, the line on the root's ::after: slider.spec.ts.
  // The handle's box is an invisible 24px target; the ring is drawn around the 2px line inside it.
  {
    name: "ResizeHandle",
    demo: "resize-handle/overview",
    focus: '[data-slot="resize-handle"]',
    ring: { inside: '[data-slot="resize-handle-line"]' },
  },
  { name: "Toggle", demo: "toggle/overview", focus: '[data-slot="toggle"]', soft: "neutral" },
  {
    name: "ToggleGroupItem",
    demo: "toggle-group/overview",
    focus: '[data-slot="toggle-group-item"]',
    soft: "neutral",
  },
  // The line variant is an underlined row with no border of its own, so it keeps the opaque ring.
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
  // An invalid field draws no ring at rest and keeps its destructive border; on focus the soft
  // ring is destructive too, never the neutral one on top of a red border.
  {
    name: "Input, invalid",
    demo: "input/invalid",
    focus: '[data-slot="input"][aria-invalid="true"]',
    soft: "destructive",
  },
  {
    name: "Textarea, invalid",
    demo: "textarea/invalid",
    focus: '[data-slot="textarea"][aria-invalid="true"]',
    soft: "destructive",
  },
  {
    name: "InputGroup, invalid",
    demo: "input-group/states",
    focus: '[data-slot="input-group-control"][aria-invalid="true"]',
    ring: { closest: '[data-slot="input-group"]' },
    soft: "destructive",
  },
  {
    name: "ButtonGroup with an Input, invalid",
    demo: "button-group/input-states",
    focus: '[data-slot="input"][aria-invalid="true"]',
    ring: { closest: '[data-slot="button-group"]' },
    soft: "destructive",
  },
  {
    name: "NumberStepper, invalid",
    demo: "number-stepper/invalid",
    focus: '[data-slot="number-stepper-input"][aria-invalid="true"]',
    ring: { closest: '[role="group"]' },
    soft: "destructive",
  },
  {
    name: "InputGroup filled, invalid",
    demo: "input-group/filled",
    focus: '[data-slot="input-group-control"][aria-invalid="true"]',
    ring: { closest: '[data-slot="input-group"]' },
    soft: "destructive",
    filled: true,
  },
  // An invalid checkbox, switch or radio keeps its destructive edge on focus, and its glow turns
  // destructive too, as an invalid field's does: never a blue glow around a red edge.
  {
    name: "Checkbox, invalid",
    demo: "checkbox/invalid",
    focus: '[data-slot="checkbox"][aria-invalid="true"]',
    ring: { inside: '[data-slot="checkbox-box"]' },
    soft: "destructive",
  },
  {
    name: "Switch, invalid",
    demo: "switch/invalid",
    focus: '[data-slot="switch"][aria-invalid="true"]',
    ring: { inside: '[data-slot="switch-track"]' },
    soft: "destructive",
  },
  {
    name: "RadioGroupItem, invalid",
    demo: "radio-group/invalid",
    focus: '[data-slot="radio-group-item"][aria-invalid="true"]',
    ring: { inside: '[data-slot="radio-group-circle"]' },
    soft: "destructive",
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
  /** The border colour of the part that paints the ring. */
  borderColor: string;
  /** Its border width. */
  borderWidth: string;
  /** Its fill: on a checked selection control the edge is the fill. */
  fill: string;
  /** Whether the focused control is checked (`aria-checked="true"`). */
  checked: boolean;
  /** What is behind it: the surfaces up the tree composited, sRGB 0..255. */
  behind: [number, number, number];
}

/** Tab until `focus` is the active element, then read the ring off the part that paints it. */
async function tabTo(page: Page, target: Target): Promise<Measured> {
  const focused = (selector: string) =>
    page.evaluate((css) => document.activeElement?.matches(css) ?? false, selector);
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  // Firefox starts Tab from the caret the click leaves in the nearest text, and again from it
  // after the end of the page, so a part that sits before that text is never reached. Drop it.
  await page.evaluate(() => getSelection()?.removeAllRanges());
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
    const borderColor = getComputedStyle(painter).borderTopColor;
    const borderWidth = getComputedStyle(painter).borderTopWidth;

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
    const fill = getComputedStyle(painter).backgroundColor;
    const checked = active.getAttribute("aria-checked") === "true";
    return { boxShadow, borderColor, borderWidth, fill, checked, behind };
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

/** A colour as the page resolves it, so `var()` and `oklch()` both come back as sRGB. */
async function roleColour(page: Page, role: string): Promise<[number, number, number, number]> {
  const value = await page.evaluate(
    (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
    `--${role}`,
  );
  return resolveColour(page, value);
}

const near = (a: ArrayLike<number>, b: ArrayLike<number>, tolerance = 6) =>
  [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tolerance);

/** The same colour with its alpha: `--focus-edge` and `--focus-halo` are translucent in dark. */
const nearRgba = (a: ArrayLike<number>, b: ArrayLike<number>, tolerance = 6) =>
  near(a, b, tolerance) && Math.abs(a[3] - b[3]) <= 8;

test.describe("focus ring", () => {
  for (const target of TARGETS.filter((t) => !t.soft)) {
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

/**
 * The soft focus (`focus-ring-soft`): a 3px ring at 30% of `--ring-soft`, or of `--destructive`
 * on an invalid field, and a border that has taken the same role. The destructive Button keeps the
 * width and sets its own shares of `--destructive` (#298): 20% for the ring (40% in dark) and 40%
 * for the edge. A selection control wears it in blue (`focus-ring-selection`, 30% of `--selection`,
 * 34% in dark). It is below 3:1 against the page on purpose (DESIGN.md, *Surfaces, borders and
 * focus*); what is held here is that the chain is the one the design reference shows, in a real
 * browser, in both themes.
 */
const SOFT_ROLE = { neutral: "ring-soft", destructive: "destructive", selection: "selection" };
test.describe("soft focus ring", () => {
  for (const target of TARGETS.filter((t) => t.soft && t.soft !== "field")) {
    for (const theme of THEMES) {
      const soft = target.soft as "neutral" | "destructive" | "selection";
      const alpha =
        target.shares?.ring[theme] ?? (soft === "selection" && theme === "dark" ? 0.34 : 0.3);
      test(`${target.name} in ${theme}: a 3px ring at ${alpha * 100}% and ${target.filled ? "a 1px inset line, no border" : `a border of --${SOFT_ROLE[soft]}`}`, async ({
        page,
      }) => {
        await openInTheme(page, target.demo, theme);
        const measured = await tabTo(page, target);
        const role = await roleColour(page, SOFT_ROLE[soft]);

        const drawn = layers(measured.boxShadow).filter(
          (layer) => !layer.inset && layer.spread > 0 && layer.blur === 0,
        );
        expect(
          drawn,
          `${target.name} draws no ring: box-shadow is ${measured.boxShadow}`,
        ).toHaveLength(1);
        const [ring] = drawn;
        expect(ring.spread, "the ring is 3px").toBe(3);

        const colour = await resolveColour(page, ring.colour);
        expect(colour[3] / 255, `the ring is ${alpha * 100}%: ${ring.colour}`).toBeCloseTo(
          alpha,
          1,
        );
        expect(
          near(colour, role),
          `the ring is the ${soft} role: ${ring.colour} against rgb(${role})`,
        ).toBe(true);

        if (target.filled) {
          // A filled piece has no border: its 1px inset line takes the border's place, in the same
          // role as the ring (`--destructive` at 50% in dark, as `Input`'s border is).
          expect(measured.borderWidth, "the filled piece draws no border").toBe("0px");
          const lines = layers(measured.boxShadow).filter(
            (layer) => layer.inset && layer.blur === 0,
          );
          expect(lines, `the piece draws one inset line: ${measured.boxShadow}`).toHaveLength(1);
          expect(lines[0].spread, "the line is 1px").toBe(1);
          const line = await resolveColour(page, lines[0].colour);
          expect(
            near(line, role),
            `the line is the ${target.soft} role: ${lines[0].colour} against rgb(${role})`,
          ).toBe(true);
          if (target.soft === "neutral") expect(line[3], "the line is opaque").toBe(255);
          return;
        }
        const border = await resolveColour(page, measured.borderColor);
        if (soft === "destructive" && measured.checked) {
          // A checked invalid Radio: its edge is its `selection` fill, and the glow carries the red.
          expect(
            near(border, await roleColour(page, "selection")),
            `a checked control's edge is its fill: ${measured.borderColor} on ${measured.fill}`,
          ).toBe(true);
        } else if (soft === "destructive") {
          // `--destructive` in light, `/50` of it in dark, the same in every field and control, so
          // an invalid InputGroup never reads louder than the Input beside it (#282). The
          // destructive Button sets its own share (#298).
          const share = target.shares?.border[theme] ?? (theme === "dark" ? 0.5 : 1);
          expect(
            near(border, role, 8),
            `the border stays destructive: ${measured.borderColor} against rgb(${role})`,
          ).toBe(true);
          expect(
            border[3] / 255,
            `the border is ${share * 100}%: ${measured.borderColor}`,
          ).toBeCloseTo(share, 1);
        } else {
          expect(
            near(border, role),
            `the border takes --${SOFT_ROLE[soft]}: ${measured.borderColor} against rgb(${role})`,
          ).toBe(true);
        }
      });
    }
  }
});

/**
 * The field focus (#270, then #278, "Contorno"): every field's edge is `--focus-edge`, the full
 * `--ring-soft`, and its ring, attached to the edge with no gap, is 3px of `--focus-halo` (30% of
 * `--ring-soft`), in both themes: the soft focus's values, read through the roles. There is no inner
 * line; the opt-in `filled` InputGroup, which has no border, draws the edge as a 1px inset line
 * instead. It is below 3:1 on purpose, like the soft focus (DESIGN.md, *Surfaces, borders and
 * focus*); what is held is the chain in a real browser, in both themes.
 */
test.describe("field focus ring", () => {
  for (const target of TARGETS.filter((t) => t.soft === "field")) {
    for (const theme of THEMES) {
      test(`${target.name} in ${theme}: a 3px ring at 30% on ${target.filled ? "a 1px inset line" : "a border"} of --focus-edge`, async ({
        page,
      }) => {
        await openInTheme(page, target.demo, theme);
        const measured = await tabTo(page, target);

        const drawn = layers(measured.boxShadow).filter(
          (layer) => !layer.inset && layer.spread > 0 && layer.blur === 0,
        );
        expect(
          drawn,
          `${target.name} draws no ring: box-shadow is ${measured.boxShadow}`,
        ).toHaveLength(1);
        const [ring] = drawn;
        expect(ring.spread, "the ring is 3px").toBe(3);
        const colour = await resolveColour(page, ring.colour);
        expect(colour[3] / 255, `the ring is 30%: ${ring.colour}`).toBeCloseTo(0.3, 1);
        const halo = await roleColour(page, "focus-halo");
        expect(
          nearRgba(colour, halo),
          `the ring is --focus-halo: ${ring.colour} against rgba(${halo})`,
        ).toBe(true);
        const soft = await roleColour(page, "ring-soft");
        expect(near(colour, soft), "--focus-halo is --ring-soft at 30%").toBe(true);

        const edge = await roleColour(page, "focus-edge");
        expect(near(edge, soft), "--focus-edge is the full --ring-soft").toBe(true);
        expect(edge[3], "the edge is opaque").toBe(255);
        if (target.filled) {
          expect(measured.borderWidth, "the filled piece draws no border").toBe("0px");
          const lines = layers(measured.boxShadow).filter(
            (layer) => layer.inset && layer.blur === 0,
          );
          expect(lines, `the piece draws one inset line: ${measured.boxShadow}`).toHaveLength(1);
          expect(lines[0].spread, "the line is 1px").toBe(1);
          const line = await resolveColour(page, lines[0].colour);
          expect(
            nearRgba(line, edge),
            `the line is --focus-edge: ${lines[0].colour} against rgba(${edge})`,
          ).toBe(true);
          return;
        }
        // A bordered field draws no inner line at all: the edge is the border.
        expect(
          layers(measured.boxShadow).filter((layer) => layer.inset),
          `${target.name} draws no inner line: ${measured.boxShadow}`,
        ).toEqual([]);
        expect(measured.borderWidth, "the field keeps its 1px border").toBe("1px");
        const border = await resolveColour(page, measured.borderColor);
        expect(
          nearRgba(border, edge),
          `the border is --focus-edge: ${measured.borderColor} against rgba(${edge})`,
        ).toBe(true);
      });
    }
  }
});

/**
 * A read-only text field keeps its edge on focus and draws no ring (#210): the edge alone says where
 * focus is. The field focus changes the edge to `--focus-edge` and nothing else. `Textarea` and
 * `NumberStepper` do not take part in #210 (DESIGN.md), so they are not held here.
 */
test.describe("field focus ring, read-only", () => {
  const READ_ONLY: Target[] = [
    {
      name: "InputGroup, read-only",
      demo: "input/read-only",
      focus: '[data-slot="input-group-control"][readonly]',
      ring: { closest: '[data-slot="input-group"]' },
      soft: "field",
    },
    {
      name: "SearchInput, read-only",
      demo: "search-input/read-only",
      focus: '[data-slot="input-group-control"][readonly]',
      ring: { closest: '[data-slot="search-input"]' },
      soft: "field",
    },
  ];

  for (const target of READ_ONLY) {
    for (const theme of THEMES) {
      test(`${target.name} in ${theme}: the edge is --focus-edge and no ring is drawn`, async ({
        page,
      }) => {
        await openInTheme(page, target.demo, theme);
        const measured = await tabTo(page, target);
        const rings = layers(measured.boxShadow).filter(
          (layer) => !layer.inset && layer.spread > 0 && layer.blur === 0,
        );
        expect(rings, `a read-only field draws no ring: ${measured.boxShadow}`).toEqual([]);

        const edge = await roleColour(page, "focus-edge");
        const lines = layers(measured.boxShadow).filter((layer) => layer.inset && layer.blur === 0);
        const painted = target.filled
          ? await resolveColour(page, lines[0]?.colour ?? "transparent")
          : await resolveColour(page, measured.borderColor);
        expect(nearRgba(painted, edge), `the edge is --focus-edge: ${measured.boxShadow}`).toBe(
          true,
        );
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
    await settled(page);
    const rings = layers(await shadowOf(page, '[data-slot="attachment"]', 1)).filter(
      (layer) => layer.spread === 2,
    );
    expect(rings, "no focus ring after a pointer click").toEqual([]);
  });
});

/**
 * A checked, invalid Switch under a pointer (#294): the hover mixes `foreground` into the checked
 * fill and its edge, but an invalid switch keeps its destructive edge on or off (DESIGN,
 * *Surfaces, borders and focus*), so the hover's edge must never outrank `aria-invalid`.
 */
test.describe("an invalid switch keeps its red edge under a hover", () => {
  for (const theme of THEMES) {
    test(`Switch, invalid, checked and hovered, in ${theme}`, async ({ page }) => {
      await openInTheme(page, "switch/invalid", theme);
      const toggle = page.getByRole("switch");
      await toggle.click();
      await expect(toggle).toBeChecked();
      await toggle.hover();
      await settled(page);
      const track = toggle.locator('[data-slot="switch-track"]');
      await track.evaluate((el) =>
        Promise.allSettled(el.getAnimations().map((animation) => animation.finished)),
      );
      const edge = await resolveColour(
        page,
        await track.evaluate((el) => getComputedStyle(el).borderTopColor),
      );
      const destructive = await roleColour(page, "destructive");
      expect(near(edge, destructive, 8), `the edge stays destructive: rgba(${edge})`).toBe(true);
      expect(edge[3] / 255, "opaque in light, 50% in dark").toBeCloseTo(
        theme === "dark" ? 0.5 : 1,
        1,
      );
    });
  }
});
