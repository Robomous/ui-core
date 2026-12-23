/**
 * The `count` Badge where it is drawn. Three things the class strings cannot promise:
 *
 * - the pocket: as its host's last child the badge sits the same distance from the host's top,
 *   bottom and trailing edge, with a radius concentric with the host's (host radius minus inset);
 * - the link Button: hovering it does not underline the badge's digits;
 * - legibility: the badge's ink on its wash reads 4.5:1 (the destructive Button's count is the
 *   maintainer's exception, #298, held at its floor) in a Button of every variant (at rest and
 *   hovered), a highlighted menu item, a tab, a sidebar row and a selected table row, in both
 *   themes. The same pairs are held from the stylesheet by `tests/theme/badge-contrast.test.ts`;
 *   this holds the whole chain, utilities compiled and nothing overriding them on the part.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { contrast, type Rgb } from "../theme/contrast";
import { exceptionNote, minimumFor, type ContrastExceptionId } from "../theme/contrast-exceptions";
import { openDemo, settled } from "./fixture";

const THEMES = ["light", "dark"] as const;
/**
 * A count Badge in the soft destructive Button reads under 4.5:1 by the maintainer's decision
 * (#298): those states are held at their floor, and every other one keeps 4.5:1.
 */
const DESTRUCTIVE_BUTTON_EXCEPTIONS: Record<
  (typeof THEMES)[number],
  { rest?: ContrastExceptionId; hovered?: ContrastExceptionId }
> = {
  light: {
    rest: "count-badge-destructive-button-rest-light",
    hovered: "count-badge-destructive-button-hover-light",
  },
  dark: { hovered: "count-badge-destructive-button-hover-dark" },
};

interface Pocket {
  top: number;
  bottom: number;
  end: number;
  radius: number;
  hostRadius: number;
}

/** The badge's distance to each of its host's edges (border box) and the two radii. */
async function pocket(host: Locator): Promise<Pocket> {
  return host.evaluate((element) => {
    const badge = element.querySelector<HTMLElement>(":scope > [data-slot=badge]")!;
    const h = element.getBoundingClientRect();
    const b = badge.getBoundingClientRect();
    return {
      top: b.top - h.top,
      bottom: h.bottom - b.bottom,
      end: h.right - b.right,
      radius: parseFloat(getComputedStyle(badge).borderTopLeftRadius),
      hostRadius: parseFloat(getComputedStyle(element).borderTopLeftRadius),
    };
  });
}

function expectPocket(p: Pocket, label: string, tolerance = 0.5) {
  expect(Math.abs(p.top - p.bottom), `${label}: top ${p.top}, bottom ${p.bottom}`).toBeLessThan(
    tolerance + 0.01,
  );
  expect(Math.abs(p.end - p.top), `${label}: end ${p.end}, top ${p.top}`).toBeLessThan(
    tolerance + 0.01,
  );
  // The radius is the host's minus the inset, and never below 0 (#290: a 4px host around a 4px
  // inset leaves a square pocket); a tab's insets are 3px at the end and about 3.5px above and
  // below, so the mean inset is the one to subtract.
  const inset = (p.top + p.bottom + p.end) / 3;
  expect(
    Math.abs(p.radius - Math.max(0, p.hostRadius - inset)),
    `${label}: radius ${p.radius} is concentric with ${p.hostRadius} minus an inset of ${inset}`,
  ).toBeLessThanOrEqual(tolerance + 0.01);
}

test.describe("the pocket", () => {
  test("a Button of every size keeps one inset on three sides and a concentric radius", async ({
    page,
  }) => {
    await openDemo(page, "badge/counts");
    const sizes = page.locator("[data-slot=button][data-variant=outline]");
    for (const size of ["xs", "sm", "default", "lg"]) {
      const host = sizes.and(page.locator(`[data-size=${size}]`)).last();
      expectPocket(await pocket(host), `Button ${size}`);
    }
  });

  test("a sidebar row, a menu item and a tab keep it too", async ({ page }) => {
    await openDemo(page, "badge/in-hosts");
    expectPocket(
      await pocket(page.locator("[data-slot=sidebar-menu-button]").first()),
      "sidebar row",
    );
    // A tab trigger is 25px tall around a 18px badge: a half pixel of rounding is the tolerance.
    expectPocket(await pocket(page.locator("[data-slot=tabs-trigger]").first()), "tab", 1);

    await openDemo(page, "badge/in-menu");
    await page.getByRole("button", { name: /Flow actions/ }).click();
    expectPocket(await pocket(page.getByRole("menuitem", { name: /Export as YAML/ })), "menu item");
  });

  test("a count that is not last leaves the host's padding alone", async ({ page }) => {
    await openDemo(page, "badge/in-menu");
    const padding = await page
      .getByRole("button", { name: /Flow actions/ })
      .evaluate((element) => getComputedStyle(element).paddingRight);
    // The trigger ends in a chevron, so the badge is not its last child: the default `px-1.5`
    // for an inline-end icon, not the 3px of the pocket.
    expect(parseFloat(padding)).toBeGreaterThan(3);
  });
});

test.describe("the link Button", () => {
  test("does not underline its count on hover, and still underlines without one", async ({
    page,
  }) => {
    await openDemo(page, "badge/counts");
    const link = page.locator("[data-slot=button][data-variant=link]");
    await link.hover();
    await settled(page);
    expect(await link.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe("none");

    await openDemo(page, "button/variants");
    const plain = page.locator("[data-slot=button][data-variant=link]").first();
    await plain.hover();
    await settled(page);
    expect(await plain.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe("underline");
  });
});

interface Measured {
  ink: Rgb;
  /** The badge's wash composited over every surface behind it. */
  surface: Rgb;
}

/** The badge's ink and the surface under its digits, once transitions have ended. */
async function measure(page: Page, badge: Locator): Promise<Measured> {
  await settled(page);
  return badge.evaluate((element) => {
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
    const stack: [number, number, number, number][] = [];
    for (let el: HTMLElement | null = element as HTMLElement; el; el = el.parentElement) {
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
    // A translucent ink (the link Button's hover, `text-primary/80`) is composited over the surface.
    const [r, g, b, a] = toRgba(getComputedStyle(element).color);
    const alpha = a / 255;
    const ink = [r, g, b].map((channel, i) => channel * alpha + surface[i] * (1 - alpha));
    return { ink: ink.map((c) => c / 255), surface: surface.map((c) => c / 255) };
  }) as Promise<Measured>;
}

async function expectLegible(
  page: Page,
  badge: Locator,
  label: string,
  exception?: ContrastExceptionId,
) {
  const { ink, surface } = await measure(page, badge);
  expect(contrast(ink, surface), `${label}${exceptionNote(exception)}`).toBeGreaterThanOrEqual(
    minimumFor(exception),
  );
}

for (const theme of THEMES) {
  test.describe(`legibility in ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    });

    test("in every Button variant, at rest and hovered (destructive: maintainer's exception, #298)", async ({
      page,
    }) => {
      await openDemo(page, "badge/counts");
      const buttons = page.locator("[data-slot=button]");
      const count = 6;
      for (let i = 0; i < count; i++) {
        const button = buttons.nth(i);
        const variant = await button.getAttribute("data-variant");
        const badge = button.locator("[data-slot=badge]");
        const exceptions =
          variant === "destructive" ? DESTRUCTIVE_BUTTON_EXCEPTIONS[theme] : undefined;
        await page.mouse.move(0, 0);
        await expectLegible(page, badge, `${theme} ${variant} at rest`, exceptions?.rest);
        await button.hover();
        await expectLegible(page, badge, `${theme} ${variant} hovered`, exceptions?.hovered);
      }
    });

    test("in a highlighted menu item", async ({ page }) => {
      await openDemo(page, "badge/in-menu");
      await page.getByRole("button", { name: /Flow actions/ }).click();
      for (const name of [/Simulate/, /Export as YAML/]) {
        const item = page.getByRole("menuitem", { name });
        await item.hover();
        await expect(item).toHaveAttribute("data-highlighted", "");
        await expectLegible(page, item.locator("[data-slot=badge]"), `${theme} ${name}`);
      }
    });

    test("in tabs, a sidebar row and a selected table row", async ({ page }) => {
      await openDemo(page, "badge/in-hosts");
      const tabs = page.locator("[data-slot=tabs-trigger]");
      for (let i = 0; i < 3; i++) {
        await expectLegible(page, tabs.nth(i).locator("[data-slot=badge]"), `${theme} tab ${i}`);
      }
      const rows = page.locator("[data-slot=sidebar-menu-button]");
      for (let i = 0; i < 3; i++) {
        await expectLegible(page, rows.nth(i).locator("[data-slot=badge]"), `${theme} row ${i}`);
      }
      await rows.nth(1).hover();
      await expectLegible(
        page,
        rows.nth(1).locator("[data-slot=badge]"),
        `${theme} hovered sidebar row`,
      );
      for (const state of ['[data-state="selected"]', ":not([data-state])"]) {
        await expectLegible(
          page,
          page.locator(`tbody tr${state} [data-slot=badge]`).first(),
          `${theme} table row ${state}`,
        );
      }
    });
  });
}
