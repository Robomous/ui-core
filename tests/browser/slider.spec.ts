/**
 * Slider (Burbuja, #249) in a real browser: what jsdom cannot compute. A hover changes only the
 * disc's hairline; keyboard focus or a drag turns the disc into a ring around a blue core and shows
 * the value bubble, above the thumb, or beside it when vertical; a pointer that only hovers shows
 * neither. Reduced motion is emulated so the bubble's fade has finished when it is read.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { contrast, type Rgb } from "../theme/contrast";
import { openDemo, settled } from "./fixture";

const THEMES = ["light", "dark"] as const;

async function open(page: Page, demo: string, theme: (typeof THEMES)[number] = "light") {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await openDemo(page, demo);
}

/** A computed colour as sRGB 0..1, through a canvas so any colour space the browser reports works. */
function rgb(page: Page, css: string): Promise<Rgb> {
  return page.evaluate((value) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.fillStyle = "#000";
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255] as Rgb;
  }, css);
}

const style = (locator: Locator) =>
  locator.evaluate((el) => {
    const computed = getComputedStyle(el);
    return {
      background: computed.backgroundColor,
      border: computed.borderTopColor,
      shadow: computed.boxShadow,
    };
  });

const bubbleOf = (thumb: Locator) => thumb.locator('[data-slot="slider-value"]');
const opacity = (locator: Locator) =>
  locator.evaluate((el) => Number(getComputedStyle(el).opacity));

async function tabToThumb(page: Page) {
  const thumb = page.getByRole("slider").first();
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  for (let i = 0; i < 20 && !(await thumb.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(thumb).toBeFocused();
  await settled(page);
  return thumb;
}

for (const theme of THEMES) {
  test(`${theme}: hover changes only the hairline; keyboard focus shows the core and the bubble`, async ({
    page,
  }) => {
    await open(page, "slider/overview", theme);
    const thumb = page.getByRole("slider").first();
    const rest = await style(thumb);
    expect(await opacity(bubbleOf(thumb)), "no bubble at rest").toBe(0);

    await thumb.hover();
    await settled(page);
    const hovered = await style(thumb);
    expect(hovered.border, "hover changes the hairline").not.toBe(rest.border);
    expect(hovered.background, "hover leaves the disc").toBe(rest.background);
    expect(hovered.shadow, "hover adds no ring or glow").toBe(rest.shadow);
    expect(await opacity(bubbleOf(thumb)), "hover shows no bubble").toBe(0);

    await page.mouse.move(0, 0);
    await tabToThumb(page);
    const focused = await style(thumb);
    // The core is the thumb's own background; the disc around it is an inset shadow of the rest fill.
    const core = await rgb(page, focused.background);
    const disc = await rgb(page, rest.background);
    expect(focused.shadow, "the disc becomes a 4px inset ring").toMatch(/0px 0px 0px 4px inset/);
    expect(contrast(core, disc), "the core reads 3:1 against the disc").toBeGreaterThanOrEqual(3);
    expect(await opacity(bubbleOf(thumb)), "focus shows the bubble").toBe(1);
    await expect(bubbleOf(thumb)).toHaveText("60%");
    await expect(thumb).toHaveAttribute("aria-valuenow", "60");
    await expect(thumb).toHaveAttribute("aria-valuetext", "60%");

    // The bubble follows the value.
    await page.keyboard.press("ArrowRight");
    await expect(bubbleOf(thumb)).toHaveText("65%");
  });
}

test("a drag shows the core and the bubble, and letting go hides them", async ({ page }) => {
  await open(page, "slider/overview");
  const thumb = page.getByRole("slider").first();
  const box = (await thumb.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2, { steps: 4 });
  await settled(page);
  await expect(page.locator('[data-slot="slider"]').first()).toHaveAttribute("data-dragging", "");
  expect(await opacity(bubbleOf(thumb)), "a drag shows the bubble").toBe(1);
  expect((await style(thumb)).shadow).toMatch(/0px 0px 0px 4px inset/);

  await page.mouse.up();
  await settled(page);
  await expect(page.locator('[data-slot="slider"]').first()).not.toHaveAttribute("data-dragging");
  // Still focused, but not from the keyboard: the core and the bubble go with the pointer.
  await expect(thumb).toBeFocused();
  expect(await opacity(bubbleOf(thumb)), "letting go hides the bubble").toBe(0);
});

test("the bubble sits above a horizontal thumb and beside a vertical one", async ({ page }) => {
  await open(page, "slider/overview");
  const horizontal = await tabToThumb(page);
  const [h, hb] = await Promise.all([horizontal.boundingBox(), bubbleOf(horizontal).boundingBox()]);
  expect(hb!.y + hb!.height, "above the thumb").toBeLessThanOrEqual(h!.y);
  expect(Math.abs(hb!.x + hb!.width / 2 - (h!.x + h!.width / 2)), "centred on it").toBeLessThan(2);

  await open(page, "slider/vertical");
  const vertical = await tabToThumb(page);
  const [v, vb] = await Promise.all([vertical.boundingBox(), bubbleOf(vertical).boundingBox()]);
  expect(vb!.x, "beside the thumb").toBeGreaterThanOrEqual(v!.x + v!.width);
  expect(Math.abs(vb!.y + vb!.height / 2 - (v!.y + v!.height / 2)), "centred on it").toBeLessThan(
    2,
  );
});
