/**
 * SortableList in a real browser: what jsdom cannot lay out, drag or animate.
 * A pointer drag that carries the item itself, the springs of the items it
 * passes and of its landing, the drag scrolling a ScrollArea when it nears an
 * edge, Escape cancelling a drag, the keyboard path, where focus lands, the
 * handle shape's grid and remove button, and that nothing springs under
 * reduced motion. The keyboard contract itself is held by
 * tests/components/sortable-list*.test.tsx.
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

interface Played {
  /** The text of the element animated. */
  text: string;
  easing: string;
  duration: number;
  /** The first keyframe's transform and opacity. */
  from: { transform?: string; opacity?: number };
  exiting: boolean;
}

/**
 * Records every animation the page starts with the Web Animations API from here
 * on, so a test reads what played instead of racing a spring to its end.
 */
async function recordAnimations(page: Page) {
  await page.evaluate(() => {
    const played: Played[] = [];
    (window as unknown as { played: Played[] }).played = played;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, timing) {
      const frames = keyframes as { transform?: string; opacity?: number }[];
      const options = timing as KeyframeAnimationOptions;
      played.push({
        text: this.textContent ?? "",
        easing: String(options.easing),
        duration: Number(options.duration),
        from: frames[0] ?? {},
        exiting: (this as HTMLElement).dataset.exiting !== undefined,
      });
      return animate.call(this, keyframes, timing);
    };
  });
  return () => page.evaluate(() => (window as unknown as { played: Played[] }).played);
}

/** The highest point a `linear()` easing reaches: above 1 is an overshoot. */
const peak = (easing: string) =>
  Math.max(...(easing.match(/-?\d*\.?\d+/g) ?? []).map((n) => Number(n)));

test.describe("SortableList", () => {
  test("a pointer drag carries the item itself under the pointer, and drops into place", async ({
    page,
  }) => {
    await openDemo(page, "sortable-list/basic");
    const list = page.getByRole("listbox", { name: "Items" });
    const item = list.getByRole("option", { name: "Item 1" });

    await dragTo(page, item, list.getByRole("option", { name: "Item 3" }), { drop: false });
    await expect(item).toHaveAttribute("data-dragging", "");
    await expect(page.locator("[data-drag-preview]")).toHaveCount(0);
    // The others already make room: the item sits in the place it would drop into. A drag reports
    // the pointer once a frame, so wait for the order the last move asks for.
    await expect(options(list)).toHaveText(["Item 2", "Item 3", "Item 1", "Item 4"]);
    await page.mouse.up();

    await expect(item).not.toHaveAttribute("data-dragging", "");
    await expect(options(list)).toHaveText(["Item 2", "Item 3", "Item 1", "Item 4"]);
    await expect(item).toBeFocused();
  });

  test("the item stays under the pointer while it is dragged", async ({ page }) => {
    await openDemo(page, "sortable-list/basic");
    const list = page.getByRole("listbox", { name: "Items" });
    const item = list.getByRole("option", { name: "Item 1" });
    const start = await centre(item);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x, start.y + 6, { steps: 2 });
    await page.mouse.move(start.x + 10, start.y + 50, { steps: 6 });
    await expect(item).toHaveAttribute("data-dragging", "");
    // 1:1 along the list: the centre the item was grabbed by is where the pointer is now.
    await expect.poll(async () => Math.round((await centre(item)).y - (start.y + 50))).toBe(0);
    // Out of the list's box, sideways here, it resists: it follows at a fifth.
    await expect.poll(async () => Math.round((await centre(item)).x - (start.x + 2))).toBe(0);
    await page.mouse.up();
  });

  test("the items it passes spring aside, and a drop settles with a small overshoot", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openDemo(page, "sortable-list/basic");
    const list = page.getByRole("listbox", { name: "Items" });
    const played = await recordAnimations(page);

    await dragTo(page, options(list).first(), list.getByRole("option", { name: "Item 3" }), {
      drop: false,
    });
    await expect.poll(async () => (await played()).map((a) => a.text)).toContain("Item 2");
    const aside = (await played()).filter((a) => a.text === "Item 2" || a.text === "Item 3");
    expect(aside.length).toBeGreaterThan(0);
    // A spring baked into `linear()`, from where the item was drawn back to its place.
    for (const animation of aside) {
      expect(animation.easing).toMatch(/^linear\(/);
      expect(animation.from.transform).toMatch(/^translate\(0px, -?\d/);
    }
    // The dragged item follows the pointer, not a spring.
    expect((await played()).some((a) => a.text === "Item 1")).toBe(false);

    await page.mouse.up();
    await expect.poll(async () => (await played()).some((a) => a.text === "Item 1")).toBe(true);
    const landing = (await played()).find((a) => a.text === "Item 1")!;
    expect(peak(landing.easing)).toBeGreaterThan(1);
    expect(peak(landing.easing)).toBeLessThan(1.15);
  });

  test("Escape during a drag puts the item back", async ({ page }) => {
    await openDemo(page, "sortable-list/basic");
    const list = page.getByRole("listbox", { name: "Items" });
    const before = await order(list);
    await dragTo(page, options(list).first(), options(list).last(), { drop: false });
    await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect(page.locator("[data-dragging]")).toHaveCount(0);
    await expect(options(list)).toHaveText(before);
  });

  test("the keyboard picks up, moves and drops, and focus stays on the item", async ({ page }) => {
    await openDemo(page, "sortable-list/controlled");
    const list = page.getByRole("listbox", { name: "Items" });
    await page.getByRole("button", { name: "Reset" }).focus();
    await page.keyboard.press("Tab");
    const person = list.getByRole("option", { name: "Item 1" });
    await expect(person).toBeFocused();

    await page.keyboard.press("Space");
    await expect(person).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Space");

    await expect(person).toHaveAttribute("aria-selected", "false");
    await expect(person).toBeFocused();
    await expect(options(list)).toHaveText(["Item 2", "Item 3", "Item 1", "Item 4"]);
    await expect(page.getByText("Item 2 › Item 3 › Item 1 › Item 4")).toBeVisible();
    // Read by the polite region, once the reader pauses.
    const polite = page.locator('[data-ui-sdk-announcer=""]');
    await expect(polite).toHaveAttribute("aria-live", "polite");
    await expect(polite).toContainText("Dropped Item 1");
  });

  test("a drag near the edge of a ScrollArea scrolls it, and the item stays under the pointer", async ({
    page,
  }) => {
    await openDemo(page, "sortable-list/long-list");
    const list = page.getByRole("grid", { name: "Items" });
    const viewport = page.locator('[data-slot="scroll-area-viewport"]');
    const rows = list.getByRole("row");
    const name = (await rows.first().textContent())!;
    // The dragged row, by its name: it changes places as it goes.
    const row = rows.filter({ has: page.getByRole("button", { name: `Reorder ${name}` }) });
    expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);

    const start = await centre(page.getByRole("button", { name: `Reorder ${name}` }));
    const box = (await viewport.boundingBox())!;
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x, start.y + 6, { steps: 2 });
    // Hold the pointer inside the bottom edge band; nudge it so each frame has a move.
    const edge = box.y + box.height - 6;
    await page.mouse.move(start.x, edge, { steps: 8 });
    await expect
      .poll(async () => {
        await page.mouse.move(start.x, edge + 1);
        await page.mouse.move(start.x, edge);
        return viewport.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1);
      })
      .toBe(true);
    // The list scrolled under it and the row kept up: it is held at the end of
    // the list, where the pointer is, resisting past it rather than pushing the
    // list's content further.
    await expect(row).toHaveAttribute("data-dragging", "");
    // The scroll reaching its end is not the row reaching its place: the row is drawn on the next
    // frame after the last scroll and after the list reorders under it, so wait for where it is
    // held, with the pointer still in the band.
    await expect
      .poll(async () => {
        await page.mouse.move(start.x, edge + 1);
        await page.mouse.move(start.x, edge);
        const held = (await row.boundingBox())!;
        return {
          insideList: held.y + held.height <= box.y + box.height,
          underPointer: edge - (held.y + held.height / 2) < held.height,
        };
      })
      .toEqual({ insideList: true, underPointer: true });
    expect(
      await viewport.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight),
    ).toBeLessThanOrEqual(1);
    await page.mouse.up();

    const after = await rows.allTextContents();
    expect(after.indexOf(name)).toBeGreaterThan(after.length - 4);
  });

  test("with handle, the grip drags its row, and the remove button removes it without a jump", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openDemo(page, "sortable-list/handle");
    const grid = page.getByRole("grid", { name: "Items" });
    const grip = page.getByRole("button", { name: "Reorder Item 1" });
    await dragTo(page, grip, page.getByRole("button", { name: "Reorder Item 3" }));
    await expect(grid.getByRole("row")).toHaveText([/Item 2/, /Item 3/, /Item 1/, /Item 4/]);
    await expect(grip).toBeFocused();

    const played = await recordAnimations(page);
    await page.getByRole("button", { name: "Remove Item 3" }).click();
    await expect(grid.getByRole("row")).toHaveCount(3);
    // Focus goes to the same cell of the row now in the removed row's place.
    await expect(page.getByRole("button", { name: "Remove Item 1" })).toBeFocused();
    // The removed row leaves as an inert copy, and the rows below close the gap with a spring.
    const animations = await played();
    expect(animations.some((a) => a.exiting && a.text.includes("Item 3"))).toBe(true);
    const below = animations.filter((a) => !a.exiting);
    expect(below.map((a) => a.text)).toEqual(
      expect.arrayContaining([expect.stringMatching(/Item 1/)]),
    );
    await expect(page.locator("[data-exiting]")).toHaveCount(0);
  });

  test("with handle, the grid is one tab stop and Delete removes the focused row", async ({
    page,
  }) => {
    await openDemo(page, "sortable-list/handle");
    const grid = page.getByRole("grid", { name: "Items" });
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Reorder Item 1" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("button", { name: "Remove Item 2" })).toBeFocused();
    await page.keyboard.press("Delete");
    await expect(grid.getByRole("row")).toHaveText([/Item 1/, /Item 3/, /Item 4/]);
    await expect(page.getByRole("button", { name: "Remove Item 3" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(grid.locator(":focus")).toHaveCount(0);
  });

  test("a horizontal list drags along its row", async ({ page }) => {
    await openDemo(page, "sortable-list/horizontal");
    const list = page.getByRole("listbox", { name: "Items" });
    const from = list.getByRole("option", { name: "Item 1" });
    const to = list.getByRole("option", { name: "Item 3" });
    const start = await centre(from);
    const end = await centre(to);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 6, start.y, { steps: 2 });
    await page.mouse.move(end.x + 8, end.y, { steps: 8 });
    await page.mouse.up();
    await expect(options(list)).toHaveText(["Item 2", "Item 3", "Item 1", "Item 4", "Item 5"]);
  });

  test("a horizontal list that wraps drops by row, then by column", async ({ page }) => {
    await page.setViewportSize({ width: 300, height: 700 });
    await openDemo(page, "sortable-list/horizontal");
    const list = page.getByRole("listbox", { name: "Items" });
    const first = list.getByRole("option", { name: "Item 1" });
    const last = list.getByRole("option", { name: "Item 5" });
    const [a, b] = [(await first.boundingBox())!, (await last.boundingBox())!];
    expect(b.y, "the row wraps at this width").toBeGreaterThan(a.y + a.height);

    const start = await centre(first);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 6, start.y, { steps: 2 });
    await page.mouse.move(b.x + b.width - 2, b.y + b.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(options(list)).toHaveText(["Item 2", "Item 3", "Item 4", "Item 5", "Item 1"]);
  });

  test("a disabled item does not move under the pointer", async ({ page }) => {
    await openDemo(page, "sortable-list/disabled");
    const list = page.getByRole("listbox", { name: "Items" });
    const before = await order(list);
    await dragTo(page, list.getByRole("option", { name: "Disabled item" }), options(list).first());
    await expect(page.locator("[data-dragging]")).toHaveCount(0);
    await expect(options(list)).toHaveText(before);
  });

  test("under reduced motion nothing springs, and a dragged item's translate never transitions", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openDemo(page, "sortable-list/basic");
    const list = page.getByRole("listbox", { name: "Items" });
    const played = await recordAnimations(page);
    await dragTo(page, options(list).first(), options(list).nth(2), { drop: false });
    // styles.css collapses every CSS animation and transition to 0.01ms under
    // reduced motion, and the springs, which CSS can't reach, don't start.
    const durations = await page.evaluate(() =>
      document
        .getAnimations()
        .map((animation) => Number(animation.effect?.getComputedTiming().duration)),
    );
    await page.mouse.up();
    expect(durations.every((ms) => ms <= 0.01)).toBe(true);
    expect(await played()).toEqual([]);
    await expect(options(list)).toHaveText(["Item 2", "Item 3", "Item 1", "Item 4"]);

    // With motion allowed, the lift may transition, but never the translate that follows the pointer.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await dragTo(page, options(list).first(), options(list).nth(2), { drop: false });
    const properties = await page.evaluate(() =>
      getComputedStyle(document.querySelector("[data-dragging]")!).transitionProperty.split(", "),
    );
    await page.mouse.up();
    expect(properties).not.toContain("all");
    expect(properties).not.toContain("translate");
    expect(properties).not.toContain("transform");
  });
});
