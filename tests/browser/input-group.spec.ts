/**
 * InputGroupAddon's click-to-focus in a real browser, on the demo that frames a textarea: a click
 * on the addon text must leave focus in the textarea, not on the body.
 */
import { expect, test } from "@playwright/test";

import { openDemo, settled } from "./fixture";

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

for (const scheme of ["light", "dark"] as const) {
  test.describe(`a read-only value with a copy button, ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("keyboard focus darkens the group's border and draws no ring", async ({ page }) => {
      await openDemo(page, "input/read-only");
      const group = page.locator('[data-slot="input-group"]');
      const read = () =>
        group.evaluate((el) => {
          const style = window.getComputedStyle(el);
          return { border: style.borderTopColor, shadow: style.boxShadow };
        });
      const resting = await read();

      await page.keyboard.press("Tab");
      await expect(page.getByRole("textbox", { name: "Account ID" })).toBeFocused();
      await settled(page);
      const focused = await read();
      expect(focused.border, "the border is the focus indicator").not.toBe(resting.border);
      expect(focused.shadow, "no 3px ring around a value that cannot be edited").not.toMatch(
        /\s3px(\s|$)/,
      );
    });

    test("the copy button copies the value and announces Copied", async ({ page }) => {
      // Reading the clipboard back needs a permission only Chromium has, so the write is recorded
      // instead: the test sees exactly what the button handed to the clipboard, in every engine.
      await page.addInitScript(() => {
        const writes: string[] = [];
        (window as unknown as { __writes: string[] }).__writes = writes;
        Object.defineProperty(navigator.clipboard, "writeText", {
          configurable: true,
          value: async (text: string) => {
            writes.push(text);
          },
        });
      });
      await openDemo(page, "input/read-only");
      const button = page.getByRole("button", { name: "Copy account ID" });
      await button.click();
      await expect(page.getByText("Copied", { exact: true })).toBeAttached();
      await expect(button).toHaveAttribute("data-copied", "true");
      expect(
        await page.evaluate(() => (window as unknown as { __writes: string[] }).__writes),
      ).toEqual(["acct-4821-0937"]);
    });
  });
}
