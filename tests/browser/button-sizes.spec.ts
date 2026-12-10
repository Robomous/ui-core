/**
 * Button's sizes as the box a reader meets. The class strings that draw them are not asserted
 * anywhere; what the catalog promises is the outcome: four text heights that step up, and four
 * square icon sizes "each as tall as its text sibling" (the Icon demo's own words).
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

async function box(page: Page, name: string): Promise<{ width: number; height: number }> {
  const rect = await page.getByRole("button", { name, exact: true }).boundingBox();
  if (!rect) throw new Error(`${name} has no box`);
  return { width: rect.width, height: rect.height };
}

test("text sizes step up in height, xs through lg", async ({ page }) => {
  await openDemo(page, "button/sizes");
  const heights = [
    (await box(page, "Extra small")).height,
    (await box(page, "Small")).height,
    (await box(page, "Default")).height,
    (await box(page, "Large")).height,
  ];
  expect(heights).toEqual([...heights].sort((a, b) => a - b));
  expect(new Set(heights).size).toBe(4);
});

test("icon sizes are square, and as tall as the text size they pair with", async ({ page }) => {
  await openDemo(page, "button/sizes");
  const text = {
    xs: (await box(page, "Extra small")).height,
    sm: (await box(page, "Small")).height,
    default: (await box(page, "Default")).height,
    lg: (await box(page, "Large")).height,
  };

  await openDemo(page, "button/icon");
  const icons = {
    xs: await box(page, "Settings, extra small"),
    sm: await box(page, "Settings, small"),
    default: await box(page, "Settings"),
    lg: await box(page, "Settings, large"),
  };
  for (const size of ["xs", "sm", "default", "lg"] as const) {
    expect(icons[size].width, `icon ${size} is square`).toBeCloseTo(icons[size].height, 1);
    expect(icons[size].height, `icon ${size} matches its text sibling`).toBeCloseTo(text[size], 1);
  }
});
