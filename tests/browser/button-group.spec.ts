/**
 * ButtonGroup in a real browser. A group that holds an Input is the filled compound field (#264):
 * one fill with no border between its pieces, the field focus ring on the whole group and never on
 * the input alone, an inner button that keeps its own ring, and invalid and disabled states that
 * belong to the whole piece. A group of buttons alone keeps its shared borders, untouched.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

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
      /** Sides that draw a line: wider than 0 and not transparent. */
      drawn: (["Top", "Right", "Bottom", "Left"] as const).filter(
        (side) =>
          style.getPropertyValue(`border-${side.toLowerCase()}-width`) !== "0px" &&
          style.getPropertyValue(`border-${side.toLowerCase()}-color`) !== "rgba(0, 0, 0, 0)",
      ),
      background: style.backgroundColor,
      shadow: style.boxShadow,
      opacity: style.opacity,
      padding: style.paddingTop,
      height: el.getBoundingClientRect().height,
    };
  });

const GROUP = '[data-slot="button-group"]';

/** A ring, read off a box-shadow: `<colour> 0px 0px 0px <n>px`, never inset. */
const RING = /\s0px 0px 0px [1-9]\d*px(?!\s+inset)/;

/** The width of the field's focus ring (#270): 2px in light, 1px in dark. */
const fieldRing = (scheme: "light" | "dark") => (scheme === "dark" ? "1px" : "2px");

/** The 1px inset line a filled piece draws (#264), as a resolved `[r, g, b, a]`. */
async function line(page: Page, locator: Locator) {
  const { shadow } = await look(locator);
  const lines = shadowLayers(shadow).filter((layer) => layer.inset && layer.blur === 0);
  expect(lines, `one inset line in ${shadow}`).toHaveLength(1);
  expect(lines[0].spread, "the line is 1px").toBe(1);
  return resolveColour(page, lines[0].colour);
}

/** The same colour: red, green and blue within a rounding error, and the alpha when both have one. */
const near = (a: ArrayLike<number>, b: ArrayLike<number>, tolerance = 6) =>
  [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tolerance) &&
  (a.length < 4 || b.length < 4 || Math.abs(a[3] - b[3]) <= 8);

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("an Input in a group: one filled piece, 28px, with no border on any piece", async ({
      page,
    }) => {
      await openDemo(page, "button-group/text-input");
      const group = page.locator(GROUP).first();
      const resting = await look(group);
      expect(resting.border).toEqual(["0px", "0px", "0px", "0px"]);
      expect(resting.background, "the group is filled").not.toBe("rgba(0, 0, 0, 0)");
      expect(resting.padding, "a 2px inset").toBe("2px");
      expect(resting.height).toBeCloseTo(28, 0);
      expect(
        near(await line(page, group), await roleColour(page, "input")),
        "the 1px line of --input holds the fill",
      ).toBe(true);

      for (const piece of await group.locator(":scope > *").all()) {
        expect((await look(piece)).drawn, "no border runs between pieces").toEqual([]);
      }
    });

    test("focusing the input rings the whole group, not the input", async ({ page }) => {
      await openDemo(page, "button-group/text-input");
      const group = page.locator(GROUP).first();
      const input = group.getByRole("textbox", { name: "Address" });

      const resting = await line(page, group);
      expect((await look(group)).shadow).not.toMatch(RING);
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await settled(page);
      expect((await look(group)).shadow, "the group wears the field ring").toMatch(
        new RegExp(`\\s0px 0px 0px ${fieldRing(scheme)}(?!\\s+inset)`),
      );
      const focused = await line(page, group);
      expect(near(focused, await roleColour(page, "focus-edge")), "the line is --focus-edge").toBe(
        true,
      );
      expect(near(focused, resting), "the line changed from its resting colour").toBe(false);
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

    test("clicking the prefix pill or the empty fill focuses the input", async ({ page }) => {
      await openDemo(page, "button-group/text-input");
      // A label prefix moves focus natively; a plain text prefix and the fill do it by hand.
      const address = page.getByRole("textbox", { name: "Address" });
      await page.getByText("https://").first().click();
      await expect(address).toBeFocused();

      const site = page.locator(GROUP).nth(1);
      const input = site.getByRole("textbox", { name: "Site" });
      await site.locator('[data-slot="button-group-text"]').first().click();
      await expect(input).toBeFocused();
      await address.focus();
      // The 2px inset at the group's top edge, between the pills.
      const box = (await site.boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + 1);
      await expect(input).toBeFocused();
    });

    test("an invalid input turns the group's line destructive, and on focus its ring too", async ({
      page,
    }) => {
      await openDemo(page, "button-group/text-input");
      const plain = await look(page.locator(GROUP).first());

      await openDemo(page, "button-group/input-states");
      const invalid = page.locator(GROUP).first();
      const destructive = await roleColour(page, "destructive");
      const resting = await line(page, invalid);
      expect(near(resting.slice(0, 3), destructive), "the resting line is destructive").toBe(true);
      // `/50` of it in dark, as `Input`'s border is.
      expect(resting[3] / 255).toBeCloseTo(scheme === "dark" ? 0.5 : 1, 1);
      expect((await look(invalid)).background, "the fill stays the field's own").toBe(
        plain.background,
      );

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
        near((await line(page, invalid)).slice(0, 3), destructive),
        "the focused line stays destructive, never the neutral one",
      ).toBe(true);
    });

    test("a disabled input fades the fill and dims itself; the prefix stays readable", async ({
      page,
    }) => {
      await openDemo(page, "button-group/input-states");
      const [enabled, disabled] = await page.locator(GROUP).all();
      expect((await look(disabled)).background, "the fill fades").not.toBe(
        (await look(enabled)).background,
      );
      expect((await line(page, disabled))[3], "the line fades with the fill").toBeLessThan(
        (await line(page, enabled))[3],
      );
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
