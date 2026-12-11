/**
 * AsciiLoader in a real browser: what jsdom cannot see. The glyphs step on the page's
 * requestAnimationFrame clock, the moving edge resolves to the `info` role through the stylesheet,
 * an IntersectionObserver stops a loader that leaves the screen, and reduced motion holds every
 * loader on its resting frame. The page clock is installed, so time passes only when the test says;
 * the observer reports on the browser's own schedule, so each step waits for the loader's
 * `data-running` state before it moves the clock.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

const glyphs = (page: Page) => page.locator('[data-slot="ascii-loader-glyphs"]');

/** The computed colour of a role, in the form `color` reports it. */
function roleColour(page: Page, role: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(--${name})`;
    document.body.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  }, role);
}

for (const theme of ["light", "dark"] as const) {
  test(`steps on the clock, with the edge in info and the track muted (${theme})`, async ({
    page,
  }) => {
    await page.clock.install();
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "no-preference" });
    await openDemo(page, "ascii-loader/spinners");
    const line = glyphs(page).nth(1);
    await expect(line).toHaveText("|");
    await expect(line).toHaveAttribute("data-running", "");

    await page.clock.runFor(200);
    await expect(line).not.toHaveText("|");
    await expect(line.locator('[data-glyph="edge"]')).toHaveCSS(
      "color",
      await roleColour(page, "info"),
    );

    const dots = glyphs(page).nth(4);
    await expect(dots.locator('[data-glyph="track"]').first()).toHaveCSS(
      "color",
      await roleColour(page, "muted-foreground"),
    );
  });
}

test("holds the resting frame under reduced motion", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDemo(page, "ascii-loader/spinners");
  await page.clock.runFor(1000);
  await expect(glyphs(page)).toHaveText(["⠋", "|", "◜", "▖", "···"]);
  await expect(glyphs(page).first().locator('[data-glyph="track"]')).toHaveCount(1);
});

test("stops while off screen and resumes when it comes back", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openDemo(page, "ascii-loader/spinners");
  const line = glyphs(page).nth(1);
  await expect(line).toHaveAttribute("data-running", "");
  await page.clock.runFor(200);
  await expect(line).not.toHaveText("|");

  // Push the demo far below the viewport: the observer reports it gone, and it rests. The clock
  // runs straight after, so a tick that outlived the stop would draw over the resting frame.
  await page.getByTestId("fixture").evaluate((element) => {
    (element as HTMLElement).style.marginTop = "400vh";
  });
  await expect(line).not.toHaveAttribute("data-running");
  await expect(line).toHaveText("|");
  await page.clock.runFor(200);
  await expect(line).toHaveText("|");
  await page.clock.runFor(1000);
  await expect(line).toHaveText("|");

  await line.scrollIntoViewIfNeeded();
  await expect(line).toHaveAttribute("data-running", "");
  await page.clock.runFor(200);
  await expect(line).not.toHaveText("|");
});

test("the bar is a progressbar whose drawing settles on its value", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openDemo(page, "ascii-loader/progress");
  const bar = page.getByRole("progressbar", { name: "Inspection B-0412" });
  await expect(bar).toHaveAttribute("aria-valuenow", "38");
  await expect(glyphs(page)).toHaveAttribute("data-running", "");

  await page.getByRole("button", { name: "74" }).click();
  await expect(bar).toHaveAttribute("aria-valuenow", "74");
  await page.clock.runFor(1000);
  await expect(glyphs(page)).toHaveText("[#######-··]  74%");
});
