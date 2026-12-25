/**
 * The docs page's body (Columna, Bloque, Fundido): a demo is one card, the live stage over its
 * code, always shown; code longer than twelve lines is folded with ShowMore behind one control,
 * "Show all N lines", at the end of the fade. Open, that control is the card's last row, after the
 * last line and in the flow, never sticky; closing it keeps the folded card in view, so the reader
 * is not left below a block that shrank. Copy copies the whole file, folded or not. The outline
 * marks exactly one current section and follows the scroll.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

/** Opens a docs page once the bar's islands have hydrated; the cards hydrate when visible. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("header.sheet-header astro-island[ssr]")).toHaveCount(0);
}

/** A card scrolled into view, once its islands (copy, the fold) have hydrated. */
async function ready(card: Locator) {
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator("astro-island[ssr]")).toHaveCount(0);
  return card;
}

/** The page's opening demo: Combobox's overview, 44 lines, folded. */
const hero = (page: Page) => page.locator(".docs-preview").first();

/** Clicks a control where a pointer would, at its centre, with no scroll of Playwright's own. */
async function press(page: Page, control: Locator) {
  const box = (await control.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

/** How many animations the fold's region still runs (its height, its fade): 0 once it lands. */
const settled = (card: Locator) =>
  card
    .locator('[data-slot="show-more-content"]')
    .evaluate((element) => element.getAnimations().length);

/** Where a control and the last line of its code are, in viewport pixels. */
function layout(card: Locator) {
  return card.evaluate((element) => {
    const lines = element.querySelectorAll(".line");
    const row = element.querySelector<HTMLElement>('[data-slot="show-more-trigger"]')!;
    return {
      lastLine: lines[lines.length - 1]!.getBoundingClientRect().bottom,
      control: row.getBoundingClientRect().top,
      controlBottom: row.getBoundingClientRect().bottom,
      card: element.getBoundingClientRect().bottom,
      position: getComputedStyle(row).position,
    };
  });
}

test.describe("at 1440px", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("a long demo's code is folded behind one control that names its length", async ({
    page,
  }) => {
    await open(page, "/components/combobox/");
    const card = await ready(hero(page));
    const lines = await card.locator(".line").count();
    expect(lines).toBeGreaterThan(12);
    const control = card.getByRole("button", { name: `Show all ${lines} lines` });
    await expect(control).toHaveAttribute("aria-expanded", "false");
    const region = page.locator(`#${await control.getAttribute("aria-controls")}`);
    await expect(region).toHaveCount(1);
    await expect(region.locator(".line")).toHaveCount(lines);
    // Folded: the region is clipped well short of its code.
    const clipped = await region.evaluate((element) => element.scrollHeight - element.clientHeight);
    expect(clipped).toBeGreaterThan(200);
  });

  test("folded, what lies below the fold is out of the tab order", async ({ page }) => {
    await open(page, "/components/combobox/");
    const card = await ready(hero(page));
    const region = card.locator('[data-slot="show-more-content"]');
    const below = await region.evaluate((element) => {
      const bottom = element.getBoundingClientRect().bottom;
      return [...element.querySelectorAll<HTMLElement>("a[href], button, [tabindex]")]
        .filter((node) => node.getBoundingClientRect().top >= bottom - 0.5)
        .map((node) => node.getAttribute("tabindex"));
    });
    expect(below.every((tabindex) => tabindex === "-1")).toBe(true);
    // From copy, Tab reaches the code's scroll region (its top shows), then the control, then
    // leaves the card: no stop inside the hidden part.
    await card.getByRole("button", { name: "Copy code" }).focus();
    await page.keyboard.press("Tab");
    await expect(card.locator("pre")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(card.getByRole("button", { name: /^Show all \d+ lines$/ })).toBeFocused();
    await page.keyboard.press("Tab");
    expect(await card.evaluate((element) => element.contains(document.activeElement))).toBe(false);
  });

  test("open, every line shows and the control follows the last one, in the flow", async ({
    page,
  }) => {
    await open(page, "/components/combobox/");
    const card = await ready(hero(page));
    const lines = await card.locator(".line").count();
    await card.getByRole("button", { name: `Show all ${lines} lines` }).click();
    const control = card.getByRole("button", { name: "Collapse to 12 lines" });
    await expect(control).toHaveAttribute("aria-expanded", "true");
    const region = card.locator('[data-slot="show-more-content"]');
    await expect
      .poll(() => region.evaluate((element) => element.scrollHeight - element.clientHeight))
      .toBeLessThanOrEqual(0);
    await expect.poll(() => settled(card)).toBe(0);

    // The end of the file, where the reader presses "Collapse": the control is right after the
    // last line and inside the card.
    await control.evaluate((element) => {
      const bottom = element.getBoundingClientRect().bottom;
      window.scrollBy({ top: bottom - innerHeight + 40, behavior: "instant" });
    });
    const at = await layout(card);
    expect(at.position).not.toBe("sticky");
    expect(at.control).toBeGreaterThanOrEqual(at.lastLine);
    expect(at.control - at.lastLine).toBeLessThan(24);
    expect(at.controlBottom).toBeLessThanOrEqual(at.card);
    // Nothing of the card's below the control: no strip under it.
    expect(at.card - at.controlBottom).toBeLessThanOrEqual(2);

    // Not sticky: scrolling the page moves it with the code.
    await page.evaluate(() => window.scrollBy({ top: -300, behavior: "instant" }));
    const moved = await layout(card);
    expect(moved.control - at.control).toBeCloseTo(300, 0);
    expect(moved.control - moved.lastLine).toBeCloseTo(at.control - at.lastLine, 0);
  });

  for (const motion of ["no-preference", "reduce"] as const) {
    test(`closing at the end of a long file leaves the folded card in view (${motion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      // DataTable's Frame demo is over a hundred lines: open, its end is far below its fold.
      await open(page, "/components/data-table/");
      const card = await ready(page.locator('.docs-preview[data-demo="data-table/frame"]'));
      await card.getByRole("button", { name: /^Show all \d+ lines$/ }).click();
      const control = card.getByRole("button", { name: "Collapse to 12 lines" });
      await expect(control).toHaveAttribute("aria-expanded", "true");
      await expect.poll(() => settled(card)).toBe(0);
      await control.evaluate((element) => {
        const bottom = element.getBoundingClientRect().bottom;
        window.scrollBy({ top: bottom - innerHeight + 40, behavior: "instant" });
      });
      await expect(control).toBeInViewport({ ratio: 1 });
      await press(page, control);

      const folded = card.getByRole("button", { name: /^Show all \d+ lines$/ });
      await expect(folded).toHaveAttribute("aria-expanded", "false");
      await expect(folded).toBeFocused();
      await expect.poll(() => settled(card)).toBe(0);
      // The fold's band and its label are in view, below the sticky header.
      await expect(folded).toBeInViewport({ ratio: 1 });
      const header = await page.locator("header.sheet-header").evaluate((element) => {
        return element.getBoundingClientRect().bottom;
      });
      const { card: bottom } = await layout(card);
      expect(bottom - 88).toBeGreaterThanOrEqual(header);
    });
  }

  test("a reopen while the fold closes turns it around and shows every line", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, "/components/data-table/");
    const card = await ready(page.locator('.docs-preview[data-demo="data-table/frame"]'));
    const control = card.locator('[data-slot="show-more-trigger"] button');
    await control.click();
    await expect(control).toHaveAttribute("aria-expanded", "true");
    await expect.poll(() => settled(card)).toBe(0);
    // Two presses inside one animation: close, then open again before it lands.
    await control.evaluate((element: HTMLElement) => {
      element.click();
      requestAnimationFrame(() => requestAnimationFrame(() => element.click()));
    });
    await expect(control).toHaveAttribute("aria-expanded", "true");
    const region = card.locator('[data-slot="show-more-content"]');
    await expect
      .poll(() => region.evaluate((element) => element.scrollHeight - element.clientHeight))
      .toBeLessThanOrEqual(0);
  });

  test("code that fits shows whole, with no control", async ({ page }) => {
    await open(page, "/components/button/");
    const cards = page.locator(".docs-preview, .docs-code");
    const counts = await cards.evaluateAll((elements) =>
      elements.map((element) => ({
        lines: element.querySelectorAll(".line").length,
        text: element.querySelector("pre")?.getAttribute("data-language") === "text",
        controls: element.querySelectorAll('[data-slot="show-more-trigger"]').length,
      })),
    );
    expect(counts.some(({ lines }) => lines <= 12)).toBe(true);
    for (const { lines, text, controls } of counts) {
      expect(controls).toBe(lines > 12 && !text ? 1 : 0);
    }
    const short = page.locator(".docs-preview:not([data-fold])").first();
    await ready(short);
    await expect(short.getByRole("button", { name: /^Show all/ })).toHaveCount(0);
  });

  test("copy copies the whole file, however much of it shows", async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium's");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "/components/combobox/");
    const card = await ready(hero(page));
    const shown = await card.locator(".line").allInnerTexts();
    await card.getByRole("button", { name: "Copy code" }).click();
    await expect(card.getByRole("button", { name: "Copied" })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied.split("\n")).toHaveLength(shown.length);
    expect(copied.split("\n").at(-1)).toBe(shown.at(-1));
  });

  test("the outline marks one current section and follows the scroll", async ({ page }) => {
    await open(page, "/components/combobox/");
    const outline = page.getByRole("navigation", { name: "On this page" });
    const current = outline.locator('[aria-current="location"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText("Usage");

    await page.locator("#guidelines").evaluate((element) => {
      window.scrollTo({
        top: element.getBoundingClientRect().top + scrollY - 70,
        behavior: "instant",
      });
    });
    await expect(current).toHaveText("Guidelines");
    await expect(current).toHaveCount(1);
    // The one mark sits on that item.
    const mark = outline.locator(".toc-mark");
    await expect
      .poll(async () => {
        const [link, rule] = [await current.boundingBox(), await mark.boundingBox()];
        return Boolean(
          link && rule && rule.y >= link.y && rule.y + rule.height <= link.y + link.height,
        );
      })
      .toBe(true);

    // At the very bottom, the last section, however short.
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }),
    );
    await expect(current).toHaveText("Related");
  });
});

test("below xl the outline folds into the header, and the page does not scroll sideways", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, "/components/combobox/");
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeHidden();
  await expect(page.locator(".page-outline summary")).toHaveText(/On this page/);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
