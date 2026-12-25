/**
 * The launcher palette (#227), where only a browser can tell: Cmd/Ctrl+K opens and closes it with
 * no animation, the one highlight ends up behind the selected row, it slides only after the arrow
 * keys, and records arrive under a skeleton.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

const search = (page: Page) =>
  page.getByRole("combobox", { name: "Search records or run an action" });
const highlight = (page: Page) => page.locator("[data-slot=command-highlight]");

/** That the highlight covers the selected option, once nothing is moving. */
async function expectBehindSelected(page: Page) {
  await settled(page);
  const box = (await highlight(page).boundingBox())!;
  const option = (await page.getByRole("option", { selected: true }).boundingBox())!;
  for (const key of ["x", "y", "width", "height"] as const) {
    expect(box[key], `highlight ${key}`).toBeCloseTo(option[key], 0);
  }
}

test("Ctrl+K opens and closes the palette with no animation on it or its scrim", async ({
  page,
}) => {
  await openDemo(page, "command/overview");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await expect(dialog).toBeVisible();
  await expect(search(page)).toBeFocused();
  // Nothing on the palette or its scrim animates: both are there, at rest, on the first frame. The
  // list's edge fade is scroll-driven, not a motion in time, and is not counted.
  const running = () =>
    page.evaluate(
      () =>
        document.getAnimations().filter((animation) => {
          if (!(animation.timeline instanceof DocumentTimeline)) return false;
          const target = (animation.effect as KeyframeEffect | null)?.target;
          return target?.closest("[data-slot=dialog-content], [data-slot=dialog-overlay]");
        }).length,
    );
  expect(await running(), "nothing animates on open").toBe(0);

  await page.keyboard.press("Control+k");
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("[data-slot=dialog-overlay]")).toHaveCount(0);
});

test("the highlight sits behind the selected row, after keys and after the pointer", async ({
  page,
}) => {
  await openDemo(page, "command/overview");
  await page.getByRole("button", { name: /Search or jump to/ }).click();
  await expect(search(page)).toBeFocused();

  await expectBehindSelected(page);

  await page.keyboard.press("ArrowDown");
  await expect(highlight(page)).toHaveAttribute("data-glide", "");
  await expectBehindSelected(page);

  const target = page.getByRole("option", { name: /Open logs/ });
  await target.hover();
  await expect(target).toHaveAttribute("aria-selected", "true");
  await expect(highlight(page)).not.toHaveAttribute("data-glide");
  await expectBehindSelected(page);
});

test("records arrive under a skeleton, and an empty search says so", async ({ page }) => {
  await openDemo(page, "command/overview");
  await page.getByRole("button", { name: /Search or jump to/ }).click();

  await search(page).fill("amr");
  await expect(page.getByRole("progressbar", { name: "Searching records" })).toBeVisible();
  await expect(page.getByRole("option", { name: /AMR-07/ })).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(0);

  await search(page).fill("zzzz");
  await expect(page.getByText("No results for “zzzz”")).toBeVisible();
  await expect(highlight(page)).toBeHidden();
});
