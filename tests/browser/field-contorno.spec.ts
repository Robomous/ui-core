/**
 * One colour language for every field (#278, "Contorno"), measured where it is drawn. Every field
 * kind, in light and in dark, must show the same resting fill, the same border colour and the same
 * prefix colour, and on keyboard focus the same border colour and the same ring:
 *
 * - at rest: a 1px `--input` border on `--input` at 20% (30% in dark), `muted-foreground` prefixes,
 *   suffixes and placeholders;
 * - on focus: the border is `--focus-edge` (the full `--ring-soft`) and a 3px ring of `--focus-halo`
 *   (30% of it) sits attached outside it, with no inner line.
 *
 * The expectations are the roles, read from the page, so a field that drifts from the surface it
 * shares fails here, not in a screenshot. Read-only, invalid and the double-ring cases are held in
 * `focus-ring.spec.ts`, `input-group.spec.ts` and `button-group.spec.ts`; the numeric fields'
 * tabular figures are held at the end of this file.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, resolveColour, roleColour, settled, shadowLayers } from "./fixture";

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

interface Kind {
  name: string;
  demo: string;
  /** The part that paints the surface. */
  field: string;
  /** The part keyboard focus lands on. */
  control: string;
  /** What the prefix colour is read from, and whether it is the control's placeholder. */
  prefix: { selector: string; placeholder?: true };
}

const KINDS: Kind[] = [
  {
    name: "Input",
    demo: "input/overview",
    field: '[data-slot="input"]',
    control: '[data-slot="input"]',
    prefix: { selector: '[data-slot="input"]', placeholder: true },
  },
  {
    name: "Textarea",
    demo: "textarea/overview",
    field: '[data-slot="textarea"]',
    control: '[data-slot="textarea"]',
    prefix: { selector: '[data-slot="textarea"]', placeholder: true },
  },
  {
    name: "SelectTrigger",
    demo: "select/overview",
    field: '[data-slot="select-trigger"]',
    control: '[data-slot="select-trigger"]',
    // The second trigger of the demo has no value yet, so it shows its placeholder.
    prefix: { selector: '[data-slot="select-trigger"][data-placeholder]' },
  },
  {
    name: "InputGroup (default)",
    demo: "input-group/overview",
    field: '[data-slot="input-group"]',
    control: '[data-slot="input-group-control"]',
    prefix: { selector: '[data-slot="input-group-text"]' },
  },
  {
    name: "InputGroup with a segment",
    demo: "input-group/segments",
    field: '[data-slot="input-group"]',
    control: '[data-slot="input-group-control"]',
    prefix: { selector: '[data-slot="input-group-text"]' },
  },
  {
    name: "ButtonGroup with an Input",
    demo: "button-group/text-input",
    field: '[data-slot="button-group"]',
    control: '[data-slot="input"]',
    prefix: { selector: '[data-slot="button-group-text"]' },
  },
  {
    name: "NumberStepper",
    demo: "number-stepper/with-unit",
    field: '[data-slot="number-stepper"] [role="group"]',
    control: '[data-slot="number-stepper-input"]',
    prefix: { selector: '[data-slot="input-group-text"]' },
  },
  {
    name: "Combobox input",
    demo: "combobox/overview",
    field: '[data-slot="input-group"]',
    control: '[role="combobox"]',
    prefix: { selector: '[role="combobox"]', placeholder: true },
  },
  {
    name: "SearchInput",
    demo: "search-input/overview",
    field: '[data-slot="search-input"]',
    control: '[data-slot="input-group-control"]',
    prefix: { selector: '[data-slot="input-group-addon"]' },
  },
  {
    name: "Composer",
    demo: "composer/overview",
    field: '[data-slot="composer"]',
    control: '[data-slot="composer-textarea"]',
    prefix: { selector: '[data-slot="composer-textarea"]', placeholder: true },
  },
];

const near = (a: ArrayLike<number>, b: ArrayLike<number>, tolerance = 6) =>
  [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tolerance) && Math.abs(a[3] - b[3]) <= 8;

async function open(page: Page, demo: string, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await openDemo(page, demo);
  await expect(page.locator("html")).toHaveClass(theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/);
}

/** A colour as the page paints it over white, `[r, g, b, 255]`. */
async function composite(page: Page, css: string): Promise<[number, number, number, number]> {
  return page.evaluate((value) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, 1, 1);
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a] as [number, number, number, number];
  }, css);
}

const surface = (locator: Locator) =>
  locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      fill: style.backgroundColor,
      borderWidth: style.borderTopWidth,
      border: style.borderTopColor,
      shadow: style.boxShadow,
    };
  });

/** The colour of the text a prefix is made of: its own, or its control's placeholder. */
const prefixColour = (locator: Locator, placeholder: boolean) =>
  locator.evaluate(
    (element, pseudo) => getComputedStyle(element, pseudo ? "::placeholder" : null).color,
    placeholder,
  );

for (const theme of THEMES) {
  test.describe(`one colour language, ${theme}`, () => {
    for (const kind of KINDS) {
      test(`${kind.name}: the resting fill, border and prefix are the shared ones`, async ({
        page,
      }) => {
        await open(page, kind.demo, theme);
        const field = page.locator(kind.field).first();
        const own = await surface(field);

        // `--input` at 20% in light, at 30% in dark: today's `bg-input/20` and `dark:bg-input/30`.
        // Both colours are composited over the same opaque ground before they are compared, since
        // a canvas reads a translucent colour back with a rounded, unpremultiplied red, green, blue.
        const share = theme === "dark" ? 30 : 20;
        const fill = await composite(page, own.fill);
        const input = await page.evaluate(() =>
          getComputedStyle(document.documentElement).getPropertyValue("--input").trim(),
        );
        const expected = await composite(
          page,
          `color-mix(in oklab, ${input} ${share}%, transparent)`,
        );
        expect(near(fill, expected), `the fill is --input at ${share}%: ${own.fill}`).toBe(true);

        expect(own.borderWidth, "a 1px border").toBe("1px");
        expect(
          near(await resolveColour(page, own.border), await roleColour(page, "input")),
          `the border is --input: ${own.border}`,
        ).toBe(true);

        const colour = await prefixColour(
          page.locator(kind.prefix.selector).first(),
          kind.prefix.placeholder === true,
        );
        expect(
          near(await resolveColour(page, colour), await roleColour(page, "muted-foreground")),
          `the prefix is --muted-foreground: ${colour}`,
        ).toBe(true);
      });

      test(`${kind.name}: on keyboard focus the border is --focus-edge and one 3px --focus-halo ring is attached`, async ({
        page,
      }) => {
        await open(page, kind.demo, theme);
        const field = page.locator(kind.field).first();
        const control = page.locator(kind.control).first();
        await control.focus();
        await expect(control).toBeFocused();
        expect(await control.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
        await settled(page);
        const own = await surface(field);

        const edge = await roleColour(page, "focus-edge");
        expect(
          near(await resolveColour(page, own.border), edge),
          `the border is --focus-edge: ${own.border}`,
        ).toBe(true);
        expect(near(edge, await roleColour(page, "ring-soft")), "--focus-edge is --ring-soft").toBe(
          true,
        );

        const layers = shadowLayers(own.shadow);
        const rings = layers.filter(
          (layer) => !layer.inset && layer.blur === 0 && layer.spread > 0,
        );
        expect(rings, `one ring: ${own.shadow}`).toHaveLength(1);
        expect(rings[0].spread, "the ring is 3px").toBe(3);
        expect(
          near(await resolveColour(page, rings[0].colour), await roleColour(page, "focus-halo")),
          `the ring is --focus-halo: ${rings[0].colour}`,
        ).toBe(true);
        expect(
          layers.filter((layer) => layer.inset),
          `no inner line: ${own.shadow}`,
        ).toEqual([]);
      });
    }
  });
}

/**
 * Tabular figures on every numeric field (#278), so digits do not shift as they change: an `Input`
 * of `type="number"` or `inputmode` `numeric` or `decimal`, the NumberStepper's input, Composer's
 * count and the Slider's value readout. A plain text field is left alone.
 */
test.describe("tabular figures", () => {
  const figures = (locator: Locator) =>
    locator.evaluate((element) => getComputedStyle(element).fontVariantNumeric);

  test("an Input of type number, or of inputmode numeric or decimal, sets tabular figures", async ({
    page,
  }) => {
    await openDemo(page, "input/types");
    expect(await figures(page.locator("#in-ty-number"))).toContain("tabular-nums");
    await openDemo(page, "input-group/segments");
    // `inputMode="decimal"`, with no class of its own.
    expect(await figures(page.locator("#ig-seg-default"))).toContain("tabular-nums");
    expect(await figures(page.locator("#ig-seg-invalid"))).toContain("tabular-nums");
  });

  test("an Input of inputmode numeric sets tabular figures, and a plain text one does not", async ({
    page,
  }) => {
    await openDemo(page, "input/overview");
    const input = page.locator('[data-slot="input"]').first();
    expect(await figures(input), "a text field keeps proportional figures").not.toContain(
      "tabular-nums",
    );
    await input.evaluate((element) => element.setAttribute("inputmode", "numeric"));
    expect(await figures(input)).toContain("tabular-nums");
    await input.evaluate((element) => {
      element.removeAttribute("inputmode");
      element.setAttribute("type", "number");
    });
    expect(await figures(input)).toContain("tabular-nums");
  });

  test("the NumberStepper's input sets tabular figures", async ({ page }) => {
    await openDemo(page, "number-stepper/overview");
    expect(await figures(page.locator('[data-slot="number-stepper-input"]'))).toContain(
      "tabular-nums",
    );
  });

  test("Composer's count sets tabular figures", async ({ page }) => {
    await openDemo(page, "composer/count");
    expect(await figures(page.locator('[data-slot="composer-count"]').first())).toContain(
      "tabular-nums",
    );
  });

  test("the Slider's value readout sets tabular figures", async ({ page }) => {
    await openDemo(page, "slider/overview");
    const readout = page.getByText(/^\d+%$/).first();
    await expect(readout).toBeVisible();
    expect(await figures(readout)).toContain("tabular-nums");
  });
});
