/**
 * SortableList in a real browser: what jsdom cannot lay out or drag. A pointer
 * drag with its floating copy, the drag scrolling a ScrollArea when it nears
 * an edge, Escape cancelling a drag, the keyboard path, where focus lands, the
 * handle shape, and that nothing animates under reduced motion. The keyboard
 * contract itself is held by tests/components/sortable-list*.test.tsx.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

const options = (list: Locator) => list.getByRole("option");
const order = (list: Locator) => options(list).allTextContents();

async function centre(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("not laid out");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Presses on `from` and moves, in steps past the 3px threshold, to the centre of `to`. */
async function dragTo(page: Page, from: Locator, to: Locator, { drop = true } = {}) {
  const start = await centre(from);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x, start.y + 6, { steps: 2 });
  const end = await centre(to);
  await page.mouse.move(end.x, end.y + 4, { steps: 8 });
  if (drop) await page.mouse.up();
}

test.describe("SortableList", () => {
  test("a pointer drag floats a copy, marks the slot and drops into place", async ({ page }) => {
    await openDemo(page, "sortable-list/basic");
    const list = page.getByRole("listbox", { name: "Augmentation order" });
    const resize = list.getByRole("option", { name: "Resize to 640 px" });

    await dragTo(page, resize, list.getByRole("option", { name: "Random crop" }), {
      drop: false,
    });
    const preview = page.locator("[data-drag-preview]");
    await expect(preview).toHaveCount(1);
    await expect(preview).toHaveAttribute("aria-hidden", "true");
    await expect(resize).toHaveAttribute("data-dragging", "");
    await page.mouse.up();

    await expect(preview).toHaveCount(0);
    await expect(resize).not.toHaveAttribute("data-dragging", "");
    expect(await order(list)).toEqual([
      "Horizontal flip",
      "Color jitter",
      "Random crop",
      "Resize to 640 px",
      "Normalize",
    ]);
    await expect(resize).toBeFocused();
  });

  test("Escape during a drag puts the item back", async ({ page }) => {
    await openDemo(page, "sortable-list/basic");
    const list = page.getByRole("listbox", { name: "Augmentation order" });
    const before = await order(list);
    await dragTo(page, options(list).first(), options(list).last(), { drop: false });
    await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect(page.locator("[data-drag-preview]")).toHaveCount(0);
    expect(await order(list)).toEqual(before);
  });

  test("the keyboard picks up, moves and drops, and focus stays on the item", async ({ page }) => {
    await openDemo(page, "sortable-list/controlled");
    const list = page.getByRole("listbox", { name: "Mask precedence" });
    await page.getByRole("button", { name: "Reset" }).focus();
    await page.keyboard.press("Tab");
    const person = list.getByRole("option", { name: "person" });
    await expect(person).toBeFocused();

    await page.keyboard.press("Space");
    await expect(person).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Space");

    await expect(person).toHaveAttribute("aria-selected", "false");
    await expect(person).toBeFocused();
    expect(await order(list)).toEqual(["forklift", "pallet jack", "person", "pallet", "box"]);
    await expect(page.getByText("forklift › pallet jack › person › pallet › box")).toBeVisible();
    await expect(page.locator("[data-ui-sdk-announcer]")).toContainText("Dropped person");
  });

  test("a drag near the edge of a ScrollArea scrolls it, so an item can travel the whole list", async ({
    page,
  }) => {
    await openDemo(page, "sortable-list/long-list");
    const list = page.getByRole("list", { name: /Annotation order/ });
    const viewport = page.locator('[data-slot="scroll-area-viewport"]');
    const items = list.getByRole("listitem");
    const name = (await items.first().textContent())!;
    expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);

    const start = await centre(page.getByRole("button", { name: `Reorder ${name}` }));
    const box = (await viewport.boundingBox())!;
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x, start.y + 6, { steps: 2 });
    // Hold the pointer inside the bottom edge band; nudge it so each frame has a move.
    await page.mouse.move(start.x, box.y + box.height - 6, { steps: 8 });
    await expect
      .poll(async () => {
        await page.mouse.move(start.x, box.y + box.height - 5);
        await page.mouse.move(start.x, box.y + box.height - 6);
        return viewport.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1);
      })
      .toBe(true);
    await page.mouse.up();

    const after = await items.allTextContents();
    expect(after.indexOf(name)).toBeGreaterThan(after.length - 4);
  });

  test("with handle, the grip drags the item and the item's own button still works", async ({
    page,
  }) => {
    await openDemo(page, "sortable-list/handle");
    const list = page.getByRole("list", { name: "Preprocessing steps" });
    const grip = page.getByRole("button", { name: "Reorder Decode JPEG" });
    await dragTo(page, grip, page.getByRole("button", { name: "Reorder Mosaic" }));
    await expect(list.getByRole("listitem")).toHaveText([
      /Resize to 640 px/,
      /Mosaic/,
      /Decode JPEG/,
      /Motion blur/,
    ]);
    await expect(grip).toBeFocused();

    await page.getByRole("button", { name: "Remove Mosaic" }).click();
    await expect(list.getByRole("listitem")).toHaveCount(3);
    // Focus goes to the grip now in the removed item's place, not to the page.
    await expect(page.getByRole("button", { name: "Reorder Decode JPEG" })).toBeFocused();
    await expect(page.locator("[data-drag-preview]")).toHaveCount(0);
  });

  test("a horizontal list drags along its row", async ({ page }) => {
    await openDemo(page, "sortable-list/horizontal");
    const list = page.getByRole("listbox", { name: "Camera wall order" });
    const from = list.getByRole("option", { name: "cam-01" });
    const to = list.getByRole("option", { name: "cam-07" });
    const start = await centre(from);
    const end = await centre(to);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 6, start.y, { steps: 2 });
    await page.mouse.move(end.x + 8, end.y, { steps: 8 });
    await page.mouse.up();
    expect(await order(list)).toEqual(["cam-02", "cam-07", "cam-01", "cam-11", "cam-14"]);
  });

  test("a horizontal list that wraps drops by row, then by column", async ({ page }) => {
    await page.setViewportSize({ width: 300, height: 700 });
    await openDemo(page, "sortable-list/horizontal");
    const list = page.getByRole("listbox", { name: "Camera wall order" });
    const first = list.getByRole("option", { name: "cam-01" });
    const last = list.getByRole("option", { name: "cam-14" });
    const [a, b] = [(await first.boundingBox())!, (await last.boundingBox())!];
    expect(b.y, "the row wraps at this width").toBeGreaterThan(a.y + a.height);

    const start = await centre(first);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 6, start.y, { steps: 2 });
    await page.mouse.move(b.x + b.width - 2, b.y + b.height / 2, { steps: 8 });
    await page.mouse.up();
    expect(await order(list)).toEqual(["cam-02", "cam-07", "cam-11", "cam-14", "cam-01"]);
  });

  test("a disabled item does not move under the pointer", async ({ page }) => {
    await openDemo(page, "sortable-list/disabled");
    const list = page.getByRole("listbox", { name: "Export steps" });
    const before = await order(list);
    await dragTo(
      page,
      list.getByRole("option", { name: "Write COCO JSON" }),
      options(list).first(),
    );
    await expect(page.locator("[data-drag-preview]")).toHaveCount(0);
    expect(await order(list)).toEqual(before);
  });

  test("a drag animates nothing: no transition of its own, and a frame under reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openDemo(page, "sortable-list/basic");
    const list = page.getByRole("listbox", { name: "Augmentation order" });
    await dragTo(page, options(list).first(), options(list).nth(2), { drop: false });
    // styles.css collapses every animation and transition to 0.01ms under
    // reduced motion, so "nothing animates" means nothing lasts longer than that.
    const durations = await page.evaluate(() =>
      document
        .getAnimations()
        .map((animation) => Number(animation.effect?.getComputedTiming().duration)),
    );
    await page.mouse.up();
    expect(durations.every((ms) => ms <= 0.01)).toBe(true);
    // And with motion allowed, the item and its copy have no transition of their own.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await dragTo(page, options(list).first(), options(list).nth(2), { drop: false });
    const seconds = await page.evaluate(() =>
      [...document.querySelectorAll("[data-slot=sortable-list-item], [data-drag-preview]")].map(
        (el) => parseFloat(getComputedStyle(el).transitionDuration),
      ),
    );
    await page.mouse.up();
    expect(seconds.every((s) => s === 0)).toBe(true);
  });
});
