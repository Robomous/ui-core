/**
 * Tall content in an overlay (#97): on a short viewport the surface is capped to it and scrolls, so
 * the title, the close button and the last action can each be reached (WCAG 1.4.10, reflow). The
 * demos are short, so the viewport is shrunk until their content no longer fits, the way a phone in
 * landscape does it.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

/** A viewport shorter than the content of every demo below. */
const SHORT = { width: 667, height: 140 };

/** The computed `overflow-y` of an element whose content is taller than it, else false. */
const scrollingOverflow = (surface: Locator) =>
  surface.evaluate((el) => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY);

/** The surface fits the viewport, scrolls, and reveals both of its ends. */
async function expectScrollsToBothEnds(
  page: Page,
  surface: Locator,
  { first, last }: { first: Locator; last: Locator },
) {
  const viewport = page.viewportSize()!;
  await settled(page);
  const box = (await surface.boundingBox())!;
  expect(box.y, "the top edge is on screen").toBeGreaterThanOrEqual(0);
  expect(box.y + box.height, "the bottom edge is on screen").toBeLessThanOrEqual(viewport.height);
  expect(["auto", "scroll"]).toContain(await scrollingOverflow(surface));

  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
  await surface.evaluate((el) => el.scrollTo(0, 0));
  await expect(first).toBeInViewport({ ratio: 1 });
}

test("Dialog taller than the viewport scrolls, with its title and last action reachable", async ({
  page,
}) => {
  await openDemo(page, "dialog/default");
  await page.setViewportSize(SHORT);
  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Share link" });
  await expect(dialog).toBeVisible();
  await expectScrollsToBothEnds(page, dialog, {
    first: dialog.getByRole("heading", { name: "Share link" }),
    last: dialog.getByRole("button", { name: "Done" }),
  });
  await expect(dialog.getByRole("button", { name: "Close" })).toBeInViewport({ ratio: 1 });
});

for (const side of ["top", "bottom"]) {
  test(`a Sheet from the ${side} edge taller than the viewport scrolls`, async ({ page }) => {
    await openDemo(page, "sheet/sides");
    await page.setViewportSize({ ...SHORT, height: 70 });
    await page.getByRole("button", { name: side, exact: true }).click();
    const sheet = page.getByRole("dialog", { name: "Sheet" });
    await expect(sheet).toBeVisible();
    await expectScrollsToBothEnds(page, sheet, {
      first: sheet.getByRole("heading", { name: "Sheet" }),
      last: sheet.getByText(`Opens from the ${side} edge.`),
    });
  });
}

test("a Sheet's long title stops short of the close button", async ({ page }) => {
  await openDemo(page, "sheet/sides");
  await page.getByRole("button", { name: "right", exact: true }).click();
  // Located by role alone: the new title renames the dialog.
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  const title = sheet.getByRole("heading");
  await title.evaluate((el) => {
    el.textContent = "A title long enough to run across the whole width of the panel ".repeat(3);
  });
  await settled(page);
  const titleBox = (await title.boundingBox())!;
  const closeBox = (await sheet.getByRole("button", { name: "Close" }).boundingBox())!;
  expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(closeBox.x);
});

test("a Drawer taller than the viewport scrolls its body", async ({ page }) => {
  await openDemo(page, "drawer/bottom");
  await page.setViewportSize({ ...SHORT, height: 200 });
  await page.getByRole("button", { name: "Report", exact: true }).click();
  const drawer = page.getByRole("dialog", { name: "Report a problem" });
  await expect(drawer).toBeVisible();
  const body = drawer.locator('[data-slot="drawer-body"]');
  await settled(page);
  const box = (await drawer.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(200);
  expect(["auto", "scroll"]).toContain(await scrollingOverflow(body));
  const send = drawer.getByRole("button", { name: "Send report" });
  await send.scrollIntoViewIfNeeded();
  await expect(send).toBeInViewport({ ratio: 1 });
  await body.evaluate((el) => el.scrollTo(0, 0));
  await expect(drawer.getByRole("heading", { name: "Report a problem" })).toBeInViewport({
    ratio: 1,
  });
});

/** A submenu opened on a viewport too short for it scrolls, and its last item can be brought into view. */
async function expectSubmenuScrolls(submenu: Locator, last: Locator) {
  await expect(submenu).toBeVisible();
  expect(["auto", "scroll"]).toContain(await scrollingOverflow(submenu));
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
}

test("a DropdownMenu submenu taller than the space left scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 70 });
  await openDemo(page, "dropdown-menu/submenu");
  await page.getByRole("button", { name: "Actions" }).click();
  await page.getByRole("menuitem", { name: "Export as" }).press("ArrowRight");
  const submenu = page.getByRole("menu", { name: "Export as" });
  await expectSubmenuScrolls(submenu, submenu.getByRole("menuitem", { name: "JSON" }));
});

test("a ContextMenu submenu taller than the space left scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 70 });
  await openDemo(page, "context-menu/submenu");
  await page.getByText("Right-click here").click({ button: "right" });
  await page.getByRole("menuitem", { name: "Move to" }).press("ArrowRight");
  const submenu = page.getByRole("menu", { name: "Move to" });
  await expectSubmenuScrolls(submenu, submenu.getByRole("menuitemradio", { name: "Archive" }));
});
