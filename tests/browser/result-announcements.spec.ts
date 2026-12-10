/**
 * Result counts and loading are spoken from a polite live region (#85). A real browser is what says
 * the region is in the accessibility tree and that its text arrives after the request, not on every
 * key: Command's own region ("Loading results", then "3 results") and the ComboboxStatus of the
 * asynchronous Combobox demo ("Searching…", then "2 people found").
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test("command/async-search: the status region says loading, then the count", async ({ page }) => {
  await openDemo(page, "command/async-search");
  const status = page.locator("[data-slot=command-status]");
  await expect(status).toHaveAttribute("role", "status");
  await expect(status).toHaveAttribute("aria-live", "polite");
  await expect(status).toBeEmpty();
  // Visually hidden: it takes no room on the page.
  const box = await status.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(1);
  expect(box?.height).toBeLessThanOrEqual(1);

  await page.getByRole("combobox").fill("ti");
  await expect(page.getByRole("progressbar", { name: "Searching" })).toBeVisible();
  await expect(status).toHaveText("Loading results");
  await expect(status).toHaveText("3 results");
  await expect(page.getByRole("option")).toHaveCount(3);

  await page.getByRole("combobox").fill("zzz");
  await expect(status).toHaveText("No results");
  await expect(page.getByText("No pages found.")).toBeVisible();
});

test("combobox/async-search: ComboboxStatus says searching, then how many came back", async ({
  page,
}) => {
  await openDemo(page, "combobox/async-search");
  const field = page.getByRole("combobox", { name: "Person" });
  await field.fill("an");
  const status = page.locator("[data-slot=combobox-status]");
  await expect(status).toHaveAttribute("role", "status");
  await expect(status).toHaveText("Searching…");
  await expect(status).toHaveText("2 people found");
  await expect(page.getByRole("option")).toHaveCount(2);

  await field.fill("zzz");
  await expect(status).toHaveText("No people found");
});
