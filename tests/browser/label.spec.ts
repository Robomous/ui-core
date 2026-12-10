/**
 * Label dims beside a disabled control: the stylesheet reads `peer-disabled` (the control comes
 * first and carries `peer`) and `group-data-disabled` (a shared parent carries `group` and
 * `data-disabled`). The group is unnamed on purpose (DESIGN, *State attributes*, #109): Label dims
 * under any disabled group the caller marks, which is what the `label/disabled-group` demo does,
 * so this test is what a named group would break. jsdom has no stylesheet, so the dimming is read
 * from the computed style of the two demos that show each recipe. The label stays readable, only
 * quieter, in both themes.
 */
import { expect, test, type Locator } from "@playwright/test";

import { openDemo } from "./fixture";

const THEMES = ["light", "dark"] as const;

const opacity = (label: Locator) =>
  label.evaluate((node) => Number(getComputedStyle(node).opacity));

for (const theme of THEMES) {
  test.describe(theme, () => {
    test.use({ colorScheme: theme });

    test("dims the label of a disabled peer control, and only that one", async ({ page }) => {
      await openDemo(page, "label/disabled-peer");
      await expect(page.getByRole("textbox", { name: "Disabled" })).toBeDisabled();
      await expect(page.getByText("Disabled", { exact: true })).toBeVisible();
      await expect.poll(() => opacity(page.getByText("Disabled", { exact: true }))).toBeLessThan(1);
      expect(await opacity(page.getByText("Enabled", { exact: true }))).toBe(1);
    });

    test("dims the label under a disabled group, and only that one", async ({ page }) => {
      await openDemo(page, "label/disabled-group");
      await expect(page.getByRole("textbox", { name: "Disabled" })).toBeDisabled();
      await expect.poll(() => opacity(page.getByText("Disabled", { exact: true }))).toBeLessThan(1);
      expect(await opacity(page.getByText("Enabled", { exact: true }))).toBe(1);
    });
  });
}
