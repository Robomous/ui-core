/**
 * InputGroupAddon's click-to-focus in a real browser, on the demo that frames a textarea: a click
 * on the addon text must leave focus in the textarea, not on the body.
 */
import { expect, test } from "@playwright/test";

import { openDemo } from "./fixture";

test("clicking the addon text of a textarea group focuses the textarea", async ({ page }) => {
  await openDemo(page, "input-group/with-textarea");
  await page.getByText("Comment", { exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Comment" })).toBeFocused();
});

test("clicking the counter in the footer addon focuses the textarea, and the button keeps its own focus", async ({
  page,
}) => {
  await openDemo(page, "input-group/with-textarea");
  const comment = page.getByRole("textbox", { name: "Comment" });
  await comment.fill("Looks right");
  await page.getByText("11/200").click();
  await expect(comment).toBeFocused();
  await page.getByRole("button", { name: "Post" }).click();
  await expect(page.getByRole("button", { name: "Post" })).toBeFocused();
});
