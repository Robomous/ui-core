/**
 * The check that marks the selected Select item sits at the item's right edge. The item reserves
 * room for it, so a long label wraps before the check instead of running underneath it. Only a
 * browser lays the text out, so only a browser can tell.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test("a long selected Select label never runs under the check", async ({ page }) => {
  await openDemo(page, "select/multiline");
  await page.getByRole("combobox", { name: "Multiline" }).click();

  const selected = page.getByRole("option", { selected: true });
  await expect(selected).toBeVisible();

  const { textRight, checkLeft } = await selected.evaluate((item) => {
    // The right-most edge of any text in the item: the check is an svg, so it adds none.
    let textRight = 0;
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) textRight = Math.max(textRight, rect.right);
    }
    const check = item.querySelector("svg");
    return { textRight, checkLeft: check ? check.getBoundingClientRect().left : Infinity };
  });

  expect(Number.isFinite(checkLeft), "the selected item draws a check").toBe(true);
  expect(textRight, "the label ends before the check starts").toBeLessThanOrEqual(checkLeft);
});
