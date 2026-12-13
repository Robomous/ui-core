/**
 * InputGroup in a real browser: the click-to-focus of its addons and its fill, the filled compound
 * field (#264), whose line, focus, invalid and disabled states belong to the whole piece, and the
 * `outline` variant, which the text fields built on the group (SearchInput, NumberStepper, Combobox,
 * Command) keep.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, resolveColour, roleColour, settled, shadowLayers } from "./fixture";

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

const look = (locator: Locator) =>
  locator.evaluate((el) => {
    const style = window.getComputedStyle(el);
    return {
      borderWidth: style.borderTopWidth,
      borderColor: style.borderTopColor,
      background: style.backgroundColor,
      shadow: style.boxShadow,
      opacity: style.opacity,
      padding: style.paddingTop,
      height: el.getBoundingClientRect().height,
    };
  });

/** The layers of a `box-shadow` that paint something: not `none`, not a transparent resting layer. */
const drawn = (shadow: string) =>
  shadowLayers(shadow).filter((layer) => layer.colour.replace(/\s/g, "") !== "rgba(0,0,0,0)");

/** The focus ring: an outset layer with a spread. The field's is 2px in light and 1px in dark. */
const ring = (shadow: string) =>
  shadowLayers(shadow).filter((layer) => !layer.inset && layer.blur === 0 && layer.spread > 0);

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
  test.describe(`a read-only value with a copy button, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("keyboard focus darkens the group's line and draws no ring", async ({ page }) => {
      // The filled group has no border to darken (#264): the 1px line is the focus indicator, from
      // `--input` at rest to `--focus-edge`, and never a ring (#210).
      await openDemo(page, "input/read-only");
      const group = page.locator('[data-slot="input-group"]');
      expect(near(await line(page, group), await roleColour(page, "input"))).toBe(true);
      expect(ring((await look(group)).shadow)).toEqual([]);

      await page.keyboard.press("Tab");
      await expect(page.getByRole("textbox", { name: "Account ID" })).toBeFocused();
      await settled(page);
      expect(
        near(await line(page, group), await roleColour(page, "focus-edge")),
        "the line is the focus indicator",
      ).toBe(true);
      expect(
        ring((await look(group)).shadow),
        "no ring around a value that cannot be edited",
      ).toEqual([]);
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

for (const scheme of ["light", "dark"] as const) {
  test.describe(`the filled compound field, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("is a fill held by a 1px --input line, with no border, 28px by default and 32px at lg", async ({
      page,
    }) => {
      await openDemo(page, "input-group/segments");
      const [regular, large] = await page.locator('[data-slot="input-group"]').all();
      const own = await look(regular);
      expect(own.borderWidth).toBe("0px");
      expect(own.background).not.toBe("rgba(0, 0, 0, 0)");
      expect(own.height).toBeCloseTo(28, 0);
      expect((await look(large)).height).toBeCloseTo(32, 0);
      expect(near(await line(page, regular), await roleColour(page, "input"))).toBe(true);
      const pill = regular.locator('[data-slot="input-group-addon"]');
      expect((await look(pill)).borderWidth, "the segment pill has no divider").toBe("0px");
    });

    test("focusing the input rings the whole group and draws the 1px --focus-edge line, not the input", async ({
      page,
    }) => {
      await openDemo(page, "input-group/with-addons");
      const group = page.locator('[data-slot="input-group"]');
      const input = page.getByRole("textbox", { name: "Search" });
      const resting = await line(page, group);
      expect(ring((await look(group)).shadow)).toEqual([]);
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await settled(page);
      const rings = ring((await look(group)).shadow);
      expect(rings, "the group wears the field ring").toHaveLength(1);
      expect(rings[0].spread, "2px in light, 1px in dark").toBe(scheme === "dark" ? 1 : 2);
      const focused = await line(page, group);
      expect(near(focused, await roleColour(page, "focus-edge")), "the line is --focus-edge").toBe(
        true,
      );
      expect(near(focused, resting), "the line changed from its resting colour").toBe(false);
      expect(ring((await look(input)).shadow), "the input draws no ring of its own").toEqual([]);
    });

    test("an inner button that takes focus shows its own ring", async ({ page }) => {
      await openDemo(page, "input-group/with-addons");
      const group = page.locator('[data-slot="input-group"]');
      const button = page.getByRole("button", { name: "Search" });
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await expect(button).toBeFocused();
      await settled(page);
      expect(ring((await look(button)).shadow), "the button is its own Tab stop").toHaveLength(1);
      expect(ring((await look(group)).shadow)).toEqual([]);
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

    test("an invalid control turns the line destructive, and on focus the ring too", async ({
      page,
    }) => {
      await openDemo(page, "input-group/with-addons");
      const valid = page.locator('[data-slot="input-group"]');
      const plain = await look(valid);

      await openDemo(page, "input-group/states");
      const invalid = page.locator('[data-slot="input-group"]').first();
      const destructive = await roleColour(page, "destructive");
      const resting = await line(page, invalid);
      expect(near(resting.slice(0, 3), destructive), "the resting line is destructive").toBe(true);
      // `/50` of it in dark, as `Input`'s border is.
      expect(resting[3] / 255).toBeCloseTo(scheme === "dark" ? 0.5 : 1, 1);
      expect(
        (await look(invalid)).background,
        "the fill stays the field's own: the line says invalid",
      ).toBe(plain.background);

      await page.getByRole("textbox", { name: "Site", exact: true }).focus();
      await settled(page);
      const focused = await look(invalid);
      const rings = ring(focused.shadow);
      expect(rings, "the ring wraps the piece").toHaveLength(1);
      const ringColour = await resolveColour(page, rings[0].colour);
      expect(near(ringColour.slice(0, 3), destructive)).toBe(true);
      const focusLine = await line(page, invalid);
      expect(
        near(focusLine.slice(0, 3), destructive),
        "the focused line stays destructive, never the neutral one",
      ).toBe(true);
    });

    test("a disabled control fades the fill and the line and dims itself; the prefix stays readable", async ({
      page,
    }) => {
      await openDemo(page, "input-group/segments");
      const first = page.locator('[data-slot="input-group"]').first();
      const plain = await look(first);
      const plainLine = await line(page, first);
      await openDemo(page, "input-group/states");
      const disabled = page.locator('[data-slot="input-group"]').nth(1);
      expect((await look(disabled)).background, "the fill fades").not.toBe(plain.background);
      expect((await line(page, disabled))[3], "the line fades with the fill").toBeLessThan(
        plainLine[3],
      );
      expect((await look(disabled.getByRole("textbox"))).opacity).toBe("0.5");
      expect((await look(disabled.getByRole("button", { name: "Verify" }))).opacity).toBe("0.5");
      // The group itself is not dimmed, so the prefix text keeps its contrast.
      expect((await look(disabled)).opacity).toBe("1");
      expect((await look(disabled.getByText("https://"))).opacity).toBe("1");
    });
  });

  test.describe(`the outline variant and the fields built on it, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("is the bordered box it was: a --input border, a tint, no inset, no line", async ({
      page,
    }) => {
      await openDemo(page, "input-group/outline");
      const group = page.locator('[data-slot="input-group"]').first();
      const own = await look(group);
      expect(own.borderWidth).toBe("1px");
      expect(
        near(await resolveColour(page, own.borderColor), await roleColour(page, "input")),
      ).toBe(true);
      expect(own.padding, "no inset").toBe("0px");
      expect(own.height).toBeCloseTo(28, 0);
      expect(shadowLayers(own.shadow).filter((layer) => layer.inset)).toEqual([]);
    });

    test("its addons and buttons are flat on the box, and a segment is closed off by a divider", async ({
      page,
    }) => {
      await openDemo(page, "input-group/outline");
      const site = page.locator('[data-slot="input-group"]').nth(1);
      const [start, end] = await site.locator('[data-slot="input-group-addon"]').all();
      const first = await start.evaluate((el) => {
        const style = getComputedStyle(el);
        return { divider: style.borderRightWidth, shadow: style.boxShadow };
      });
      expect(first.divider, "a divider between the prefix and the value").toBe("1px");
      expect(drawn(first.shadow), "no pill: no ring and no shadow").toEqual([]);
      expect((await end.evaluate((el) => getComputedStyle(el).borderLeftWidth)).toString()).toBe(
        "1px",
      );

      const search = page.locator('[data-slot="input-group"]').first();
      const button = search.getByRole("button", { name: "Go" });
      expect(drawn((await look(button)).shadow), "a ghost button is not a pill").toEqual([]);
    });

    test("an invalid one turns its border destructive", async ({ page }) => {
      await openDemo(page, "input-group/outline");
      const invalid = page.locator('[data-slot="input-group"]').nth(2);
      const own = await look(invalid);
      const border = await resolveColour(page, own.borderColor);
      expect(border[0] - border[1], `a destructive border: ${own.borderColor}`).toBeGreaterThan(40);
    });

    const OUTLINED = [
      {
        name: "SearchInput",
        demo: "search-input/overview",
        group: (page: Page) => page.locator('[data-slot="search-input"]'),
      },
      {
        name: "NumberStepper",
        demo: "number-stepper/overview",
        group: (page: Page) => page.locator('[data-slot="number-stepper"] [role="group"]'),
      },
      {
        name: "the Combobox input",
        demo: "combobox/overview",
        group: (page: Page) => page.locator('[data-slot="input-group"]').first(),
      },
      {
        name: "the Command search field",
        demo: "command/inline",
        group: (page: Page) => page.locator('[data-slot="command-input-wrapper"] [role="group"]'),
      },
    ];
    for (const { name, demo, group } of OUTLINED) {
      test(`${name} keeps its visible border and the tint it had`, async ({ page }) => {
        await openDemo(page, demo);
        const own = await look(group(page).first());
        expect(own.borderWidth, "the border is still drawn").toBe("1px");
        expect(
          near(await resolveColour(page, own.borderColor), await roleColour(page, "input")),
          `the border is --input: ${own.borderColor}`,
        ).toBe(true);
        expect(own.padding, "no 2px inset").toBe("0px");
        expect(
          shadowLayers(own.shadow).filter((layer) => layer.inset),
          "no inset line",
        ).toEqual([]);
        // The faint `input` tint, not the opaque `muted` fill of the filled piece.
        const tint = await resolveColour(page, own.background);
        expect(tint[3], `a tint, not the opaque muted fill: ${own.background}`).toBeLessThan(255);
      });
    }
  });
}

/**
 * The group draws the invalid focus ring, not the control inside it: an `Input` or `Textarea`
 * restores a 3px destructive ring on `aria-invalid:focus-visible`, which outranks the group
 * control's `focus-visible:ring-0`, so the control needs its own `aria-invalid:focus-visible:ring-0`.
 * Without it a second 3px ring is drawn inside the group, over the footer or the neighbouring pills.
 */
test.describe("an invalid control inside a group", () => {
  const CONTROLS = [
    {
      demo: "input-group/states",
      control: '[data-slot="input-group-control"][aria-invalid="true"]',
    },
    {
      demo: "input-group/outline",
      control: '[data-slot="input-group-control"][aria-invalid="true"]',
    },
    { demo: "number-stepper/invalid", control: '[data-slot="number-stepper-input"]' },
  ];
  for (const { demo, control } of CONTROLS) {
    test(`${demo}: draws no ring of its own when focused`, async ({ page }) => {
      await openDemo(page, demo);
      const field = page.locator(control).first();
      await field.focus();
      await settled(page);
      const shadow = await field.evaluate((element) => getComputedStyle(element).boxShadow);
      expect(ring(shadow), `the control's own shadow: ${shadow}`).toEqual([]);
    });
  }
});
