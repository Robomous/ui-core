/**
 * The field hover (#272, "Velo"), measured in a real browser in both themes. Every text field
 * draws the same veil on hover: `--field-hover`, `--foreground` at 2.5% (light) or 3.5% (dark), as
 * a `background-image` layer over the field's own fill. It is instant, because `background-image`
 * is not part of the `transition-colors` every field carries, and it is absent while the field is
 * focused, disabled or invalid. The recipe is the `field-hover` utility in `styles.css`; this holds
 * the whole chain: the utility compiled, worn by the component and not overridden on the part.
 *
 * Reduced motion is emulated so a colour transition on the fill cannot colour a read taken
 * straight after the pointer moves.
 */
import { expect, test, type JSHandle, type Page } from "@playwright/test";

import { openDemo, roleColour, settled } from "./fixture";

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

/** The share of `--foreground` the veil carries per theme, as the alpha a canvas reads back (0..255). */
const ALPHA = { light: [5, 7], dark: [8, 10] } as const;

interface Field {
  name: string;
  demo: string;
  /** The control the pointer and the keyboard act on. */
  control: string;
  /** The part that paints the veil: the control's closest ancestor that matches, else the control. */
  painter?: string;
}

/** A field that must draw the veil. */
const FIELDS: Field[] = [
  { name: "Input", demo: "input/overview", control: '[data-slot="input"]' },
  { name: "Textarea", demo: "textarea/overview", control: '[data-slot="textarea"]' },
  { name: "SelectTrigger", demo: "select/overview", control: '[data-slot="select-trigger"]' },
  {
    name: "InputGroup, default (outline)",
    demo: "input-group/overview",
    control: '[data-slot="input-group-control"]',
    painter: '[data-slot="input-group"]',
  },
  {
    name: "InputGroup, filled (opt-in)",
    demo: "input-group/filled",
    control: '[data-slot="input-group-control"]',
    painter: '[data-slot="input-group"]',
  },
  {
    name: "ButtonGroup with an Input",
    demo: "button-group/text-input",
    control: '[data-slot="input"]',
    painter: '[data-slot="button-group"]',
  },
  {
    name: "NumberStepper",
    demo: "number-stepper/overview",
    control: '[data-slot="number-stepper-input"]',
    painter: '[role="group"]',
  },
  {
    name: "Combobox",
    demo: "combobox/overview",
    control: '[role="combobox"]',
    painter: '[role="group"]',
  },
  {
    name: "Composer",
    demo: "composer/overview",
    control: '[data-slot="composer-textarea"]',
    painter: '[data-slot="composer"]',
  },
];

/** A field in a state where the veil must be absent. */
const ABSENT: Field[] = [
  { name: "Input, disabled", demo: "input/disabled", control: '[data-slot="input"]:disabled' },
  {
    name: "Textarea, disabled",
    demo: "textarea/disabled",
    control: '[data-slot="textarea"]:disabled',
  },
  {
    name: "SelectTrigger, disabled",
    demo: "select/disabled",
    control: '[data-slot="select-trigger"]:disabled',
  },
  {
    name: "InputGroup, disabled",
    demo: "input-group/states",
    control: '[data-slot="input-group-control"]:disabled',
    painter: '[data-slot="input-group"]',
  },
  {
    name: "ButtonGroup with an Input, disabled",
    demo: "button-group/input-states",
    control: '[data-slot="input"]:disabled',
    painter: '[data-slot="button-group"]',
  },
  {
    name: "NumberStepper, disabled",
    demo: "number-stepper/disabled",
    control: '[data-slot="number-stepper-input"]:disabled',
    painter: '[role="group"]',
  },
  {
    name: "Combobox, disabled",
    demo: "combobox/disabled",
    control: '[role="combobox"]:disabled',
    painter: '[role="group"]',
  },
  {
    name: "Composer, disabled",
    demo: "composer/disabled",
    control: '[data-slot="composer-textarea"]:disabled',
    painter: '[data-slot="composer"]',
  },
  {
    name: "Input, invalid",
    demo: "input/invalid",
    control: '[data-slot="input"][aria-invalid="true"]',
  },
  {
    name: "Textarea, invalid",
    demo: "textarea/invalid",
    control: '[data-slot="textarea"][aria-invalid="true"]',
  },
  {
    name: "InputGroup, invalid",
    demo: "input-group/states",
    control: '[data-slot="input-group-control"][aria-invalid="true"]',
    painter: '[data-slot="input-group"]',
  },
  {
    name: "InputGroup filled, invalid",
    demo: "input-group/filled",
    control: '[data-slot="input-group-control"][aria-invalid="true"]',
    painter: '[data-slot="input-group"]',
  },
  {
    name: "ButtonGroup with an Input, invalid",
    demo: "button-group/input-states",
    control: '[data-slot="input"][aria-invalid="true"]',
    painter: '[data-slot="button-group"]',
  },
  {
    name: "NumberStepper, invalid",
    demo: "number-stepper/invalid",
    control: '[data-slot="number-stepper-input"][aria-invalid="true"]',
    painter: '[role="group"]',
  },
];

async function openInTheme(page: Page, demo: string, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await openDemo(page, demo);
  await expect(page.locator("html")).toHaveClass(theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/);
}

/** The part that paints the field's veil, found from its control. */
async function painterOf(page: Page, field: Field): Promise<JSHandle<HTMLElement>> {
  const control = page.locator(field.control).first();
  await expect(control).toBeVisible();
  return control.evaluateHandle(
    (el, closest) => (closest ? el.closest(closest) : el),
    field.painter,
  ) as Promise<JSHandle<HTMLElement>>;
}

/** Move the pointer to the middle of the part, which is a hover whatever sits there inside it. */
async function hover(page: Page, painter: JSHandle<HTMLElement>) {
  const box = await painter.asElement()!.boundingBox();
  expect(box, "the field is on screen").not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await settled(page);
}

async function leave(page: Page) {
  await page.mouse.move(0, 0);
  await settled(page);
}

const paint = (painter: JSHandle<HTMLElement>) =>
  painter.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      image: style.backgroundImage,
      colour: style.backgroundColor,
      transition: style.transitionProperty,
    };
  });

/** What `linear-gradient(var(--field-hover), var(--field-hover))` computes to, from a probe. */
const veil = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.backgroundImage = "linear-gradient(var(--field-hover), var(--field-hover))";
    document.body.append(probe);
    const image = getComputedStyle(probe).backgroundImage;
    probe.remove();
    return image;
  });

test.describe("field hover", () => {
  for (const field of FIELDS) {
    for (const theme of THEMES) {
      test(`${field.name} in ${theme}: a veil of --field-hover over its own fill, instant`, async ({
        page,
      }) => {
        await openInTheme(page, field.demo, theme);
        const painter = await painterOf(page, field);
        await leave(page);
        const resting = await paint(painter);
        expect(resting.image, `${field.name} rests with no veil`).toBe("none");

        await hover(page, painter);
        const hovered = await paint(painter);
        expect(hovered.image, `${field.name} draws the veil on hover`).toBe(await veil(page));
        expect(hovered.colour, "the veil leaves the fill's own colour alone").toBe(resting.colour);
        expect(
          hovered.transition,
          "background-image is not transitioned, so the veil is instant",
        ).not.toMatch(/background-image|\ball\b/);

        const [low, high] = ALPHA[theme];
        const role = await roleColour(page, "field-hover");
        expect(
          role[3],
          `--field-hover is ${theme === "dark" ? 3.5 : 2.5}% of --foreground`,
        ).toBeGreaterThanOrEqual(low);
        expect(role[3]).toBeLessThanOrEqual(high);

        await leave(page);
        expect((await paint(painter)).image, "the veil goes when the pointer leaves").toBe("none");
      });

      test(`${field.name} in ${theme}: no veil while it is focused`, async ({ page }) => {
        await openInTheme(page, field.demo, theme);
        const painter = await painterOf(page, field);
        const control = page.locator(field.control).first();
        await control.focus();
        expect(
          await control.evaluate((el) => el.matches(":focus-visible")),
          "the control is focus-visible",
        ).toBe(true);
        await hover(page, painter);
        expect((await paint(painter)).image, `${field.name} is focused and hovered`).toBe("none");
      });
    }
  }

  for (const field of ABSENT) {
    for (const theme of THEMES) {
      test(`${field.name} in ${theme}: no veil on hover`, async ({ page }) => {
        await openInTheme(page, field.demo, theme);
        const painter = await painterOf(page, field);
        await hover(page, painter);
        expect((await paint(painter)).image, `${field.name} is hovered`).toBe("none");
      });
    }
  }
});

/** A read-only field may show the veil: it is still a field the pointer can land on. */
test("a read-only InputGroup draws the veil on hover", async ({ page }) => {
  await openInTheme(page, "input/read-only", "light");
  const field: Field = {
    name: "InputGroup, read-only",
    demo: "input/read-only",
    control: "input[readonly]",
    painter: '[data-slot="input-group"]',
  };
  const painter = await painterOf(page, field);
  await hover(page, painter);
  expect((await paint(painter)).image).toBe(await veil(page));
});
