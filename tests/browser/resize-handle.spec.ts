/**
 * ResizeHandle in a real browser: what jsdom cannot do. A drag captures the pointer, so it goes on
 * after the pointer leaves the 24px grip; the page keeps the resize cursor and selects no text; a
 * ceiling given as a function follows the row as the window shrinks; a touch drag works because
 * the handle is `touch-action: none`; the handle takes no room in the layout; and the line's
 * transition collapses under reduced motion. The focus ring is measured with the others in
 * `focus-ring.spec.ts`, and the demos are audited by axe, target size included, in `a11y.spec.ts`.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const separator = (page: Page, name: string) => page.getByRole("separator", { name });
const valueNow = async (locator: Locator) => Number(await locator.getAttribute("aria-valuenow"));
const width = async (locator: Locator) => (await locator.boundingBox())!.width;
const centre = async (locator: Locator) => {
  const box = (await locator.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

test("a drag follows the pointer after it leaves the grip, and the page keeps the resize cursor", async ({
  page,
}) => {
  await openDemo(page, "resize-handle/overview");
  const handle = separator(page, "Resize details");
  const pane = page.getByRole("complementary", { name: "Details" });
  expect(await width(pane)).toBe(240);

  const start = await centre(handle);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await expect(handle).toHaveAttribute("data-dragging", "");
  await expect(page.locator("html")).toHaveAttribute("data-resize-handle-dragging", "vertical");

  // 100px towards the start edge, and far below the row: well outside the handle's box.
  await page.mouse.move(start.x - 50, start.y + 200, { steps: 5 });
  await page.mouse.move(start.x - 100, start.y + 400, { steps: 5 });
  await expect.poll(() => valueNow(handle)).toBe(340);
  expect(await width(pane)).toBe(340);

  // Over the list, which would show a text cursor, the page still shows the resize cursor, and
  // dragging across text selects none of it.
  const cursor = await page
    .getByRole("list", { name: "Files" })
    .evaluate((el) => getComputedStyle(el).cursor);
  expect(cursor).toBe("col-resize");
  expect(await page.evaluate(() => getComputedStyle(document.body).userSelect)).toBe("none");

  await page.mouse.up();
  await expect(handle).not.toHaveAttribute("data-dragging");
  await expect(page.locator("html")).not.toHaveAttribute("data-resize-handle-dragging");
  expect(await page.evaluate(() => window.getSelection()?.toString() ?? "")).toBe("");
  expect(await width(pane)).toBe(340);
});

test("Escape during a drag puts the width back", async ({ page }) => {
  await openDemo(page, "resize-handle/overview");
  const handle = separator(page, "Resize details");
  const start = await centre(handle);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x - 80, start.y, { steps: 4 });
  await expect.poll(() => valueNow(handle)).toBe(320);
  await expect(handle).toBeFocused();
  await page.keyboard.press("Escape");
  await expect.poll(() => valueNow(handle)).toBe(240);
  await page.mouse.move(start.x - 160, start.y, { steps: 4 });
  await page.mouse.up();
  expect(await valueNow(handle)).toBe(240);
});

test("the keyboard moves the edge, and End reads a ceiling that follows the window", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await openDemo(page, "resize-handle/overview");
  const handle = separator(page, "Resize details");
  const pane = page.getByRole("complementary", { name: "Details" });
  const row = page.locator("div:has(> [data-slot='resize-handle'])");
  const ceiling = async () => (await row.evaluate((el) => el.clientWidth)) - 160;

  await handle.focus();
  await page.keyboard.press("ArrowLeft");
  await expect.poll(() => valueNow(handle)).toBe(256);
  await page.keyboard.press("Shift+ArrowRight");
  await expect.poll(() => valueNow(handle)).toBe(192);
  await page.keyboard.press("Home");
  await expect.poll(() => valueNow(handle)).toBe(160);

  const wide = await ceiling();
  await expect(handle).toHaveAttribute("aria-valuemax", String(wide));
  await page.keyboard.press("End");
  await expect.poll(() => valueNow(handle)).toBe(wide);
  expect(await width(pane)).toBe(wide);

  // The window shrinks while the handle has focus: the ceiling is read again, and the next key
  // moves from inside the new range.
  await page.setViewportSize({ width: 700, height: 800 });
  const narrow = await ceiling();
  expect(narrow).toBeLessThan(wide);
  await expect(handle).toHaveAttribute("aria-valuemax", String(narrow));
  await expect(handle).toHaveAttribute("aria-valuenow", String(narrow));
  await page.keyboard.press("End");
  await expect.poll(() => valueNow(handle)).toBe(narrow);
  expect(await width(pane)).toBe(narrow);

  await page.keyboard.press("Enter");
  await expect.poll(() => valueNow(handle)).toBe(240);
});

test("in a right-to-left page the arrows and the drag are mirrored", async ({ page }) => {
  await openDemo(page, "resize-handle/overview");
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const handle = separator(page, "Resize details");
  const pane = page.getByRole("complementary", { name: "Details" });
  // The pane now sits on the left, and its start edge is its right edge.
  const handleX = (await centre(handle)).x;
  expect((await centre(pane)).x).toBeLessThan(handleX);

  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => valueNow(handle)).toBe(256);

  const start = await centre(handle);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 44, start.y, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => valueNow(handle)).toBe(300);
  expect(await width(pane)).toBe(300);
});

test("a horizontal handle resizes a height", async ({ page }) => {
  await openDemo(page, "resize-handle/horizontal");
  const handle = separator(page, "Resize console");
  const consolePane = page.getByRole("region", { name: "Console" });
  await expect(handle).toHaveAttribute("aria-valuetext", "112 pixels tall");

  const start = await centre(handle);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await expect(page.locator("html")).toHaveAttribute("data-resize-handle-dragging", "horizontal");
  await page.mouse.move(start.x, start.y - 40, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => valueNow(handle)).toBe(152);
  expect((await consolePane.boundingBox())!.height).toBe(152);

  await handle.focus();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => valueNow(handle)).toBe(136);
});

test("a touch drag resizes the panel", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "touch is driven through the Chrome DevTools Protocol");
  await openDemo(page, "resize-handle/side-end");
  const handle = separator(page, "Resize folders");
  const nav = page.getByRole("navigation", { name: "Folders" });
  expect(await handle.evaluate((el) => getComputedStyle(el).touchAction)).toBe("none");

  const cdp = await page.context().newCDPSession(page);
  const start = await centre(handle);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y: start.y }],
    });
  await touch("touchStart", start.x);
  for (let step = 1; step <= 6; step++) await touch("touchMove", start.x + step * 10);
  await touch("touchEnd", start.x + 60);

  await expect.poll(() => valueNow(handle)).toBe(260);
  expect(await width(nav)).toBe(260);
});

test("the handle takes no room in the layout, and its line sits on the edge", async ({ page }) => {
  await openDemo(page, "resize-handle/overview");
  const handle = separator(page, "Resize details");
  const list = page.getByRole("list", { name: "Files" });
  const pane = page.getByRole("complementary", { name: "Details" });
  const row = page.locator("div:has(> [data-slot='resize-handle'])");

  const [listBox, paneBox, handleBox, rowWidth] = await Promise.all([
    list.boundingBox(),
    pane.boundingBox(),
    handle.boundingBox(),
    row.evaluate((el) => el.clientWidth),
  ]);
  expect(listBox!.width + paneBox!.width).toBeCloseTo(rowWidth, 0);
  // A 24px target, reaching 4px over the edge before it and 20px into the pane.
  expect(handleBox!.width).toBe(24);
  expect(handleBox!.x).toBeCloseTo(paneBox!.x - 4, 1);

  const line = handle.locator('[data-slot="resize-handle-line"]');
  const lineBox = (await line.boundingBox())!;
  expect(lineBox.width).toBe(2);
  expect(lineBox.x + lineBox.width / 2).toBeCloseTo(paneBox!.x, 1);
});

test("a disabled handle does not move under the pointer and is not a tab stop", async ({
  page,
}) => {
  await openDemo(page, "resize-handle/disabled");
  const handle = separator(page, "Resize details");
  await expect(handle).toHaveAttribute("aria-disabled", "true");
  await expect(handle).toHaveAttribute("tabindex", "-1");
  const pane = page.getByRole("complementary", { name: "Details" });
  const start = await centre(handle);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x - 60, start.y, { steps: 3 });
  await page.mouse.up();
  expect(await valueNow(handle)).toBe(220);
  expect(await width(pane)).toBe(220);
  await expect(page.locator("html")).not.toHaveAttribute("data-resize-handle-dragging");
});

test("the line brightens after a short hover delay, and the transition collapses under reduced motion", async ({
  page,
}) => {
  await openDemo(page, "resize-handle/overview");
  const handle = separator(page, "Resize details");
  const line = handle.locator('[data-slot="resize-handle-line"]');
  const timing = () =>
    line.evaluate((el) => {
      const style = getComputedStyle(el);
      return { duration: style.transitionDuration, delay: style.transitionDelay };
    });

  expect((await timing()).delay).toBe("0s");
  await handle.hover();
  expect(await timing()).toEqual({ duration: "0.15s", delay: "0.15s" });
  // Hover darkens the line a fifth of the way toward the text: never the focus ring's colour.
  await settled(page);
  const hovered = await line.evaluate((el) => getComputedStyle(el).backgroundColor);
  const soft = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "color-mix(in oklch, var(--border), var(--foreground) 18%)";
    document.body.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  });
  expect(hovered).toBe(soft);
  // Focus brightens it at once, with no delay.
  await handle.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(handle).toBeFocused();
  expect((await timing()).delay).toBe("0s");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await settled(page);
  // The base layer sets 0.01ms; Chromium writes it "1e-05s", WebKit "0.00001s". Read the number.
  expect(parseFloat((await timing()).duration)).toBe(0.00001);
  const background = await line.evaluate((el) => getComputedStyle(el).backgroundColor);
  const ring = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--ring)";
    document.body.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  });
  expect(background).toBe(ring);
});

test("a grip sits at the middle of the line, at rest", async ({ page }) => {
  await openDemo(page, "resize-handle/overview");
  const handle = separator(page, "Resize details");
  const line = (await handle.locator('[data-slot="resize-handle-line"]').boundingBox())!;
  const grip = (await handle.locator('[data-slot="resize-handle-grip"]').boundingBox())!;
  expect(grip.width).toBe(4);
  expect(grip.height).toBe(28);
  expect(grip.x + grip.width / 2).toBeCloseTo(line.x + line.width / 2, 1);
  expect(grip.y + grip.height / 2).toBeCloseTo(line.y + line.height / 2, 1);
});

test("the collapse button collapses the panel to its rail and brings it back at its width", async ({
  page,
}) => {
  await openDemo(page, "resize-handle/collapse");
  const handle = separator(page, "Resize details");
  const pane = page.getByRole("complementary", { name: "Details" });
  const before = await width(pane);
  const collapse = page.getByRole("button", { name: "Collapse details" });

  // A 24px knob centred on the line, near its head, and the seam takes no room.
  const knob = (await collapse.boundingBox())!;
  const line = (await handle.locator('[data-slot="resize-handle-line"]').boundingBox())!;
  expect(knob.width).toBe(24);
  expect(knob.x + knob.width / 2).toBeCloseTo(line.x + line.width / 2, 1);
  expect(knob.y).toBeLessThan(line.y + 16);

  await collapse.click();
  const expand = page.getByRole("button", { name: "Expand details" });
  await expect(expand).toHaveAttribute("aria-expanded", "false");
  await expect(handle).toHaveAttribute("aria-valuetext", "Collapsed");
  expect(await width(pane)).toBe(48);
  await expect(handle.locator('[data-slot="resize-handle-grip"]')).toBeHidden();

  // The handle overlaps the rail but lets the pointer through to it; the demo hands focus to the
  // handle as the rail goes.
  await page.getByRole("button", { name: "Show file info" }).click();
  await expect(page.getByRole("button", { name: "Collapse details" })).toBeVisible();
  await expect(handle).toBeFocused();
  expect(await width(pane)).toBe(before);
});

test("Enter on a collapsible handle collapses and restores, and focus stays on it", async ({
  page,
}) => {
  await openDemo(page, "resize-handle/collapse");
  const handle = separator(page, "Resize details");
  const pane = page.getByRole("complementary", { name: "Details" });
  const before = await width(pane);
  await handle.focus();
  await page.keyboard.press("Enter");
  await expect(handle).toHaveAttribute("aria-valuetext", "Collapsed");
  await expect(handle).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  expect(await width(pane)).toBe(48);
  await page.keyboard.press("Enter");
  await expect(handle).not.toHaveAttribute("aria-valuetext", "Collapsed");
  expect(await width(pane)).toBe(before);
  // The button comes after the handle in the tab order.
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Collapse details" })).toBeFocused();
});
