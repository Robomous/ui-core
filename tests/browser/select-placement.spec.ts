/**
 * Where a Select's list lands (#226): beside the trigger, never over it, on the side and alignment
 * the call site picks. Only a browser lays the list out, so only a browser can measure it.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo, settled } from "./fixture";

/**
 * Opens the select and measures it. The trigger is measured first: while the list is open the page
 * behind it is hidden from the accessibility tree, so a role query would no longer find it.
 */
async function open(page: Page, trigger: Locator) {
  const box = (await trigger.boundingBox())!;
  await trigger.click();
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  // The entrance zooms and slides the list; measure where it comes to rest.
  await settled(page);
  return { list: (await listbox.boundingBox())!, trigger: box };
}

test("by default the list opens below the trigger, aligned to its start and at least as wide", async ({
  page,
}) => {
  await openDemo(page, "select/overview");
  const trigger = page.getByRole("combobox", { name: "Fruit" });
  const { list, trigger: box } = await open(page, trigger);

  expect(list.y, "the list starts below the trigger").toBeGreaterThanOrEqual(box.y + box.height);
  expect(Math.abs(list.x - box.x), "the list lines up with the trigger's start").toBeLessThan(1);
  expect(list.width).toBeGreaterThanOrEqual(box.width - 1);
});

test("a status bar select opens upward, and a toolbar filter aligns to its end", async ({
  page,
}) => {
  await openDemo(page, "select/placement");

  const environment = page.getByRole("combobox", { name: "Environment" });
  let { list, trigger } = await open(page, environment);
  expect(list.y + list.height, "the list ends above the trigger").toBeLessThanOrEqual(trigger.y);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();

  const filter = page.getByRole("combobox", { name: "Filter by status" });
  ({ list, trigger } = await open(page, filter));
  expect(list.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);
  expect(
    Math.abs(list.x + list.width - (trigger.x + trigger.width)),
    "the list lines up with the trigger's end",
  ).toBeLessThan(1);
});

test("the side the reader picks moves the list, and the placeholder is never an option", async ({
  page,
}) => {
  await openDemo(page, "select/side");
  await page.getByRole("radio", { name: "right" }).click();

  const trigger = page.getByRole("combobox", { name: "Assign to robot" });
  await expect(trigger).toHaveText(/Choose a robot/);
  const { list, trigger: box } = await open(page, trigger);
  expect(list.x, "the list starts right of the trigger").toBeGreaterThanOrEqual(box.x + box.width);
  await expect(page.getByRole("option", { name: /Choose a robot/ })).toHaveCount(0);
});
