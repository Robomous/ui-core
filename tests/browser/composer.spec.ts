/**
 * Composer's footer in a real layout (#242): it folds by its own width through a container query
 * and never wraps, which jsdom cannot measure. Also the parts that need a real browser: the
 * selection a tool press keeps, and the refusal a real keystroke at the limit triggers.
 */
import { expect, test, type Locator } from "@playwright/test";

import { openDemo } from "./fixture";

/** Every visible child of the footer sits on one row: their vertical centres agree. */
async function isOneRow(footer: Locator) {
  return footer.evaluate((element) => {
    const centres = Array.from(element.querySelectorAll<HTMLElement>(":scope > *"))
      .map((child) => child.getBoundingClientRect())
      .filter((box) => box.width > 0 && box.height > 0)
      .map((box) => Math.round(box.top + box.height / 2));
    return centres.length > 0 && centres.every((centre) => Math.abs(centre - centres[0]!) <= 1);
  });
}

test("at full width the toggle and the labelled send button show, on one row", async ({ page }) => {
  await openDemo(page, "composer/overview");
  await expect(page.getByRole("button", { name: "Markdown formatting" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Formatting", exact: true })).toBeHidden();
  await expect(page.getByText("Post note", { exact: true })).toBeVisible();
  expect(await isOneRow(page.locator('[data-slot="composer-footer"]'))).toBe(true);
});

test("under 380px the formatting folds into a menu, and under 300px send keeps only its icon", async ({
  page,
}) => {
  await openDemo(page, "composer/narrow");
  const [wide, narrow] = [
    page.locator('[data-slot="composer"]').nth(0),
    page.locator('[data-slot="composer"]').nth(1),
  ];

  await expect(wide.getByRole("button", { name: "Markdown formatting" })).toBeHidden();
  await expect(wide.getByRole("button", { name: "Formatting", exact: true })).toBeVisible();
  await expect(wide.getByText("Post note", { exact: true })).toBeVisible();

  const send = narrow.getByRole("button", { name: "Post note" });
  await expect(send).toBeVisible();
  const box = await send.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(box!.height + 1);

  for (const footer of await page.locator('[data-slot="composer-footer"]').all()) {
    expect(await isOneRow(footer)).toBe(true);
  }
});

test("a tool formats the selection and keeps it selected, with focus in the textarea", async ({
  page,
}) => {
  await openDemo(page, "composer/overview");
  const note = page.getByRole("textbox", { name: "Incident note" });
  await note.fill("make this bold");
  await note.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(10, 14));
  await page.getByRole("button", { name: "Markdown formatting" }).click();
  await page.getByRole("button", { name: "Bold" }).click();
  await expect(note).toHaveValue("make this **bold**");
  await expect(note).toBeFocused();
  expect(
    await note.evaluate((element: HTMLTextAreaElement) => [
      element.selectionStart,
      element.selectionEnd,
    ]),
  ).toEqual([12, 16]);
});

test("focus in the textarea rings the whole composer", async ({ page }) => {
  await openDemo(page, "composer/overview");
  const composer = page.locator('[data-slot="composer"]');
  const ring = () => composer.evaluate((element) => getComputedStyle(element).boxShadow);
  const resting = await ring();
  await page.getByRole("textbox", { name: "Incident note" }).focus();
  await expect.poll(ring).not.toBe(resting);
});

test("undo takes back a format and nothing typed before it", async ({ page }) => {
  await openDemo(page, "composer/overview");
  const note = page.getByRole("textbox", { name: "Incident note" });
  await note.click();
  await page.keyboard.type("make this bold");
  await note.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(10, 14));
  await page.keyboard.press("ControlOrMeta+B");
  await expect(note).toHaveValue("make this **bold**");
  await page.keyboard.press("ControlOrMeta+Z");
  await expect(note).toHaveValue("make this bold");
});

test("a key refused at the limit is announced politely", async ({ page }) => {
  await openDemo(page, "composer/count");
  const full = page.getByRole("textbox", { name: "At the limit" });
  await full.focus();
  await full.press("End");
  await page.keyboard.type("x");
  const composer = page.locator('[data-slot="composer"]').nth(2);
  await expect(composer.locator('[aria-live="polite"]')).toHaveText("Limit of 120 characters");
});
