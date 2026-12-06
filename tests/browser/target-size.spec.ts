/**
 * WCAG 2.5.8 (target size, 24x24 CSS px) for the compact controls: Switch, Checkbox and
 * RadioGroupItem. axe measures the bounding box of the element itself, and a pseudo-element
 * does not enlarge it, so the control is a real 24px button with the 16px box (or the track)
 * drawn inside. These tests hold both halves of that: the button is a real 24x24 target that
 * takes real presses, and the thing a person sees has not moved or changed size.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

const MIN = 24;

/** The control, the part drawn inside it, and that part's size when nothing else is asked. */
const CONTROLS = [
  {
    name: "Switch sm",
    demo: "switch/sizes",
    control: '[data-slot="switch"][data-size="sm"]',
    visual: '[data-slot="switch-track"]',
    width: 24,
    height: 14,
  },
  {
    name: "Switch default",
    demo: "switch/sizes",
    control: '[data-slot="switch"][data-size="default"]',
    visual: '[data-slot="switch-track"]',
    width: 28,
    height: 16.6,
  },
  {
    name: "Checkbox",
    demo: "accordion/multiple",
    control: '[data-slot="checkbox"]',
    visual: '[data-slot="checkbox-box"]',
    width: 16,
    height: 16,
  },
  {
    name: "RadioGroupItem",
    demo: "radio-group/overview",
    control: '[data-slot="radio-group-item"]',
    visual: '[data-slot="radio-group-circle"]',
    width: 16,
    height: 16,
  },
] as const;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function box(locator: Locator): Promise<Box> {
  const b = await locator.boundingBox();
  if (!b) throw new Error("not rendered");
  return b;
}

/** The state a press changes: `aria-checked` for all three. */
const checked = (control: Locator) => control.getAttribute("aria-checked");

for (const { name, demo, control, visual, width, height } of CONTROLS) {
  test.describe(name, () => {
    test.beforeEach(async ({ page }) => {
      await openDemo(page, demo);
      // The accordion demo opens its regions on load; the radio and switch demos need nothing.
      await expect(page.locator(control).first()).toBeVisible();
    });

    test("the button is at least 24x24 and the drawn part keeps its size, centred in it", async ({
      page,
    }) => {
      const controls = page.locator(control);
      for (let i = 0; i < (await controls.count()); i++) {
        const button = controls.nth(i);
        const outer = await box(button);
        const inner = await box(button.locator(visual));
        expect(outer.width, "button width").toBeGreaterThanOrEqual(MIN);
        expect(outer.height, "button height").toBeGreaterThanOrEqual(MIN);
        expect(inner.width).toBeCloseTo(width, 1);
        expect(inner.height).toBeCloseTo(height, 1);
        expect(inner.x + inner.width / 2).toBeCloseTo(outer.x + outer.width / 2, 1);
        expect(inner.y + inner.height / 2).toBeCloseTo(outer.y + outer.height / 2, 1);
      }
    });

    test("the layout footprint is the drawn part's, so a row is no taller than it was", async ({
      page,
    }) => {
      const button = page.locator(control).first();
      const footprint = await button.evaluate((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return {
          width: r.width + parseFloat(s.marginLeft) + parseFloat(s.marginRight),
          height: r.height + parseFloat(s.marginTop) + parseFloat(s.marginBottom),
        };
      });
      // The width of the 24px Switch and the 28px one is already the track's; the rest give back 8px or 7.4px.
      expect(footprint.height).toBeCloseTo(height, 1);
      expect(footprint.width).toBeCloseTo(width, 1);
    });

    test("a press 1px inside each corner of the 24px area operates the control", async ({
      page,
    }) => {
      const controls = page.locator(control);
      const count = await controls.count();
      const corners = [
        (b: Box) => [b.x + 1, b.y + 1],
        (b: Box) => [b.x + b.width - 1, b.y + 1],
        (b: Box) => [b.x + b.width - 1, b.y + b.height - 1],
        (b: Box) => [b.x + 1, b.y + b.height - 1],
      ];
      if (name === "RadioGroupItem") {
        // A radio only ever turns on: one item per corner, each starting unselected.
        const items = await controls.all();
        let pressed = 0;
        for (const item of items) {
          if ((await checked(item)) === "true") continue;
          await item.scrollIntoViewIfNeeded();
          const [x, y] = corners[pressed % corners.length](await box(item));
          await page.mouse.click(x, y);
          await expect(item).toHaveAttribute("aria-checked", "true");
          pressed++;
        }
        expect(pressed, "radios pressed").toBeGreaterThan(0);
        return;
      }
      const button = controls.nth(Math.min(count - 1, 1));
      await button.scrollIntoViewIfNeeded();
      for (const corner of corners) {
        const before = await checked(button);
        const [x, y] = corner(await box(button));
        await page.mouse.click(x, y);
        await expect(button).not.toHaveAttribute("aria-checked", before ?? "");
      }
    });

    test("a press just outside the 24px area does not", async ({ page }) => {
      const controls = page.locator(control);
      // Above the first control there is nothing in any of these demos but padding or a gap.
      const button = controls.first();
      await button.scrollIntoViewIfNeeded();
      const before = await checked(button);
      const b = await box(button);
      await page.mouse.click(b.x + b.width / 2, b.y - 3);
      expect(await checked(button)).toBe(before);
    });
  });
}

test("axe's target-size rule passes for every compact control, with no spacing to lean on", async ({
  page,
}) => {
  const demos = [
    "switch/sizes",
    "accordion/overview",
    "accordion/multiple",
    "radio-group/overview",
    "checkbox/overview",
  ];
  for (const demo of demos) {
    await openDemo(page, demo);
    const results = await new AxeBuilder({ page })
      .withRules(["target-size"])
      .include('[data-slot="switch"], [data-slot="checkbox"], [data-slot="radio-group-item"]')
      .analyze();
    expect(results.violations, `${demo}: target-size violations`).toEqual([]);
    // Pass because the button itself is 24px, not because nothing was checked or spacing exempted it.
    const nodes = results.passes.flatMap((p) => p.nodes);
    expect(nodes.length, `${demo}: nodes checked`).toBeGreaterThan(0);
    for (const node of nodes) {
      const bySize = node.any.find((check) => check.id === "target-size");
      expect(bySize, `${node.target.join(" ")} passed on size`).toBeDefined();
      const { width = 0, height = 0 } = bySize?.data as { width?: number; height?: number };
      expect(width).toBeGreaterThanOrEqual(MIN);
      expect(height).toBeGreaterThanOrEqual(MIN);
    }
  }
});

test("compact controls in a dense list do not overlap one another", async ({
  page,
}: {
  page: Page;
}) => {
  for (const demo of [
    "accordion/overview",
    "accordion/multiple",
    "switch/sizes",
    "radio-group/overview",
  ]) {
    await openDemo(page, demo);
    const rects = await page
      .locator('[data-slot="switch"], [data-slot="checkbox"], [data-slot="radio-group-item"]')
      .evaluateAll((els) =>
        els
          .filter((el) => el.checkVisibility())
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { id: el.id, left: r.left, top: r.top, right: r.right, bottom: r.bottom };
          }),
      );
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i];
        const b = rects[j];
        const overlap =
          a.left < b.right - 0.01 &&
          b.left < a.right - 0.01 &&
          a.top < b.bottom - 0.01 &&
          b.top < a.bottom - 0.01;
        expect(overlap, `${demo}: ${a.id || i} overlaps ${b.id || j}`).toBe(false);
      }
    }
  }
});

test("a Checkbox beside a title and description keeps its box 1px below the top of the Field", async ({
  page,
}) => {
  // Field pulls such a control down by 1px (`mt-px` on a 16px box). The button is 24px with the
  // box inside, so the pull is -3px: the box sits where it always did, not 4px lower.
  await openDemo(page, "checkbox/overview");
  const field = page.locator('[data-slot="field"]').first();
  const top = (await box(field.locator('[data-slot="checkbox-box"]'))).y - (await box(field)).y;
  expect(top).toBeCloseTo(1, 1);
});
