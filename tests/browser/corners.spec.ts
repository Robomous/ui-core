/**
 * The role radii (#290; DESIGN, *Radius*): every corner is named by the part's role, so a mark is
 * 4px, a control 10px, a surface 8px and an overlay 8px at the default `--radius`, a track is half
 * a mark, and a part inside another is its parent's corner less the inset. The class strings
 * cannot promise it: the roles are variables in `@theme`, fractions of `--radius`, so this reads
 * what the browser computes on real parts, and measures the insets the concentric corners assume.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

/** The computed top-left radius, in px. */
async function radius(part: Locator): Promise<number> {
  return part.evaluate((element) => parseFloat(getComputedStyle(element).borderTopLeftRadius));
}

async function expectRadius(page: Page, demo: string, selector: string, px: number) {
  await openDemo(page, demo);
  const part = page.locator(selector).first();
  expect(await radius(part), `${selector} in ${demo}`).toBe(px);
}

/** How far `inner`'s top-left corner sits inside `outer`'s border box, on each axis. */
async function inset(outer: Locator, inner: Locator): Promise<{ x: number; y: number }> {
  const [o, i] = [await outer.boundingBox(), await inner.boundingBox()];
  if (!o || !i) throw new Error("a part has no box");
  return { x: Math.round(i.x - o.x), y: Math.round(i.y - o.y) };
}

/** How far `inner`'s right edge sits inside `outer`'s. */
async function endInset(outer: Locator, inner: Locator): Promise<number> {
  const [o, i] = [await outer.boundingBox(), await inner.boundingBox()];
  if (!o || !i) throw new Error("a part has no box");
  return Math.round(o.x + o.width - (i.x + i.width));
}

test.describe("the roles", () => {
  test("a mark is 4px: Badge, Kbd, Checkbox, a FilterBar chip", async ({ page }) => {
    await expectRadius(page, "badge/overview", "[data-slot=badge]", 4);
    await expectRadius(page, "kbd/single", "[data-slot=kbd]", 4);
    await expectRadius(page, "checkbox/overview", "[data-slot=checkbox-box]", 4);
    await expectRadius(page, "filter-bar/overview", "[data-slot=filter-bar-add]", 4);
  });

  test("a track is half a mark, 2px: Progress", async ({ page }) => {
    await expectRadius(page, "progress/overview", "[data-slot=progress-track]", 2);
  });

  test("a control is 10px: Button, Input, a Tabs list", async ({ page }) => {
    await expectRadius(page, "button/overview", "[data-slot=button]", 10);
    await expectRadius(page, "input/overview", "[data-slot=input]", 10);
    await expectRadius(page, "tabs/overview", "[data-slot=tabs-list]", 10);
  });

  test("a surface is 8px: Card, Alert", async ({ page }) => {
    await expectRadius(page, "card/overview", "[data-slot=card]", 8);
    await expectRadius(page, "alert/overview", "[data-slot=alert]", 8);
  });

  test("an overlay is 8px: Dialog", async ({ page }) => {
    await openDemo(page, "dialog/default");
    await page.getByRole("button", { name: "Open dialog" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await settled(page);
    expect(await radius(dialog)).toBe(8);
  });

  test("a Switch is a capsule: a control's corner past half its track, a round thumb", async ({
    page,
  }) => {
    await openDemo(page, "switch/overview");
    const track = page.locator("[data-slot=switch-track]").first();
    const thumb = page.locator("[data-slot=switch-thumb]").first();
    const [trackBox, thumbBox] = [await track.boundingBox(), await thumb.boundingBox()];
    if (!trackBox || !thumbBox) throw new Error("the switch has no box");
    expect(await radius(track)).toBe(10);
    expect(await radius(track)).toBeGreaterThanOrEqual(trackBox.height / 2);
    expect(await radius(thumb)).toBeGreaterThanOrEqual(thumbBox.height / 2);
  });
});

test.describe("nested corners are concentric", () => {
  test("a tab trigger is the list's 10px less its 3px inset", async ({ page }) => {
    await openDemo(page, "tabs/overview");
    const list = page.getByRole("tablist").first();
    const trigger = page.getByRole("tab").first();
    expect((await inset(list, trigger)).x).toBe(3);
    expect(await radius(trigger)).toBe(7);
  });

  test("a menu row is the menu's 8px less its 4px inset", async ({ page }) => {
    await openDemo(page, "dropdown-menu/basic");
    await page.getByRole("button", { name: "Alex Morgan" }).click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await settled(page);
    const item = page.getByRole("menuitem").first();
    expect(await radius(menu)).toBe(8);
    expect((await inset(menu, item)).x).toBe(4);
    expect(await radius(item)).toBe(4);
  });

  test("a filled InputGroup's button is the field's 10px less its 2px inset", async ({ page }) => {
    await openDemo(page, "input-group/filled");
    const button = page.getByRole("button", { name: "Go" });
    const group = page.locator("[data-slot=input-group]").filter({ has: button });
    expect(await radius(group)).toBe(10);
    expect((await inset(group, button)).y).toBe(2);
    expect(await endInset(group, button)).toBe(2);
    expect(await radius(button)).toBe(8);
  });

  test("an outline InputGroup's button is the field's 10px less its 5px inset", async ({
    page,
  }) => {
    await openDemo(page, "input-group/button-sizes");
    const button = page.getByRole("button", { name: "Add, icon-xs" });
    const group = page.locator("[data-slot=input-group]").filter({ has: button });
    expect(await radius(group)).toBe(10);
    // The 1px border and the addon's end padding, less its pull toward the edge: 4.6px.
    expect(await endInset(group, button)).toBe(5);
    expect(await radius(button)).toBe(5);
  });
});

test.describe("a consumer retunes the roles", () => {
  test("a role set on :root moves its parts and their concentric children", async ({ page }) => {
    await openDemo(page, "tabs/overview");
    await page.evaluate(() =>
      document.documentElement.style.setProperty("--radius-control", "6px"),
    );
    // A trigger transitions its corner like every other property, so wait for it to land.
    await expect.poll(() => radius(page.getByRole("tablist").first())).toBe(6);
    await expect.poll(() => radius(page.getByRole("tab").first())).toBe(3);
  });

  test("--radius scales every role, and 0 squares them all", async ({ page }) => {
    await openDemo(page, "card/overview");
    const card = page.locator("[data-slot=card]").first();
    const button = page.locator("[data-slot=button]").first();
    await page.evaluate(() => document.documentElement.style.setProperty("--radius", "0.25rem"));
    // The Button transitions its corner, so wait for it to land.
    await expect.poll(() => radius(card)).toBe(4);
    await expect.poll(() => radius(button)).toBe(5);
    await page.evaluate(() => document.documentElement.style.setProperty("--radius", "0px"));
    await expect.poll(() => radius(card)).toBe(0);
    await expect.poll(() => radius(button)).toBe(0);
  });

  // The roles resolve on :root (DESIGN, *Radius*): a subtree retunes a role variable, and a
  // --radius set there leaves the roles alone.
  test("a role set on a subtree moves the parts inside it; --radius there does not", async ({
    page,
  }) => {
    await openDemo(page, "tabs/overview");
    const list = page.getByRole("tablist").first();
    const trigger = page.getByRole("tab").first();
    await list.evaluate((element) => {
      (element.parentElement as HTMLElement).style.setProperty("--radius", "2px");
    });
    await expect.poll(() => radius(list)).toBe(10);
    await expect.poll(() => radius(trigger)).toBe(7);
    await list.evaluate((element) => {
      (element.parentElement as HTMLElement).style.setProperty("--radius-control", "6px");
    });
    await expect.poll(() => radius(list)).toBe(6);
    await expect.poll(() => radius(trigger)).toBe(3);
    // Outside the subtree the role is untouched: a control-cornered probe on the body is 10px.
    const outside = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.className = "rounded-control";
      document.body.append(probe);
      return parseFloat(getComputedStyle(probe).borderTopLeftRadius);
    });
    expect(outside).toBe(10);
  });
});
