/**
 * Empty's silhouette in a real browser (#247): what jsdom cannot drag or animate. A native drag of
 * a record onto a slot, a file dropped on the silhouette (built with the page's own DataTransfer),
 * the arrival that plays once and not under reduced motion, and focus staying inside the empty
 * state as records leave. The keys and callbacks are held by tests/components/empty-ghost.test.tsx.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

const docks = (page: Page) => page.getByRole("list", { name: "Docks in zone C" });
const dock = (page: Page, i: number) => docks(page).getByRole("listitem").nth(i);

/** Drops a file named `name` on the silhouette, as a drag from the desktop would. */
async function dropFile(page: Page, name: string, type = "") {
  await page.locator('[data-slot="empty-ghost"]').evaluate(
    (ghost, file) => {
      const data = new DataTransfer();
      data.items.add(new File(["x"], file.name, { type: file.type }));
      for (const type of ["dragenter", "dragover", "drop"]) {
        ghost.dispatchEvent(
          new DragEvent(type, { dataTransfer: data, bubbles: true, cancelable: true }),
        );
      }
    },
    { name, type },
  );
}

test.describe("EmptyGhost", () => {
  test("a record dragged onto a free dock fills it, and Backspace takes it back", async ({
    page,
  }) => {
    await openDemo(page, "empty/ghost-slots");
    await page
      .getByRole("button", { name: "Assign AGV-03 to the next free dock" })
      .dragTo(dock(page, 4));
    await expect(dock(page, 4)).toContainText("AGV-03");
    await expect(page.getByRole("button", { name: /AGV-03/ })).toHaveCount(0);

    await page.getByRole("button", { name: "Assign AMR-07 to the next free dock" }).focus();
    await page.keyboard.press("Backspace");
    await expect(dock(page, 4)).not.toContainText("AGV-03");
    await expect(
      page.getByRole("button", { name: "Assign AGV-03 to the next free dock" }),
    ).toBeVisible();
  });

  test("pressing records keeps focus inside the empty state as each one leaves", async ({
    page,
  }) => {
    await openDemo(page, "empty/ghost-slots");
    await page.getByRole("button", { name: "Assign AMR-07 to the next free dock" }).focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: "Assign AMR-12 to the next free dock" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Clear docks" })).toBeFocused();
    await expect(dock(page, 2)).toContainText("AGV-03");
  });

  test("a slot pops in once when it fills, and appears at once under reduced motion", async ({
    page,
  }) => {
    // Record every scripted animation a slot starts, so a pop that has already ended still counts.
    // The slots' CSS transitions (border and fill) are not scripted and are not recorded.
    await page.addInitScript(() => {
      const started: { text: string; duration: unknown; iterations: unknown }[] = [];
      (window as unknown as { pops: typeof started }).pops = started;
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (keyframes, options) {
        const timing = (typeof options === "object" ? options : {}) as KeyframeAnimationOptions;
        if (this.getAttribute("data-slot") === "empty-ghost-slot")
          started.push({
            text: this.textContent ?? "",
            duration: timing.duration,
            iterations: timing.iterations ?? 1,
          });
        return animate.call(this, keyframes, options);
      };
    });
    const pops = () => page.evaluate(() => (window as unknown as { pops: unknown[] }).pops);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openDemo(page, "empty/ghost-slots");
    await page.getByRole("button", { name: "Assign AMR-07 to the next free dock" }).click();
    await expect(dock(page, 0)).toContainText("AMR-07");
    expect(await pops()).toEqual([
      expect.objectContaining({
        duration: 180,
        iterations: 1,
        text: expect.stringContaining("AMR-07"),
      }),
    ]);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Assign AMR-12 to the next free dock" }).click();
    await expect(dock(page, 1)).toContainText("AMR-12");
    // Reduced motion: AMR-12 arrives with no pop, and AMR-07's pop did not play again.
    expect(await pops()).toHaveLength(1);
  });

  test("a YAML dropped on the silhouette creates the project; another file is refused", async ({
    page,
  }) => {
    await openDemo(page, "empty/ghost-drop");
    await dropFile(page, "notes.txt", "text/plain");
    await expect(
      page.getByRole("status").filter({ hasText: "notes.txt was not added" }),
    ).toHaveText("notes.txt was not added. This takes .yaml or .yml files.");
    await expect(page.getByText("No projects yet")).toBeVisible();

    await dropFile(page, "line-north.yaml");
    await expect(page.getByText("line-north", { exact: true })).toBeVisible();
  });

  test("N creates the project from the keyboard", async ({ page }) => {
    await openDemo(page, "empty/ghost-drop");
    await page.getByRole("button", { name: "Import from YAML" }).focus();
    await page.keyboard.press("n");
    await expect(page.getByText("untitled", { exact: true })).toBeVisible();
  });
});
