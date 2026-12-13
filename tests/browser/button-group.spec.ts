/**
 * ButtonGroup in a real browser. A group that holds an Input is one outlined field (#278): the
 * surface of a lone Input (a 1px `--input` border on the faint tint), flat pieces split by 1px
 * `--input` lines, a `muted-foreground` prefix, the field focus on the whole group and never on the
 * input alone, an inner button that keeps its own ring, and invalid and disabled states that belong
 * to the whole piece. A group of buttons alone keeps its shared borders, untouched.
 */
import { expect, test, type Locator } from "@playwright/test";

import { openDemo, resolveColour, roleColour, settled, shadowLayers } from "./fixture";

const look = (locator: Locator) =>
  locator.evaluate((el) => {
    const style = window.getComputedStyle(el);
    return {
      border: [
        style.borderTopWidth,
        style.borderRightWidth,
        style.borderBottomWidth,
        style.borderLeftWidth,
      ],
      borderColor: style.borderLeftColor,
      radius: style.borderTopLeftRadius,
      radiusEnd: style.borderTopRightRadius,
      color: style.color,
      background: style.backgroundColor,
      shadow: style.boxShadow,
      opacity: style.opacity,
      padding: style.paddingTop,
      gap: style.columnGap,
      height: el.getBoundingClientRect().height,
    };
  });

const GROUP = '[data-slot="button-group"]';

/** A ring, read off a box-shadow: `<colour> 0px 0px 0px <n>px`, never inset. */
const RING = /\s0px 0px 0px [1-9]\d*px(?!\s+inset)/;

/** The same colour: red, green and blue within a rounding error, and the alpha when both have one. */
const near = (a: ArrayLike<number>, b: ArrayLike<number>, tolerance = 6) =>
  [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tolerance) &&
  (a.length < 4 || b.length < 4 || Math.abs(a[3] - b[3]) <= 8);

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("an Input in a group: one outlined piece, 28px, the surface of a lone Input", async ({
      page,
    }) => {
      await openDemo(page, "input/overview");
      const lone = await look(page.locator('[data-slot="input"]').first());

      await openDemo(page, "button-group/text-input");
      const group = page.locator(GROUP).first();
      const resting = await look(group);
      expect(resting.border, "a 1px border all round").toEqual(["1px", "1px", "1px", "1px"]);
      expect(
        near(await resolveColour(page, resting.borderColor), await roleColour(page, "input")),
        "the border is --input",
      ).toBe(true);
      expect(resting.background, "the fill is the lone Input's").toBe(lone.background);
      expect(resting.radius, "the radius is the lone Input's").toBe(lone.radius);
      expect(resting.padding, "no padding").toBe("0px");
      expect(resting.gap, "no gap").toBe("normal");
      expect(resting.height, "as tall as a lone Input").toBeCloseTo(28, 0);
      expect(resting.shadow, "no inner line").not.toMatch(/inset/);
    });

    test("its pieces are flat, square inside the border, and split by 1px --input lines", async ({
      page,
    }) => {
      await openDemo(page, "button-group/text-input");
      const group = page.locator(GROUP).first();
      const pieces = await group.locator(":scope > *").all();
      expect(pieces).toHaveLength(3);
      const input = await roleColour(page, "input");
      for (const [index, piece] of pieces.entries()) {
        const own = await look(piece);
        expect(own.background, `piece ${index} has no fill`).toBe("rgba(0, 0, 0, 0)");
        expect(
          shadowLayers(own.shadow).filter((layer) => layer.spread !== 0 || layer.blur !== 0),
          `piece ${index} has no shadow or ring of its own: ${own.shadow}`,
        ).toEqual([]);
        // The first piece has no seam; every other one has `border-inline-start` of --input.
        expect(own.border, `piece ${index}: the seam is the start edge`).toEqual(
          index === 0 ? ["0px", "0px", "0px", "0px"] : ["0px", "0px", "0px", "1px"],
        );
        if (index > 0) {
          expect(
            near(await resolveColour(page, own.borderColor), input),
            `piece ${index}: the seam is --input`,
          ).toBe(true);
        }
        // The outer corners follow the border's inner radius; the middle has none.
        if (index === 1)
          expect([own.radius, own.radiusEnd], "the middle is square").toEqual(["0px", "0px"]);
      }
      expect((await look(pieces[0])).radius, "the first piece rounds its start").not.toBe("0px");
      expect((await look(pieces[2])).radiusEnd, "the last piece rounds its end").not.toBe("0px");
    });

    test("the prefix and the suffix are --muted-foreground", async ({ page }) => {
      await openDemo(page, "button-group/text-input");
      const muted = await roleColour(page, "muted-foreground");
      for (const text of await page.locator('[data-slot="button-group-text"]').all()) {
        expect(near(await resolveColour(page, (await look(text)).color), muted)).toBe(true);
      }
    });

    test("focusing the input rings the whole group, not the input", async ({ page }) => {
      await openDemo(page, "button-group/text-input");
      const group = page.locator(GROUP).first();
      const input = group.getByRole("textbox", { name: "Address" });

      const resting = await look(group);
      expect(resting.shadow).not.toMatch(RING);
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await settled(page);
      const focused = await look(group);
      expect(focused.shadow, "the group wears the field ring").toMatch(
        /\s0px 0px 0px 3px(?!\s+inset)/,
      );
      expect(focused.shadow, "and no inner line").not.toMatch(/inset/);
      const border = await resolveColour(page, focused.borderColor);
      expect(near(border, await roleColour(page, "focus-edge")), "the border is --focus-edge").toBe(
        true,
      );
      expect(
        near(border, await resolveColour(page, resting.borderColor)),
        "the border changed from its resting colour",
      ).toBe(false);
      expect((await look(input)).shadow, "the input draws no ring of its own").not.toMatch(RING);
    });

    test("an inner button that takes focus shows its own ring, and the group drops its", async ({
      page,
    }) => {
      await openDemo(page, "button-group/text-input");
      const group = page.locator(GROUP).first();
      const button = group.getByRole("button", { name: "Check" });
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await expect(button).toBeFocused();
      await settled(page);
      expect((await look(button)).shadow, "the button is its own Tab stop").toMatch(RING);
      expect((await look(group)).shadow).not.toMatch(RING);
    });

    test("clicking the prefix or the empty fill focuses the input", async ({ page }) => {
      await openDemo(page, "button-group/text-input");
      // A label prefix moves focus natively; a plain text prefix does it by hand.
      const address = page.getByRole("textbox", { name: "Address" });
      await page.getByText("https://").first().click();
      await expect(address).toBeFocused();

      const site = page.locator(GROUP).nth(1);
      const input = site.getByRole("textbox", { name: "Site" });
      await site.locator('[data-slot="button-group-text"]').first().click();
      await expect(input).toBeFocused();
    });

    test("an invalid input turns the group's border destructive, and on focus its ring too", async ({
      page,
    }) => {
      await openDemo(page, "button-group/text-input");
      const plain = await look(page.locator(GROUP).first());

      await openDemo(page, "button-group/input-states");
      const invalid = page.locator(GROUP).first();
      const destructive = await roleColour(page, "destructive");
      const resting = await look(invalid);
      const border = await resolveColour(page, resting.borderColor);
      expect(near(border.slice(0, 3), destructive), "the resting border is destructive").toBe(true);
      // `/50` of it in dark, as `Input`'s border is.
      expect(border[3] / 255).toBeCloseTo(scheme === "dark" ? 0.5 : 1, 1);
      expect(resting.background, "the fill stays the field's own").toBe(plain.background);

      await invalid.getByRole("textbox", { name: "Alert webhook" }).focus();
      await settled(page);
      const focused = await look(invalid);
      expect(focused.shadow).toMatch(RING);
      const ringLayer = shadowLayers(focused.shadow).find(
        (layer) => !layer.inset && layer.spread === 3,
      )!;
      expect(
        near((await resolveColour(page, ringLayer.colour)).slice(0, 3), destructive),
        "the ring is destructive",
      ).toBe(true);
      expect(
        near((await resolveColour(page, focused.borderColor)).slice(0, 3), destructive),
        "the focused border stays destructive, never the neutral one",
      ).toBe(true);
    });

    test("a disabled input fades the fill and the border and dims itself; the prefix stays readable", async ({
      page,
    }) => {
      await openDemo(page, "button-group/input-states");
      const [enabled, disabled] = await page.locator(GROUP).all();
      expect((await look(disabled)).background, "the fill fades").not.toBe(
        (await look(enabled)).background,
      );
      expect(
        (await resolveColour(page, (await look(disabled)).borderColor))[3],
        "the border fades with the fill",
      ).toBeLessThan((await resolveColour(page, (await look(enabled)).borderColor))[3]);
      expect((await look(disabled.getByRole("textbox"))).opacity).toBe("0.5");
      expect((await look(disabled.getByRole("button", { name: "Verify" }))).opacity).toBe("0.5");
      // The group itself is not dimmed, so the prefix text keeps its contrast.
      expect((await look(disabled)).opacity).toBe("1");
      expect((await look(disabled.getByText("https://"))).opacity).toBe("1");
    });

    test("a group of buttons alone keeps its shared borders and no fill", async ({ page }) => {
      await openDemo(page, "button-group/overview");
      const group = page.locator(GROUP).first();
      const own = await look(group);
      expect(own.background).toBe("rgba(0, 0, 0, 0)");
      expect(own.padding).toBe("0px");
      const [first, , last] = await group.locator(":scope > *").all();
      expect((await look(first)).border[1], "the first segment keeps its right edge").toBe("1px");
      expect((await look(last)).border[3], "the next one gives up its left edge").toBe("0px");
    });
  });
}
