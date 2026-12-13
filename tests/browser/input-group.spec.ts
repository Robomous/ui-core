/**
 * InputGroup in a real browser: the click-to-focus of its addons and its field, the default
 * `outline` surface (#278), which is the surface of a lone Input and whose border, focus, invalid
 * state and segment dividers belong to the whole piece, the opt-in `filled` compound field (#264),
 * and the text fields built on the group (SearchInput, NumberStepper, Combobox, Command).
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

/** The focus ring: an outset layer with a spread. The field's is 3px, as the soft focus is. */
const ring = (shadow: string) =>
  shadowLayers(shadow).filter((layer) => !layer.inset && layer.blur === 0 && layer.spread > 0);

/** The 1px inset line the opt-in filled piece draws (#264), as a resolved `[r, g, b, a]`. */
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

    test("keyboard focus darkens the group's border and draws no ring", async ({ page }) => {
      // Read-only (#210): the border alone is the focus indicator, from `--input` at rest to
      // `--focus-edge`, and never a ring.
      await openDemo(page, "input/read-only");
      const group = page.locator('[data-slot="input-group"]');
      const edge = async () => resolveColour(page, (await look(group)).borderColor);
      expect(near(await edge(), await roleColour(page, "input"))).toBe(true);
      expect(ring((await look(group)).shadow)).toEqual([]);

      await page.keyboard.press("Tab");
      await expect(page.getByRole("textbox", { name: "Account ID" })).toBeFocused();
      await settled(page);
      expect(
        near(await edge(), await roleColour(page, "focus-edge")),
        "the border is the focus indicator",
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
  test.describe(`the default outline field, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("is the surface of a lone Input: a 1px --input border, the same tint, 28px and 32px at lg", async ({
      page,
    }) => {
      await openDemo(page, "input/overview");
      const lone = await look(page.locator('[data-slot="input"]').first());

      await openDemo(page, "input-group/segments");
      const [regular, large] = await page.locator('[data-slot="input-group"]').all();
      const own = await look(regular);
      expect(own.borderWidth).toBe("1px");
      expect(
        near(await resolveColour(page, own.borderColor), await roleColour(page, "input")),
        "the border is --input",
      ).toBe(true);
      expect(own.background, "the tint is the lone Input's").toBe(lone.background);
      expect(own.padding, "no inset").toBe("0px");
      expect(own.height).toBeCloseTo(28, 0);
      expect((await look(large)).height).toBeCloseTo(32, 0);
      expect(shadowLayers(own.shadow).filter((layer) => layer.inset)).toEqual([]);
    });

    test("its segments are flat, in --muted-foreground, closed off by a 1px --input divider", async ({
      page,
    }) => {
      await openDemo(page, "input-group/overview");
      const group = page.locator('[data-slot="input-group"]');
      const [start, end] = await group.locator('[data-slot="input-group-addon"]').all();
      const input = await roleColour(page, "input");
      const muted = await roleColour(page, "muted-foreground");
      const edges = (el: Element) => {
        const style = getComputedStyle(el);
        return {
          start: [style.borderInlineStartWidth, style.borderInlineStartColor],
          end: [style.borderInlineEndWidth, style.borderInlineEndColor],
          background: style.backgroundColor,
          shadow: style.boxShadow,
          radius: style.borderTopLeftRadius,
          text: getComputedStyle(el.querySelector('[data-slot="input-group-text"]')!).color,
        };
      };
      const first = await start.evaluate(edges);
      const last = await end.evaluate(edges);
      // `border-inline-end` for the start addon, `border-inline-start` for the end one.
      expect(first.end[0], "the start addon is closed by its inline-end edge").toBe("1px");
      expect(first.start[0]).toBe("0px");
      expect(last.start[0], "the end addon is closed by its inline-start edge").toBe("1px");
      expect(last.end[0]).toBe("0px");
      expect(near(await resolveColour(page, String(first.end[1])), input)).toBe(true);
      expect(near(await resolveColour(page, String(last.start[1])), input)).toBe(true);
      for (const addon of [first, last]) {
        expect(addon.background, "no fill").toBe("rgba(0, 0, 0, 0)");
        expect(drawn(addon.shadow), "no pill: no ring and no shadow").toEqual([]);
        expect(addon.radius, "no corner of its own").toBe("0px");
        expect(near(await resolveColour(page, addon.text), muted), "the text is muted").toBe(true);
      }
    });

    test("a ghost button is flat on the box, not a pill", async ({ page }) => {
      await openDemo(page, "input-group/with-addons");
      const button = page.getByRole("button", { name: "Search" });
      expect(drawn((await look(button)).shadow)).toEqual([]);
      expect((await look(button)).background).toBe("rgba(0, 0, 0, 0)");
    });

    test("focusing the input rings the whole group with the 3px field ring and darkens the border", async ({
      page,
    }) => {
      await openDemo(page, "input-group/with-addons");
      const group = page.locator('[data-slot="input-group"]');
      const input = page.getByRole("textbox", { name: "Search" });
      const resting = await look(group);
      expect(ring(resting.shadow)).toEqual([]);
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await settled(page);
      const focused = await look(group);
      const rings = ring(focused.shadow);
      expect(rings, "the group wears the field ring").toHaveLength(1);
      expect(rings[0].spread, "3px in both themes").toBe(3);
      expect(
        shadowLayers(focused.shadow).filter((layer) => layer.inset),
        "no inner line",
      ).toEqual([]);
      const border = await resolveColour(page, focused.borderColor);
      expect(near(border, await roleColour(page, "focus-edge")), "the border is --focus-edge").toBe(
        true,
      );
      expect(near(border, await resolveColour(page, resting.borderColor))).toBe(false);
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

    test("clicking the prefix, the suffix or the field itself focuses the input", async ({
      page,
    }) => {
      await openDemo(page, "input-group/overview");
      const input = page.getByRole("textbox", { name: "Subdomain" });
      await page.getByText("https://").click();
      await expect(input).toBeFocused();
      await page.getByText(".robomous.app").click();
      await expect(input).toBeFocused();

      await page.locator("body").click({ position: { x: 1, y: 1 } });
      await expect(input).not.toBeFocused();
      // The 1px border at the group's left edge belongs to the group itself, not to a piece.
      const box = (await page.locator('[data-slot="input-group"]').boundingBox())!;
      await page.mouse.click(box.x + 0.5, box.y + box.height / 2);
      await expect(input).toBeFocused();
    });

    test("an invalid control turns the border destructive, and on focus the ring too", async ({
      page,
    }) => {
      await openDemo(page, "input-group/with-addons");
      const plain = await look(page.locator('[data-slot="input-group"]'));

      await openDemo(page, "input-group/states");
      const invalid = page.locator('[data-slot="input-group"]').first();
      const destructive = await roleColour(page, "destructive");
      const resting = await look(invalid);
      const border = await resolveColour(page, resting.borderColor);
      expect(near(border.slice(0, 3), destructive), "the resting border is destructive").toBe(true);
      expect(resting.background, "the fill stays the field's own").toBe(plain.background);

      await page.getByRole("textbox", { name: "Site", exact: true }).focus();
      await settled(page);
      const focused = await look(invalid);
      const rings = ring(focused.shadow);
      expect(rings, "the ring wraps the piece").toHaveLength(1);
      expect(rings[0].spread).toBe(3);
      const ringColour = await resolveColour(page, rings[0].colour);
      expect(near(ringColour.slice(0, 3), destructive)).toBe(true);
      expect(
        near((await resolveColour(page, focused.borderColor)).slice(0, 3), destructive),
        "the focused border stays destructive, never the neutral one",
      ).toBe(true);
    });

    test("a disabled control dims itself and its button; the prefix stays readable", async ({
      page,
    }) => {
      await openDemo(page, "input-group/states");
      const disabled = page.locator('[data-slot="input-group"]').nth(1);
      expect((await look(disabled.getByRole("textbox"))).opacity).toBe("0.5");
      expect((await look(disabled.getByRole("button", { name: "Verify" }))).opacity).toBe("0.5");
      // The group itself is not dimmed, so the prefix text keeps its contrast.
      expect((await look(disabled)).opacity).toBe("1");
      expect((await look(disabled.getByText("https://"))).opacity).toBe("1");
    });
  });

  test.describe(`the opt-in filled compound field, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("stays a fill held by a 1px --input line, with no border, and its segment is an inset pill", async ({
      page,
    }) => {
      await openDemo(page, "input-group/filled");
      const [search, site] = await page.locator('[data-slot="input-group"]').all();
      const own = await look(search);
      expect(own.borderWidth).toBe("0px");
      expect(own.background).not.toBe("rgba(0, 0, 0, 0)");
      expect(own.padding, "a 2px inset").toBe("2px");
      expect(near(await line(page, search), await roleColour(page, "input"))).toBe(true);
      const pill = site.locator('[data-slot="input-group-addon"]').first();
      expect((await look(pill)).borderWidth, "the segment pill has no divider").toBe("0px");
      expect((await look(pill)).background, "the pill is lifted off the fill").not.toBe(
        own.background,
      );
    });

    test("focusing the input draws the 3px ring and the 1px --focus-edge line, not on the input", async ({
      page,
    }) => {
      await openDemo(page, "input-group/filled");
      const group = page.locator('[data-slot="input-group"]').first();
      const input = page.getByRole("textbox", { name: "Search" });
      const resting = await line(page, group);
      expect(ring((await look(group)).shadow)).toEqual([]);
      await page.keyboard.press("Tab");
      await expect(input).toBeFocused();
      await settled(page);
      const rings = ring((await look(group)).shadow);
      expect(rings, "the group wears the field ring").toHaveLength(1);
      expect(rings[0].spread, "3px in both themes").toBe(3);
      const focused = await line(page, group);
      expect(near(focused, await roleColour(page, "focus-edge")), "the line is --focus-edge").toBe(
        true,
      );
      expect(near(focused, resting), "the line changed from its resting colour").toBe(false);
      expect(ring((await look(input)).shadow), "the input draws no ring of its own").toEqual([]);
    });

    test("an invalid control turns the line destructive, and on focus the ring too", async ({
      page,
    }) => {
      await openDemo(page, "input-group/filled");
      const invalid = page.locator('[data-slot="input-group"]').nth(2);
      const destructive = await roleColour(page, "destructive");
      const resting = await line(page, invalid);
      expect(near(resting.slice(0, 3), destructive), "the resting line is destructive").toBe(true);
      expect(resting[3] / 255).toBeCloseTo(scheme === "dark" ? 0.5 : 1, 1);

      await page.getByRole("textbox", { name: "Host" }).focus();
      await settled(page);
      const rings = ring((await look(invalid)).shadow);
      expect(rings, "the ring wraps the piece").toHaveLength(1);
      expect(near((await resolveColour(page, rings[0].colour)).slice(0, 3), destructive)).toBe(
        true,
      );
      expect(
        near((await line(page, invalid)).slice(0, 3), destructive),
        "the focused line stays destructive, never the neutral one",
      ).toBe(true);
    });
  });

  test.describe(`the fields built on the group, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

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
      demo: "input-group/filled",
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
