/**
 * The Sidebar's shell in a real browser (#232): the collapse control on the brand row and the
 * logo that replaces it, the slide on `translate`, a shortcut toggle that does not animate, and
 * on a phone the tab on the screen's edge and the knob on the Sheet's edge. jsdom computes no
 * transition, no layout and no hit testing.
 */
import { expect, test } from "@playwright/test";

import { openDemo, settled } from "./fixture";

test.describe("desktop", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("the brand row collapses the panel to its logo, which expands it, focus following", async ({
    page,
  }) => {
    await openDemo(page, "sidebar/overview");
    const panel = page.locator('[data-slot="sidebar"]').first();
    const collapse = page.locator('[data-slot="sidebar-collapse"]');
    await expect(collapse).toHaveAccessibleName("Toggle Sidebar");
    await expect(collapse).toHaveAttribute("aria-expanded", "true");

    await collapse.focus();
    await page.keyboard.press("Enter");
    await expect(panel).toHaveAttribute("data-state", "collapsed");
    const logo = page.locator('[data-slot="sidebar-brand-trigger"]');
    await expect(logo).toBeFocused();
    await expect(logo).toHaveAttribute("aria-expanded", "false");
    // Focus shows the action, not only the mark.
    await expect(logo.locator('[data-slot="sidebar-brand-trigger-glyph"]')).toHaveCSS(
      "opacity",
      "1",
    );

    await page.keyboard.press("Enter");
    await expect(panel).toHaveAttribute("data-state", "expanded");
    await expect(collapse).toBeFocused();
  });

  test("off canvas, the panel slides on translate and the logo waits in the page's header", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openDemo(page, "sidebar/inset");
    const container = page.locator('[data-slot="sidebar-container"]');
    const property = await container.evaluate((el) => getComputedStyle(el).transitionProperty);
    expect(property).toContain("translate");
    expect(property).not.toMatch(/\bleft\b/);

    // The demo's box is the fixed panel's containing block (`contain-layout`), so the panel's
    // edges are measured against the shell inside it, not against the window.
    const shell = (await page.locator('[data-slot="sidebar-wrapper"]').boundingBox())!;
    expect((await container.boundingBox())!.x).toBeCloseTo(shell.x, 0);

    await page.locator('[data-slot="sidebar-collapse"]').click();
    await settled(page);
    const box = (await container.boundingBox())!;
    // Collapsed, the whole panel sits past the shell's start edge: it has left the screen.
    expect(box.x + box.width).toBeLessThanOrEqual(shell.x + 0.5);
    const logo = page.locator('[data-slot="sidebar-brand-trigger"]');
    await expect(logo).toBeVisible();
    await expect(logo).toBeFocused();
    await expect(logo).toHaveAttribute("data-placement", "page");

    await logo.click();
    await expect(logo).toHaveCount(0);
    await settled(page);
    expect((await container.boundingBox())!.x).toBeCloseTo(shell.x, 0);
  });

  test("a pointer toggle eases the panel, and the shortcut toggles it in one frame", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openDemo(page, "sidebar/overview");
    const container = page.locator('[data-slot="sidebar-container"]');
    // Every transition the panel starts, logged as it starts. Counting the ones still running
    // after the click raced them: on a loaded machine a 200ms transition can be over before the
    // count is read, and one that ran and ended unseen would have passed the shortcut's check.
    await container.evaluate((el) => {
      const log: string[] = [];
      (window as Window & { __panelTransitions?: string[] }).__panelTransitions = log;
      el.addEventListener("transitionrun", (event) => {
        if (event.target === el) log.push((event as TransitionEvent).propertyName);
      });
    });
    const started = () =>
      page.evaluate(() => [
        ...((window as Window & { __panelTransitions?: string[] }).__panelTransitions ?? []),
      ]);
    const forget = () =>
      page.evaluate(() => {
        (window as Window & { __panelTransitions?: string[] }).__panelTransitions!.length = 0;
      });

    await page.locator('[data-slot="sidebar-collapse"]').click();
    await expect.poll(async () => (await started()).length).toBeGreaterThan(0);
    await settled(page);

    await forget();
    await page.locator("body").click({ position: { x: 900, y: 300 } });
    await page.keyboard.press("Control+b");
    await expect(page.locator('[data-slot="sidebar"]').first()).toHaveAttribute(
      "data-state",
      "expanded",
    );
    // `data-instant` holds for two frames; by the frame after it is gone, a transition the
    // shortcut started would have been logged.
    await expect(page.locator('[data-slot="sidebar-wrapper"]')).not.toHaveAttribute("data-instant");
    await settled(page);
    expect(await started()).toEqual([]);
  });
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the tab on the screen's edge opens the Sheet, the knob on its edge closes it", async ({
    page,
  }) => {
    await openDemo(page, "sidebar/overview");
    await expect(page.locator('[data-slot="sidebar-collapse"]')).toHaveCount(0);
    const tab = page.getByRole("button", { name: "Toggle Sidebar" });
    await expect(tab).toHaveCount(1);
    await expect(tab).toHaveAttribute("data-placement", "page");
    const tabBox = (await tab.boundingBox())!;
    expect(tabBox.height).toBeGreaterThanOrEqual(44);

    await tab.click();
    const sheet = page.getByRole("dialog", { name: "Sidebar" });
    await expect(sheet).toBeVisible();
    await settled(page);
    const knob = sheet.getByRole("button", { name: "Toggle Sidebar" });
    await expect(knob).toHaveAttribute("aria-expanded", "true");
    // The knob rides the Sheet's edge, half outside it, and is not clipped there.
    const sheetBox = (await sheet.boundingBox())!;
    const knobBox = (await knob.boundingBox())!;
    expect(knobBox.x + knobBox.width).toBeGreaterThan(sheetBox.x + sheetBox.width);
    await knob.click({ position: { x: knobBox.width - 3, y: knobBox.height / 2 } });

    await expect(sheet).toBeHidden();
    await expect(page.locator('[data-slot="sidebar-edge-trigger"]')).toBeFocused();
  });
});
