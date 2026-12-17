/**
 * Calendar where jsdom cannot see it: real focus moving between days and months, a grid that keeps
 * its height whatever the month, the chosen day painted in the `selection` role in both themes,
 * the arrows mirrored in a right-to-left page, no sideways scroll on a phone, and a Popover around
 * it that takes focus in and gives it back. Every wait is for a state, never for a time.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

const day = (page: Page, name: string) =>
  page.getByRole("button", { name: new RegExp(`^${name}`) });
const focusedDay = (page: Page) =>
  page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? null);

test("the arrow keys and Page Down move real focus between days and months", async ({ page }) => {
  await openDemo(page, "calendar/overview");
  await day(page, "Wednesday, December 16, 2026").focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => focusedDay(page)).toBe("Thursday, December 17, 2026");
  await page.keyboard.press("PageDown");
  await expect(page.locator('[data-slot="calendar-caption"]')).toHaveText("January 2027");
  await expect.poll(() => focusedDay(page)).toBe("Sunday, January 17, 2027");
  // Still one tab stop in the whole grid.
  await expect(page.locator('[data-slot="calendar-day"][tabindex="0"]')).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(day(page, "Sunday, January 17, 2027")).toHaveAttribute("aria-label", /.+/);
  await expect(page.locator('[data-slot="calendar-cell"][aria-selected="true"]')).toHaveCount(1);
});

test("the grid is as tall in a four-row month as in a six-row one", async ({ page }) => {
  await openDemo(page, "calendar/overview");
  const calendar = page.locator('[data-slot="calendar"]');
  const next = page.getByRole("button", { name: "Next month" });
  const previous = page.getByRole("button", { name: "Previous month" });
  const height = async () => (await calendar.boundingBox())!.height;
  const december = await height(); // five rows
  await next.click();
  await expect(page.locator('[data-slot="calendar-caption"]')).toHaveText("January 2027");
  expect(await height(), "January 2027 has six rows").toBe(december);
  for (let step = 0; step < 11; step++) await previous.click();
  await expect(page.locator('[data-slot="calendar-caption"]')).toHaveText("February 2026");
  expect(await height(), "February 2026 has four").toBe(december);
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    test("a chosen day is the selection role, with its own foreground", async ({ page }) => {
      await openDemo(page, "calendar/overview");
      const colours = await page.evaluate(() => {
        const probe = document.createElement("div");
        // Under reduced motion the base layer gives every element a 1ms transition, and a read
        // straight after a change would still see the colour it left.
        probe.style.transition = "none";
        document.body.append(probe);
        const resolve = (role: string) => {
          probe.style.color = `var(--${role})`;
          return getComputedStyle(probe).color;
        };
        const button = document.querySelector<HTMLElement>(
          '[data-slot="calendar-cell"][aria-selected="true"] [data-slot="calendar-day"]',
        )!;
        const style = getComputedStyle(button);
        const result = {
          background: style.backgroundColor,
          colour: style.color,
          selection: resolve("selection"),
          foreground: resolve("selection-foreground"),
        };
        probe.remove();
        return result;
      });
      expect(colours.background).toBe(colours.selection);
      expect(colours.colour).toBe(colours.foreground);
    });

    test("a range is a band of the selection tint between two filled ends", async ({ page }) => {
      await openDemo(page, "calendar/range");
      const paint = (name: string) =>
        day(page, name).evaluate((button) => ({
          button: getComputedStyle(button).backgroundColor,
          // The band is drawn under the day, on the cell's ::before.
          cell: getComputedStyle(button.parentElement!, "::before").backgroundColor,
        }));
      const start = await paint("Wednesday, December 9, 2026");
      const middle = await paint("Saturday, December 12, 2026");
      const end = await paint("Wednesday, December 16, 2026");
      const transparent = "rgba(0, 0, 0, 0)";
      expect(start.button).not.toBe(transparent);
      expect(end.button).toBe(start.button);
      expect(middle.button).toBe(transparent);
      expect(middle.cell).not.toBe(transparent);
      // One band under the whole range, the ends included.
      expect(start.cell).toBe(middle.cell);
      expect(end.cell).toBe(middle.cell);
    });
  });
}

test("a preview's band reaches under the end it grows from", async ({ page }) => {
  await openDemo(page, "calendar/range");
  // A third click starts the range again: 21 December is its only end.
  await day(page, "Monday, December 21, 2026").click();
  await day(page, "Thursday, December 24, 2026").hover();
  await expect(page.locator('[data-slot="calendar-cell"][data-range-preview]')).toHaveCount(4);
  const band = (name: string) =>
    day(page, name).evaluate(
      (button) => getComputedStyle(button.parentElement!, "::before").backgroundColor,
    );
  const anchor = await band("Monday, December 21, 2026");
  expect(anchor).not.toBe("rgba(0, 0, 0, 0)");
  expect(await band("Wednesday, December 23, 2026")).toBe(anchor);
});

test("in a right-to-left page the left arrow goes to the next day", async ({ page }) => {
  await openDemo(page, "calendar/overview");
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  await day(page, "Wednesday, December 16, 2026").focus();
  await page.keyboard.press("ArrowLeft");
  await expect.poll(() => focusedDay(page)).toBe("Thursday, December 17, 2026");
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => focusedDay(page)).toBe("Wednesday, December 16, 2026");
});

test("a day that cannot be chosen stays reachable by arrow and does nothing", async ({ page }) => {
  await openDemo(page, "calendar/limits");
  // 19 December 2026 is a Saturday, ruled out by the demo.
  await day(page, "Friday, December 18, 2026").focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => focusedDay(page)).toBe("Saturday, December 19, 2026");
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-slot="calendar-cell"][aria-selected="true"]')).toHaveCount(0);
});

test("at 320px the calendar does not scroll the page sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openDemo(page, "calendar/overview");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("in a Popover: it takes focus in, a choice closes it, and focus returns to the button", async ({
  page,
}) => {
  await openDemo(page, "calendar/date-picker");
  const trigger = page.getByRole("button", { name: "Pick a date" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("grid")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => !!document.activeElement?.closest('[data-slot="popover-content"]')),
    )
    .toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.click();
  await day(page, "Friday, December 18, 2026").click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "December 18, 2026" })).toBeFocused();
});
