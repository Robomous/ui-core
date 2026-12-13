/**
 * Composer's footer in a real layout (#242): it folds by its own width through a container query
 * and never wraps, which jsdom cannot measure. Also the parts that need a real browser: the
 * selection a tool press keeps, and the refusal a real keystroke at the limit triggers.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, resolveColour, roleColour, settled, shadowLayers } from "./fixture";

/** Every visible child of the footer sits on one row: their vertical centres agree. */
async function isOneRow(footer: Locator) {
  return footer.evaluate((element) => {
    const centres = Array.from(element.querySelectorAll<HTMLElement>(":scope > *"))
      .map((child) => child.getBoundingClientRect())
      .filter((box) => box.width > 0 && box.height > 0)
      .map((box) => Math.round(box.top + box.height / 2));
    return centres.length > 0 && centres.every((centre) => Math.abs(centre - centres[0]!) <= 1);
  });
}

test("at full width the toggle and the labelled send button show, on one row", async ({ page }) => {
  await openDemo(page, "composer/overview");
  await expect(page.getByRole("button", { name: "Markdown formatting" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Formatting", exact: true })).toBeHidden();
  await expect(page.getByText("Post note", { exact: true })).toBeVisible();
  expect(await isOneRow(page.locator('[data-slot="composer-footer"]'))).toBe(true);
});

test("under 380px the formatting folds into a menu, and under 300px send keeps only its icon", async ({
  page,
}) => {
  await openDemo(page, "composer/narrow");
  const [wide, narrow] = [
    page.locator('[data-slot="composer"]').nth(0),
    page.locator('[data-slot="composer"]').nth(1),
  ];

  await expect(wide.getByRole("button", { name: "Markdown formatting" })).toBeHidden();
  await expect(wide.getByRole("button", { name: "Formatting", exact: true })).toBeVisible();
  await expect(wide.getByText("Post note", { exact: true })).toBeVisible();

  const send = narrow.getByRole("button", { name: "Post note" });
  await expect(send).toBeVisible();
  const box = await send.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(box!.height + 1);

  for (const footer of await page.locator('[data-slot="composer-footer"]').all()) {
    expect(await isOneRow(footer)).toBe(true);
  }
});

test("a tool formats the selection and keeps it selected, with focus in the textarea", async ({
  page,
}) => {
  await openDemo(page, "composer/overview");
  const note = page.getByRole("textbox", { name: "Incident note" });
  await note.fill("make this bold");
  await note.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(10, 14));
  await page.getByRole("button", { name: "Markdown formatting" }).click();
  await page.getByRole("button", { name: "Bold" }).click();
  await expect(note).toHaveValue("make this **bold**");
  await expect(note).toBeFocused();
  expect(
    await note.evaluate((element: HTMLTextAreaElement) => [
      element.selectionStart,
      element.selectionEnd,
    ]),
  ).toEqual([12, 16]);
});

test("focus in the textarea rings the whole composer", async ({ page }) => {
  await openDemo(page, "composer/overview");
  const composer = page.locator('[data-slot="composer"]');
  const ring = () => composer.evaluate((element) => getComputedStyle(element).boxShadow);
  const resting = await ring();
  await page.getByRole("textbox", { name: "Incident note" }).focus();
  await expect.poll(ring).not.toBe(resting);
});

test("undo takes back a format and nothing typed before it", async ({ page }) => {
  await openDemo(page, "composer/overview");
  const note = page.getByRole("textbox", { name: "Incident note" });
  await note.click();
  await page.keyboard.type("make this bold");
  await note.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(10, 14));
  await page.keyboard.press("ControlOrMeta+B");
  await expect(note).toHaveValue("make this **bold**");
  await page.keyboard.press("ControlOrMeta+Z");
  await expect(note).toHaveValue("make this bold");
});

test("a key refused at the limit is announced politely", async ({ page }) => {
  await openDemo(page, "composer/count");
  const full = page.getByRole("textbox", { name: "At the limit" });
  await full.focus();
  await full.press("End");
  await page.keyboard.type("x");
  const composer = page.locator('[data-slot="composer"]').nth(2);
  await expect(composer.locator('[aria-live="polite"]')).toHaveText("Limit of 120 characters");
});

/**
 * A Composer reads as a Textarea (#273): the outline surface, so its edge, radius and tint are the
 * Textarea's, with no inset padding or inset line of the filled compound field, and the footer is
 * split from the text by a 1px line of the same `--input` edge. The Textarea of another demo is the
 * reference, so the two cannot drift apart.
 */
test.describe("surface", () => {
  const surface = (locator: Locator) =>
    locator.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        borderWidth: style.borderTopWidth,
        borderColor: style.borderTopColor,
        radius: style.borderTopLeftRadius,
        background: style.backgroundColor,
        padding: style.paddingTop,
        shadow: style.boxShadow,
      };
    });
  const open = async (page: Page, demo: string, theme: "light" | "dark") => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await openDemo(page, demo);
    await expect(page.locator("html")).toHaveClass(
      theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/,
    );
  };

  for (const theme of ["light", "dark"] as const) {
    test(`in ${theme} it has the Textarea's edge, radius and tint, and no filled inset`, async ({
      page,
    }) => {
      await open(page, "textarea/overview", theme);
      const textarea = await surface(page.locator('[data-slot="textarea"]').first());
      await open(page, "composer/overview", theme);
      const composer = await surface(page.locator('[data-slot="composer"]'));

      expect(composer.borderWidth, "a 1px edge").toBe("1px");
      expect(composer.borderColor, "the Textarea's edge").toBe(textarea.borderColor);
      expect(composer.radius, "the Textarea's radius").toBe(textarea.radius);
      expect(composer.background, "the Textarea's tint").toBe(textarea.background);
      expect(composer.padding, "no 2px inset of the filled field").toBe("0px");
      expect(
        composer.shadow.replace(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px,? ?/g, "").trim(),
        "no inset line at rest",
      ).toMatch(/^(none)?$/);
    });

    test(`in ${theme} the footer is split from the text by a 1px line of --input`, async ({
      page,
    }) => {
      await open(page, "composer/overview", theme);
      const footer = await page.locator('[data-slot="composer-footer"]').evaluate((element) => {
        const style = getComputedStyle(element);
        return { width: style.borderTopWidth, colour: style.borderTopColor };
      });
      expect(footer.width).toBe("1px");
      const input = await roleColour(page, "input");
      const line = await resolveColour(page, footer.colour);
      expect([0, 1, 2, 3].every((i) => Math.abs(line[i]! - input[i]!) <= 6)).toBe(true);
    });
  }
});

/**
 * An invalid Composer keeps what an invalid Textarea has: a destructive edge, no ring at rest, a 3px
 * ring at 30% of `--destructive` on focus, and no hover veil. The demo is invalid once a send of
 * too short a note is refused.
 */
test.describe("invalid", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`in ${theme} it has a destructive edge, a 3px ring on focus and no veil on hover`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await openDemo(page, "composer/invalid");
      const composer = page.locator('[data-slot="composer"]');
      const note = page.getByRole("textbox", { name: "Incident note" });
      await page.getByRole("button", { name: "Post note" }).click();
      await expect(note).toHaveAttribute("aria-invalid", "true");
      await page.mouse.move(0, 0);
      await note.blur();
      await settled(page);

      const read = () =>
        composer.evaluate((element) => {
          const style = getComputedStyle(element);
          return {
            border: style.borderTopColor,
            shadow: style.boxShadow,
            image: style.backgroundImage,
          };
        });
      const resting = await read();
      const border = await resolveColour(page, resting.border);
      expect(border[0] - border[1], "the edge is destructive").toBeGreaterThan(40);
      expect(
        shadowLayers(resting.shadow).filter((layer) => !layer.inset && layer.spread > 0),
        "no ring at rest",
      ).toEqual([]);

      // Hovered while invalid: no veil.
      const box = (await composer.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await settled(page);
      expect((await read()).image, "no veil on an invalid composer").toBe("none");
      await page.mouse.move(0, 0);

      // Focused: the ring is 3px, `--destructive` at 30%.
      await note.focus();
      await settled(page);
      const focused = await read();
      const rings = shadowLayers(focused.shadow).filter(
        (layer) => !layer.inset && layer.blur === 0 && layer.spread > 0,
      );
      expect(rings, focused.shadow).toHaveLength(1);
      expect(rings[0]!.spread, "the ring is 3px").toBe(3);
      const ring = await resolveColour(page, rings[0]!.colour);
      const destructive = await roleColour(page, "destructive");
      expect(ring[3] / 255, "the ring is 30%").toBeCloseTo(0.3, 1);
      // The ring belongs to the composer: the textarea inside draws none of its own.
      const own = await note.evaluate((element) => getComputedStyle(element).boxShadow);
      expect(
        shadowLayers(own).filter((layer) => !layer.inset && layer.spread > 0),
        `the textarea draws no ring: ${own}`,
      ).toEqual([]);
      expect(
        [0, 1, 2].every((i) => Math.abs(ring[i]! - destructive[i]!) <= 6),
        `the ring is --destructive: ${rings[0]!.colour}`,
      ).toBe(true);
    });
  }
});
