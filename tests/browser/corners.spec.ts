/**
 * The corner language, "Escala" (#290; DESIGN, *Radius*): the radius follows the part's size, so
 * a mark or a track is 2px, a control 4px, a surface 6px and an overlay 8px, and a part inside
 * another is its parent's corner less the inset. The class strings cannot promise it: the steps
 * are `@theme inline` arithmetic on `--radius`, so this reads what the browser computes, one part
 * of each tier and the nested corners, in a real page.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

async function radius(part: Locator): Promise<number> {
  return part.evaluate((element) => parseFloat(getComputedStyle(element).borderTopLeftRadius));
}

async function expectRadius(page: Page, demo: string, selector: string, px: number) {
  await openDemo(page, demo);
  const part = page.locator(selector).first();
  expect(await radius(part), `${selector} in ${demo}`).toBe(px);
}

test.describe("the tiers", () => {
  test("a mark is 2px: Badge, Kbd, Checkbox, a FilterBar chip", async ({ page }) => {
    await expectRadius(page, "badge/overview", "[data-slot=badge]", 2);
    await expectRadius(page, "kbd/single", "[data-slot=kbd]", 2);
    await expectRadius(page, "checkbox/overview", "[data-slot=checkbox-box]", 2);
    await expectRadius(page, "filter-bar/overview", "[data-slot=filter-bar-add]", 2);
  });

  test("a track is 2px: Progress", async ({ page }) => {
    await expectRadius(page, "progress/overview", "[data-slot=progress-track]", 2);
  });

  test("a control is 4px: Button, Input, a Tabs list", async ({ page }) => {
    await expectRadius(page, "button/overview", "[data-slot=button]", 4);
    await expectRadius(page, "input/overview", "[data-slot=input]", 4);
    await expectRadius(page, "tabs/overview", "[data-slot=tabs-list]", 4);
  });

  test("a surface is 6px: Card, Alert", async ({ page }) => {
    await expectRadius(page, "card/overview", "[data-slot=card]", 6);
    await expectRadius(page, "alert/overview", "[data-slot=alert]", 6);
  });

  test("an overlay is 8px: Dialog", async ({ page }) => {
    await openDemo(page, "dialog/default");
    await page.getByRole("button", { name: "Open dialog" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await settled(page);
    expect(await radius(dialog)).toBe(8);
  });
});

test.describe("nested corners are concentric", () => {
  test("a tab trigger is the list's 4px less its 3px inset", async ({ page }) => {
    await expectRadius(page, "tabs/overview", "[data-slot=tabs-trigger]", 1);
  });

  test("a menu row is the menu's 6px less its 4px inset", async ({ page }) => {
    await openDemo(page, "dropdown-menu/basic");
    await page.getByRole("button", { name: "Alex Morgan" }).click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    expect(await radius(menu)).toBe(6);
    expect(await radius(page.getByRole("menuitem").first())).toBe(2);
  });
});
