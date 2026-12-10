/**
 * `ComboboxVirtualList` (#88, experimental) in a real browser, with 10,000 items: only a window of
 * the options is in the DOM, the keyboard reaches the last one, and the highlighted option is
 * scrolled into view. jsdom lays nothing out, so this is where the scrolling is held; the rest of
 * the contract is `tests/components/combobox-virtual-list.test.tsx`.
 */
import { expect, test, type Locator } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const DEMO = "combobox/virtualized";

/** Whether `option` lies wholly inside the scrolling list's visible box. */
async function inView(list: Locator, option: Locator): Promise<boolean> {
  const [outer, inner] = await Promise.all([list.boundingBox(), option.boundingBox()]);
  if (!outer || !inner) return false;
  return inner.y >= outer.y - 0.5 && inner.y + inner.height <= outer.y + outer.height + 0.5;
}

test.describe("ComboboxVirtualList", () => {
  test("renders a window of 10,000 options, named after its field", async ({ page }) => {
    await openDemo(page, DEMO);
    await page.getByRole("combobox", { name: "Frame" }).click();
    const list = page.getByRole("listbox", { name: "Frame" });
    await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toBeVisible();
    const count = await list.getByRole("option").count();
    expect(count).toBeGreaterThan(5);
    expect(count).toBeLessThan(40);
    await expect(list.getByRole("option").first()).toHaveAttribute("aria-setsize", "10000");
  });

  test("the keyboard reaches the last option, which is scrolled into view", async ({ page }) => {
    await openDemo(page, DEMO);
    const field = page.getByRole("combobox", { name: "Frame" });
    await field.click();
    const list = page.getByRole("listbox", { name: "Frame" });
    await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toBeVisible();

    // From the field with nothing highlighted, ArrowUp goes to the last match.
    await page.keyboard.press("ArrowUp");
    const last = list.getByRole("option", { name: "Frame 10000", exact: true });
    await expect(last).toHaveAttribute("aria-posinset", "10000");
    await expect(field).toHaveAttribute("aria-activedescendant", (await last.getAttribute("id"))!);
    await expect(last).toHaveAttribute("data-highlighted", "");
    await expect.poll(() => inView(list, last)).toBe(true);
    await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toHaveCount(0);
    expect(await list.getByRole("option").count()).toBeLessThan(40);

    await page.keyboard.press("Enter");
    await expect(field).toHaveValue("Frame 10000");
  });

  test("ArrowDown walks past the rendered window and keeps the highlight in view", async ({
    page,
  }) => {
    await openDemo(page, DEMO);
    const field = page.getByRole("combobox", { name: "Frame" });
    await field.click();
    const list = page.getByRole("listbox", { name: "Frame" });
    await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toBeVisible();
    for (let i = 0; i < 60; i++) await page.keyboard.press("ArrowDown");
    const sixtieth = list.getByRole("option", { name: "Frame 60", exact: true });
    await expect(sixtieth).toHaveAttribute("data-highlighted", "");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      (await sixtieth.getAttribute("id"))!,
    );
    await expect.poll(() => inView(list, sixtieth)).toBe(true);
    await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toHaveCount(0);
  });

  test("scrolling halfway renders the rows there, and only those", async ({ page }) => {
    await openDemo(page, DEMO);
    await page.getByRole("combobox", { name: "Frame" }).click();
    const list = page.getByRole("listbox", { name: "Frame" });
    await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toBeVisible();
    await list.evaluate((el) => {
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
    });
    // Whatever the rows measure, the option under the middle of the list is about the 5,000th.
    const middle = () =>
      list.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return Number(hit?.closest('[role="option"]')?.getAttribute("aria-posinset") ?? 0);
      });
    await expect.poll(middle).toBeGreaterThan(4_900);
    expect(await middle()).toBeLessThan(5_100);
    await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toHaveCount(0);
    expect(await list.getByRole("option").count()).toBeLessThan(40);
  });

  test("after a keyboard jump, the wheel scrolls the list and it stays", async ({ page }) => {
    await openDemo(page, DEMO);
    const field = page.getByRole("combobox", { name: "Frame" });
    await field.click();
    const list = page.getByRole("listbox", { name: "Frame" });
    await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toBeVisible();
    await page.keyboard.press("ArrowUp");
    const last = list.getByRole("option", { name: "Frame 10000", exact: true });
    await expect.poll(() => inView(list, last)).toBe(true);
    const bottom = await list.evaluate((el) => el.scrollTop);

    await list.hover();
    await page.mouse.wheel(0, -2_000);
    await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeLessThan(bottom - 1_000);
    await settled(page);
    const scrolled = await list.evaluate((el) => el.scrollTop);
    expect(scrolled).toBeLessThan(bottom - 1_000);
    // Hovering the list to scroll it moves the highlight to the option under the pointer; whichever
    // it is, the option the field names is in the DOM.
    const activeId = await field.getAttribute("aria-activedescendant");
    if (activeId)
      await expect(page.locator(`[id="${activeId}"]`)).toHaveAttribute("role", "option");
  });

  test("typing narrows the whole collection and shows the empty state", async ({ page }) => {
    await openDemo(page, DEMO);
    const field = page.getByRole("combobox", { name: "Frame" });
    await field.fill("frame 9999");
    const list = page.getByRole("listbox", { name: "Frame" });
    await expect(list.getByRole("option", { name: "Frame 9999", exact: true })).toBeVisible();
    await expect(list.getByRole("option")).toHaveCount(1);
    await field.fill("frame 10001");
    await expect(page.getByText("No matching frame")).toBeVisible();
  });
});
