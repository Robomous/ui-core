/**
 * ButtonGroup's shared edges in a real browser, on the demo that puts an Input between text and a
 * button. The group drops the border where two segments meet; an Input must keep all four of its
 * own, or its focus colour has no left edge to land on and the ring reads as lopsided.
 */
import { expect, test, type Locator } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const sides = (locator: Locator) =>
  locator.evaluate((el) => {
    const style = window.getComputedStyle(el);
    return {
      left: { width: style.borderLeftWidth, color: style.borderLeftColor },
      right: { width: style.borderRightWidth, color: style.borderRightColor },
      shadow: style.boxShadow,
    };
  });

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("an Input between text and a button keeps both borders, with no gap and no doubled edge", async ({
      page,
    }) => {
      await openDemo(page, "button-group/text-input");
      const group = page.getByRole("group").first();
      const prefix = group.locator('[data-slot="button-group-text"]');
      const input = group.getByRole("textbox", { name: "Address" });

      const own = await sides(input);
      expect(own.left.width).toBe("1px");
      expect(own.right.width).toBe("1px");
      expect(own.left.color).toBe(own.right.color);

      // The input's left border is the seam: the text beside it gives up its right one.
      expect((await sides(prefix)).right.width).toBe("0px");
      const [textBox, inputBox] = await Promise.all([prefix.boundingBox(), input.boundingBox()]);
      expect(inputBox!.x).toBeCloseTo(textBox!.x + textBox!.width, 1);
    });

    test("an Input after a separator leaves the seam to the separator, with no doubled edge", async ({
      page,
    }) => {
      await openDemo(page, "button-group/split");
      const group = page.getByRole("group").nth(1);
      const separator = group.locator('[data-slot="button-group-separator"]');
      const input = group.getByRole("textbox", { name: "Query" });

      const own = await sides(input);
      expect(own.left.width).toBe("0px");
      expect(own.right.width).toBe("1px");
      const [sepBox, inputBox] = await Promise.all([separator.boundingBox(), input.boundingBox()]);
      expect(sepBox!.width).toBeCloseTo(1, 1);
      expect(inputBox!.x).toBeCloseTo(sepBox!.x + sepBox!.width, 1);
    });

    test("a focused Input in a group wears the same soft focus as a lone Input, border on every side", async ({
      page,
    }) => {
      await openDemo(page, "input/overview");
      await page.keyboard.press("Tab");
      await settled(page);
      const lone = await sides(page.locator('[data-slot="input"]').first());

      await openDemo(page, "button-group/text-input");
      const input = page.getByRole("group").first().getByRole("textbox", { name: "Address" });
      await input.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await settled(page);
      const grouped = await sides(input);

      expect(grouped.left.width).toBe("1px");
      expect(grouped.left.color).toBe(grouped.right.color);
      expect(grouped.left.color).toBe(lone.left.color);
      expect(grouped.shadow).toBe(lone.shadow);
    });
  });
}
