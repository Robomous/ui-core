/**
 * The open popup list of every Combobox demo has an accessible name, taken from the field that
 * opens it (#86). Base UI leaves the list without one; `ComboboxList` reads it from the field,
 * and a real browser's accessibility tree is what says whether it took.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

const DEMOS: [demo: string, name: string][] = [
  ["combobox/overview", "Person"],
  ["combobox/single-select", "Fruit"],
  ["combobox/clearable", "Fruit"],
  ["combobox/controlled", "Fruit"],
  ["combobox/grouped", "Food"],
  ["combobox/multi-select", "People"],
];

for (const [demo, name] of DEMOS) {
  test(`${demo}: the open list is named "${name}"`, async ({ page }) => {
    await openDemo(page, demo);
    await page.getByRole("combobox", { name, exact: true }).first().click();
    await expect(page.getByRole("listbox", { name, exact: true })).toBeVisible();
    await expect(page.getByRole("listbox")).toHaveAccessibleName(name);
  });
}
