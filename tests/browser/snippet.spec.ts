/**
 * `Snippet` with `overflow="truncate-middle"` in a real browser, where layout exists: a long command
 * is cut in the middle so its start and its end both show, a button opens it in place with a height
 * animation, and reduced motion skips the animation. The roles, names and the copy path are held by
 * `tests/components/scroll-regions.test.tsx` and `tests/components/kit.test.tsx`.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo } from "./fixture";

test.describe("Snippet overflow=truncate-middle", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 420, height: 800 });
    await openDemo(page, "snippet/truncate-middle");
  });

  const first = (page: Page) => page.locator("[data-slot=snippet]").first();

  test("cuts the middle and keeps both ends, with no scroll region", async ({ page }) => {
    const snippet = first(page);
    const parts = await snippet.locator("[data-cut]").evaluateAll((spans) =>
      spans.map((span) => ({
        cut: span.scrollWidth > span.clientWidth + 1,
        text: span.textContent,
      })),
    );
    expect(parts[0]?.cut).toBe(true);
    // The end of the command is whole: it is where the flags that matter are.
    expect(parts[1]?.cut).toBe(false);
    expect(parts[1]?.text).toContain("--confirm");
    await expect(snippet.getByRole("region")).toHaveCount(0);
    await expect(snippet.getByRole("button", { name: "Show the full command" })).toBeVisible();
  });

  test("a command that fits has no expand button", async ({ page }) => {
    await expect(
      page
        .locator("[data-slot=snippet]")
        .last()
        .getByRole("button", { name: "Show the full command" }),
    ).toHaveCount(0);
  });

  test("opens in place, shows every word, and closes back to one line", async ({ page }) => {
    const snippet = first(page);
    const text = snippet.locator("pre");
    const closedHeight = (await text.boundingBox())!.height;

    await snippet.getByRole("button", { name: "Show the full command" }).click();
    // The same button, with the same name: aria-expanded carries the state.
    const close = snippet.getByRole("button", { name: "Show the full command" });
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await expect(text).toHaveAttribute("data-wrapped");
    await expect.poll(async () => (await text.boundingBox())!.height).toBeGreaterThan(closedHeight);
    // Nothing is cut or scrolled any more.
    await expect
      .poll(() => text.evaluate((el) => el.scrollHeight <= el.clientHeight + 1))
      .toBe(true);
    expect(
      await text.evaluate(
        (el) => (el.firstElementChild as HTMLElement).scrollWidth <= el.clientWidth,
      ),
    ).toBe(true);

    await close.click();
    await expect(text).not.toHaveAttribute("data-wrapped");
    await expect.poll(async () => (await text.boundingBox())!.height).toBe(closedHeight);
    await expect(snippet.getByRole("button", { name: "Show the full command" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  test("animates the height in under 300ms on the house curve", async ({ page }) => {
    const timing = await first(page).evaluate(async (snippet) => {
      snippet.querySelector<HTMLButtonElement>("button[aria-expanded]")!.click();
      // React commits the click in a microtask; the animation runs 260ms from there.
      await new Promise((resolve) => requestAnimationFrame(resolve));
      // The animation the component starts itself, not a hover or press transition.
      return document
        .getAnimations()
        .filter(
          (animation) => !(animation instanceof CSSTransition || animation instanceof CSSAnimation),
        )
        .map((animation) => {
          const { duration, easing } = animation.effect!.getTiming();
          return { duration, easing };
        });
    });
    expect(timing).toHaveLength(1);
    expect(Number(timing[0]!.duration)).toBeLessThan(300);
    expect(timing[0]!.easing).toBe("cubic-bezier(0.23, 1, 0.32, 1)");
  });

  test("under reduced motion it opens without an animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const snippet = first(page);
    const running = await snippet.evaluate(async (root) => {
      root.querySelector<HTMLButtonElement>("button[aria-expanded]")!.click();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      return document
        .getAnimations()
        .filter(
          (animation) => !(animation instanceof CSSTransition || animation instanceof CSSAnimation),
        ).length;
    });
    expect(running).toBe(0);
    await expect(snippet.locator("pre")).toHaveAttribute("data-wrapped");
  });
});
