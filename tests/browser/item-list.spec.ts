/**
 * An `asChild` Item inside an ItemGroup keeps the list valid: the group is `role="list"`, so axe
 * (`aria-required-children`) wants only list items inside it. No demo puts a linked row in a
 * group, so the real components are rendered to markup here and audited in Chromium.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Item, ItemGroup, ItemTitle } from "../../src/components/item";

test("a group of linked rows has no list violation", async ({ page }) => {
  const markup = renderToStaticMarkup(
    createElement(
      ItemGroup,
      null,
      createElement(
        Item,
        { asChild: true },
        createElement("a", { href: "/runs/418" }, createElement(ItemTitle, null, "Run 418")),
      ),
      createElement(
        Item,
        { asChild: true },
        createElement("a", { href: "/runs/419" }, createElement(ItemTitle, null, "Run 419")),
      ),
      createElement(Item, null, createElement(ItemTitle, null, "Run 420")),
    ),
  );
  await page.setContent(
    `<!doctype html><html lang="en"><title>Items</title><main>${markup}</main>`,
  );

  const results = await new AxeBuilder({ page })
    .withRules(["aria-required-children", "aria-required-parent", "list", "listitem"])
    .analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("link")).toHaveCount(2);
});
