/**
 * DestructiveActionModal in a real browser. jsdom does not blur a control that
 * becomes `disabled`, and does not run Radix's focus trap against a real
 * layout, so "focus is never lost while loading" and "focus returns to the
 * input after a failure" are only provable here.
 */
import { expect, test, type Page } from "@playwright/test";

import { focusIsWithin, openDemo, settled } from "./fixture";

const MODAL = '[role="alertdialog"]';

/** The element that has focus, as a short description a failure message can show. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el ? `${el.tagName.toLowerCase()}:${(el.textContent ?? "").slice(0, 30)}` : "";
  });

test("with an error: focus stays inside while loading and returns to the input on failure", async ({
  page,
}) => {
  // The demo's request is a 1.2s timer. The page's clock is held still once the modal is open, so
  // the request lasts exactly as long as the test lets it: every step below happens while it is in
  // flight, however slow the machine, and it settles only when the test advances time.
  await page.clock.install();
  await openDemo(page, "destructive-action-modal/with-error");
  await page.getByRole("button", { name: "Delete Project" }).click();
  const modal = page.getByRole("alertdialog", { name: "Delete Project" });
  await expect(modal).toBeVisible();

  const input = modal.getByRole("textbox");
  await expect(input).toBeFocused();
  await input.fill("my-project");
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1_000)));

  // Confirm with the pointer, so focus sits on the button when loading starts.
  const confirm = modal.getByRole("button", { name: "Delete Project" });
  await confirm.click();
  await expect(confirm).toHaveAttribute("aria-busy", "true");

  // Sample focus through the whole request, ten samples 100ms of page time apart: it never falls
  // to <body>.
  for (let i = 0; i < 10; i++) {
    expect(
      await focusIsWithin(page, MODAL),
      `focus while loading, sample ${i}: ${await focused(page)}`,
    ).toBe(true);
    await page.clock.runFor(100);
  }
  // The action is blocked, not removed: the button is still focusable.
  await expect(confirm).toBeFocused();

  // Escape and an outside click wait for the request.
  await page.keyboard.press("Escape");
  await page.locator('[data-slot="dialog-overlay"]').click({ position: { x: 5, y: 5 } });
  await expect(modal).toBeVisible();

  // The failure arrives, once the request's remaining 200ms have passed: announced, described, and focus goes back to the input.
  await page.clock.runFor(300);
  const alert = modal.getByRole("alert");
  await expect(alert).toHaveText(/Couldn't delete my-project/);
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/Couldn't delete my-project/);
  await expect(input).toHaveValue("my-project");

  // Idle again, Escape closes and focus goes back to the trigger. Radix hands focus back on a
  // timer, so the page's clock runs again.
  await page.clock.resume();
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(page.getByRole("button", { name: "Delete Project" })).toBeFocused();
});

test("loading: Enter in the input keeps focus there, and the modal closes when it settles", async ({
  page,
}) => {
  await openDemo(page, "destructive-action-modal/loading");
  await page.getByRole("button", { name: "Revoke API Key" }).click();
  const modal = page.getByRole("alertdialog", { name: "Revoke API Key" });
  const input = modal.getByRole("textbox");
  await input.fill("production");
  await page.keyboard.press("Enter");

  await expect(modal.getByRole("button", { name: /Revoke API Key$/ })).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(input).toBeFocused();
  // Typing is held while the request runs.
  await page.keyboard.type("x");
  await expect(input).toHaveValue("production");

  await expect(modal).toBeHidden();
});

test("reopening always starts with an empty gate and a locked submit", async ({ page }) => {
  await openDemo(page, "destructive-action-modal/loading");
  const open = page.getByRole("button", { name: "Revoke API Key" });

  // Closed by the caller after a confirm (the controlled flow)...
  await open.click();
  const modal = page.getByRole("alertdialog", { name: "Revoke API Key" });
  await modal.getByRole("textbox").fill("production");
  await modal.getByRole("button", { name: "Revoke API Key" }).click();
  await expect(modal).toBeHidden();

  await open.click();
  await expect(modal.getByRole("textbox")).toHaveValue("");
  await expect(modal.getByRole("button", { name: "Revoke API Key" })).toBeDisabled();

  // ...and by the reader.
  await modal.getByRole("textbox").fill("production");
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await open.click();
  await expect(modal.getByRole("textbox")).toHaveValue("");
});

test("Tab stays inside the modal, including while loading", async ({ page }) => {
  await openDemo(page, "destructive-action-modal/loading");
  await page.getByRole("button", { name: "Revoke API Key" }).click();
  const modal = page.getByRole("alertdialog", { name: "Revoke API Key" });
  await modal.getByRole("textbox").fill("production");
  await page.keyboard.press("Enter");
  await expect(modal.getByRole("button", { name: /Revoke API Key$/ })).toHaveAttribute(
    "aria-busy",
    "true",
  );
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    expect(await focusIsWithin(page, MODAL), `after ${i + 1} Tab presses`).toBe(true);
  }
});

for (const { width, expected } of [
  // Under 640px it once took the viewport less 2rem; now Tailwind's `md` container caps it there too.
  { width: 375, expected: 375 - 32 },
  { width: 600, expected: 448 },
  { width: 1280, expected: 448 },
]) {
  test(`is never wider than 28rem, and fits a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openDemo(page, "destructive-action-modal/overview");
    await page.getByRole("button", { name: "Delete Project" }).click();
    const modal = page.getByRole("alertdialog", { name: "Delete Project" });
    await expect(modal).toBeVisible();
    await expect(page.getByRole("region", { name: "warehouse-north" })).toBeVisible();
    await settled(page);
    const box = (await modal.boundingBox())!;
    expect(Math.round(box.width)).toBe(expected);
  });
}
