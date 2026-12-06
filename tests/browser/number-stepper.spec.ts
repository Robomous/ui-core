/**
 * NumberStepper in a real browser: what jsdom cannot do. A pointer held on a button repeats on a
 * timer and has to stop at the bound; the focus ring is computed from CSS on the group and the
 * buttons; the width of the text must not move the layout; and a right-to-left page mirrors the
 * group.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

const input = (page: Page, name: string) => page.getByRole("textbox", { name });

/** The computed colour of the `ring` role, in the form `box-shadow` reports it. */
function ringColour(page: Page): Promise<string> {
  return page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--ring)";
    document.body.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  });
}

const boxShadow = (locator: Locator) => locator.evaluate((el) => getComputedStyle(el).boxShadow);

test("holding a button repeats, and stops at the bound with the button disabled", async ({
  page,
}) => {
  // The repeat runs on the page's timers. The clock is held still while the pointer is down, so the
  // repeat advances only when the test says how much page time has passed: no real waiting, and no
  // guess at how long the page takes to catch up.
  await page.clock.install();
  await openDemo(page, "number-stepper/controlled");
  const field = input(page, "Batch size");
  const increase = page.getByRole("button", { name: "Larger batch" });
  await expect(field).toHaveValue("8");

  const box = (await increase.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1_000)));
  await page.mouse.down();
  // 8 to 64 is 56 ticks at 60ms after a 400ms delay, about 3.8s of page time. Advance it in steps
  // and let the page render between them: how many ticks one step gets through depends on the
  // engine, the bound does not.
  await expect
    .poll(
      async () => {
        await page.clock.runFor(500);
        return field.inputValue();
      },
      { intervals: [50], timeout: 15_000 },
    )
    .toBe("64");
  await expect(increase).toHaveAttribute("aria-disabled", "true");

  // The repeat has stopped: the value does not move while the pointer is still down.
  await page.clock.runFor(2_000);
  await expect(field).toHaveValue("64");
  await page.mouse.up();
  await page.clock.resume();
  await expect(field).toHaveValue("64");
  // Focus went to the input on press, so the keys carry on from there.
  await expect(field).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(field).toHaveValue("63");
  await expect(increase).toHaveAttribute("aria-disabled", "false");
});

test("a single press steps once, and the wheel over the field changes nothing", async ({
  page,
}) => {
  await openDemo(page, "number-stepper/overview");
  const field = input(page, "Images per job");
  await page.getByRole("button", { name: "More images per job" }).click();
  await expect(field).toHaveValue("30");

  await field.focus();
  const box = (await field.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, -200);
  await expect(field).toHaveValue("30");
});

test("the focus ring shows on the input's group and on each button", async ({ page }) => {
  await openDemo(page, "number-stepper/overview");
  const ring = await ringColour(page);
  const group = page.locator('[data-slot="number-stepper"] [data-slot="input-group"]');
  const field = input(page, "Images per job");
  const decrement = page.getByRole("button", { name: "Fewer images per job" });
  const increment = page.getByRole("button", { name: "More images per job" });

  expect(await boxShadow(group)).toBe("none");

  // Keyboard focus into the input: the group draws the ring, opaque, in the ring role.
  await page.keyboard.press("Tab");
  await expect(field).toBeFocused();
  const onInput = await boxShadow(group);
  expect(onInput).toContain(ring);

  // The buttons are not tab stops, so they take focus from script after a key press, which is the
  // case `:focus-visible` treats as keyboard focus.
  for (const button of [decrement, increment]) {
    await button.evaluate((el) => (el as HTMLElement).focus());
    await expect(button).toBeFocused();
    // The ring transitions in, so read it once it has settled.
    await expect
      .poll(() => boxShadow(button), { message: "the button shows a ring in the ring role" })
      .toContain(ring);
  }
});

test("the width of the value does not move the field", async ({ page }) => {
  await openDemo(page, "number-stepper/overview");
  const field = input(page, "Images per job");
  const group = page.locator('[data-slot="number-stepper"] [data-slot="input-group"]');
  const hint = page.locator("#ns-images-hint");
  const measure = async () => ({
    group: await group.boundingBox(),
    hint: await hint.boundingBox(),
    field: await field.boundingBox(),
  });

  const before = await measure();
  for (const text of ["1", "500", "12345678901234567890"]) {
    await field.fill(text);
    const after = await measure();
    expect(after.group, `the group at "${text}"`).toEqual(before.group);
    expect(after.hint, `what follows the group at "${text}"`).toEqual(before.hint);
    expect(after.field, `the field at "${text}"`).toEqual(before.field);
  }
});

test("a right-to-left page mirrors the group, and the arrow keys still step the same way", async ({
  page,
}) => {
  await openDemo(page, "number-stepper/overview");
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const decrement = page.getByRole("button", { name: "Fewer images per job" });
  const increment = page.getByRole("button", { name: "More images per job" });
  const left = async (locator: Locator) => (await locator.boundingBox())!.x;
  expect(await left(decrement)).toBeGreaterThan(await left(increment));

  const field = input(page, "Images per job");
  await field.focus();
  await page.keyboard.press("ArrowUp");
  await expect(field).toHaveValue("30");
  await page.keyboard.press("ArrowDown");
  await expect(field).toHaveValue("25");
});
