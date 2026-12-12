/**
 * InputGroup in a real browser: the click-to-focus of its addons and its fill, and the filled
 * compound field (#264), whose focus, invalid and disabled states belong to the whole piece.
 */
import { expect, test, type Locator } from "@playwright/test";

import { openDemo, settled } from "./fixture";

test("clicking the addon text of a textarea group focuses the textarea", async ({ page }) => {
  await openDemo(page, "input-group/with-textarea");
  await page.getByText("Comment", { exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Comment" })).toBeFocused();
});

test("clicking the counter in the footer addon focuses the textarea, and the button keeps its own focus", async ({
  page,
}) => {
  await openDemo(page, "input-group/with-textarea");
  const comment = page.getByRole("textbox", { name: "Comment" });
  await comment.fill("Looks right");
  await page.getByText("11/200").click();
  await expect(comment).toBeFocused();
  await page.getByRole("button", { name: "Post" }).click();
  await expect(page.getByRole("button", { name: "Post" })).toBeFocused();
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(`a read-only value with a copy button, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("keyboard focus draws a 1px edge on the group and no 3px ring", async ({ page }) => {
      // The filled group has no border to darken (#264), so the read-only focus is the hairline
      // the border would have been: `focus-edge-soft`, never the soft 3px ring (#210).
      await openDemo(page, "input/read-only");
      const group = page.locator('[data-slot="input-group"]');
      const shadow = () => group.evaluate((el) => window.getComputedStyle(el).boxShadow);
      expect(await shadow()).not.toMatch(/\s0px 0px 0px 1px/);

      await page.keyboard.press("Tab");
      await expect(page.getByRole("textbox", { name: "Account ID" })).toBeFocused();
      await settled(page);
      const focused = await shadow();
      expect(focused, "the 1px edge is the focus indicator").toMatch(/\s0px 0px 0px 1px/);
      expect(focused, "no 3px ring around a value that cannot be edited").not.toMatch(
        /\s3px(\s|$|,)/,
      );
    });

    test("the copy button copies the value and announces Copied", async ({ page }) => {
      // Reading the clipboard back needs a permission only Chromium has, so the write is recorded
      // instead: the test sees exactly what the button handed to the clipboard, in every engine.
      await page.addInitScript(() => {
        const writes: string[] = [];
        (window as unknown as { __writes: string[] }).__writes = writes;
        Object.defineProperty(navigator.clipboard, "writeText", {
          configurable: true,
          value: async (text: string) => {
            writes.push(text);
          },
        });
      });
      await openDemo(page, "input/read-only");
      const button = page.getByRole("button", { name: "Copy account ID" });
      await button.click();
      await expect(page.getByText("Copied", { exact: true })).toBeAttached();
      await expect(button).toHaveAttribute("data-copied", "true");
      expect(
        await page.evaluate(() => (window as unknown as { __writes: string[] }).__writes),
      ).toEqual(["acct-4821-0937"]);
    });
  });
}

const look = (locator: Locator) =>
  locator.evaluate((el) => {
    const style = window.getComputedStyle(el);
    return {
      borderWidth: style.borderTopWidth,
      background: style.backgroundColor,
      shadow: style.boxShadow,
      opacity: style.opacity,
      height: el.getBoundingClientRect().height,
    };
  });

/** The 3px soft ring, read off a box-shadow: `<colour> 0px 0px 0px 3px`. */
const RING = /\s0px 0px 0px 3px/;

for (const scheme of ["light", "dark"] as const) {
  test.describe(`the filled compound field, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("is a fill with no border, 28px by default and 32px at lg", async ({ page }) => {
      await openDemo(page, "input-group/segments");
      const [regular, large] = await page.locator('[data-slot="input-group"]').all();
      const own = await look(regular);
      expect(own.borderWidth).toBe("0px");
      expect(own.background).not.toBe("rgba(0, 0, 0, 0)");
      expect(own.height).toBeCloseTo(28, 0);
      expect((await look(large)).height).toBeCloseTo(32, 0);
      const pill = regular.locator('[data-slot="input-group-addon"]');
      expect((await look(pill)).borderWidth, "the segment pill has no divider").toBe("0px");
    });

    test("focusing the input rings the whole group, not the input", async ({ page }) => {
      await openDemo(page, "input-group/with-addons");
      const group = page.locator('[data-slot="input-group"]');
      const input = page.getByRole("textbox", { name: "Search" });
      expect((await look(group)).shadow).not.toMatch(RING);
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await settled(page);
      expect((await look(group)).shadow, "the group wears the soft ring").toMatch(RING);
      expect((await look(input)).shadow, "the input draws no ring of its own").not.toMatch(RING);
    });

    test("an inner button that takes focus shows its own ring", async ({ page }) => {
      await openDemo(page, "input-group/with-addons");
      const group = page.locator('[data-slot="input-group"]');
      const button = page.getByRole("button", { name: "Search" });
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await expect(button).toBeFocused();
      await settled(page);
      expect((await look(button)).shadow, "the button is its own Tab stop").toMatch(RING);
      expect((await look(group)).shadow).not.toMatch(RING);
    });

    test("clicking the prefix pill or the empty fill focuses the input", async ({ page }) => {
      await openDemo(page, "input-group/overview");
      const input = page.getByRole("textbox", { name: "Subdomain" });
      await page.getByText("https://").click();
      await expect(input).toBeFocused();
      await page.getByText(".robomous.app").click();
      await expect(input).toBeFocused();

      await page.locator("body").click({ position: { x: 1, y: 1 } });
      await expect(input).not.toBeFocused();
      // The 2px inset at the group's top edge.
      const box = (await page.locator('[data-slot="input-group"]').boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + 1);
      await expect(input).toBeFocused();
    });

    test("an invalid control tints the fill and turns the ring destructive", async ({ page }) => {
      await openDemo(page, "input-group/with-addons");
      const valid = page.locator('[data-slot="input-group"]');
      const plain = await look(valid);
      await page.getByRole("textbox", { name: "Search" }).focus();
      await settled(page);
      const neutralRing = (await look(valid)).shadow;

      await openDemo(page, "input-group/states");
      const invalid = page.locator('[data-slot="input-group"]').first();
      expect((await look(invalid)).background, "the destructive tint").not.toBe(plain.background);
      await page.getByRole("textbox", { name: "Site", exact: true }).focus();
      await settled(page);
      const ring = (await look(invalid)).shadow;
      expect(ring).toMatch(RING);
      expect(ring, "the ring is not the neutral one").not.toBe(neutralRing);
    });

    test("a disabled control fades the fill and dims itself; the prefix stays readable", async ({
      page,
    }) => {
      await openDemo(page, "input-group/segments");
      const plain = await look(page.locator('[data-slot="input-group"]').first());
      await openDemo(page, "input-group/states");
      const disabled = page.locator('[data-slot="input-group"]').nth(1);
      expect((await look(disabled)).background, "the fill fades").not.toBe(plain.background);
      expect((await look(disabled.getByRole("textbox"))).opacity).toBe("0.5");
      expect((await look(disabled.getByRole("button", { name: "Verify" }))).opacity).toBe("0.5");
      // The group itself is not dimmed, so the prefix text keeps its contrast.
      expect((await look(disabled)).opacity).toBe("1");
      expect((await look(disabled.getByText("https://"))).opacity).toBe("1");
    });
  });
}
