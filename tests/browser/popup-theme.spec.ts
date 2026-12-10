/**
 * Every popup follows the page's theme (#100). Select, Combobox, DropdownMenu and ContextMenu
 * once carried a literal `dark` class and painted dark on a light page; the maintainer chose
 * that they paint on `popover` like Popover does, light on a light page and dark on a dark one.
 */
import { expect, type Page, test } from "@playwright/test";

import { openDemo } from "./fixture";

/** `--popover` as the page resolves it, in the form `backgroundColor` reports. */
function pagePopover(page: Page): Promise<string> {
  return page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--popover)";
    document.body.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  });
}

const POPUPS = [
  {
    demo: "select/overview",
    slot: "select-content",
    open: (page: Page) => page.getByRole("combobox", { name: "Fruit" }).click(),
  },
  {
    demo: "combobox/overview",
    slot: "combobox-content",
    open: async (page: Page) => {
      await page.getByRole("combobox", { name: "Person" }).click();
      await page.keyboard.press("ArrowDown");
    },
  },
  {
    demo: "dropdown-menu/overview",
    slot: "dropdown-menu-content",
    open: (page: Page) => page.getByRole("button", { name: "Actions" }).click(),
  },
  {
    demo: "context-menu/basic",
    slot: "context-menu-content",
    open: (page: Page) => page.getByText("report.pdf").click({ button: "right" }),
  },
];

for (const theme of ["light", "dark"] as const) {
  for (const { demo, slot, open } of POPUPS) {
    test(`${demo} paints its popup on the page's popover role in ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await openDemo(page, demo);
      await open(page);
      const popup = page.locator(`[data-slot="${slot}"]`).first();
      await expect(popup).toBeVisible();
      const expected = await pagePopover(page);
      await expect
        .poll(() => popup.evaluate((el) => getComputedStyle(el).backgroundColor))
        .toBe(expected);
    });
  }
}
