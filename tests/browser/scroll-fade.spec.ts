/**
 * The edge fades of shadcn's `scroll-fade*` animate in the production build (CONTRIBUTING,
 * *Updating the shadcn layer*: styles.css restates the animation as longhands). A minifier folds
 * `animation-timeline` into the `animation` shorthand, which Chromium rejects as a whole, and
 * before the restatement no fade ran on the built site. These read the fade each edge draws, in px,
 * on the preview of the built docs site: at the start of the scroll only the end edge fades, at the
 * end only the start.
 */
import { expect, test, type Locator } from "@playwright/test";

import { openDemo } from "./fixture";

type Edges = { start: number; end: number };

/** The fade on each edge of a scroller, in px, along `axis`. */
async function fades(scroller: Locator, axis: "x" | "y"): Promise<Edges> {
  return scroller.evaluate((element: HTMLElement, axis) => {
    const css = getComputedStyle(element);
    const [startVar, endVar] =
      axis === "x"
        ? ["--scroll-fade-s", "--scroll-fade-e"]
        : ["--scroll-fade-t", "--scroll-fade-b"];
    // The fade is a length-percentage of the scroller's box: resolve it in a box that size.
    const size = axis === "x" ? element.clientWidth : element.clientHeight;
    const box = document.createElement("div");
    box.style.cssText = `position:fixed;visibility:hidden;width:${size}px;height:0`;
    const probe = document.createElement("div");
    box.append(probe);
    document.body.append(box);
    const px = (name: string) => {
      probe.style.width = css.getPropertyValue(name) || "0px";
      return probe.getBoundingClientRect().width;
    };
    const edges = { start: px(startVar), end: px(endVar) };
    box.remove();
    return edges;
  }, axis);
}

async function scrollToEnd(scroller: Locator, axis: "x" | "y") {
  await scroller.evaluate((element: HTMLElement, axis) => {
    if (axis === "x") element.scrollLeft = element.scrollWidth;
    else element.scrollTop = element.scrollHeight;
  }, axis);
}

async function expectFadesFollowTheScroll(scroller: Locator, axis: "x" | "y") {
  const overflows = await scroller.evaluate(
    (element: HTMLElement, axis) =>
      axis === "x"
        ? element.scrollWidth > element.clientWidth
        : element.scrollHeight > element.clientHeight,
    axis,
  );
  expect(overflows, "the demo has to overflow").toBe(true);
  // The animation runs, on a scroll timeline, instead of being dropped.
  expect(await scroller.evaluate((element) => getComputedStyle(element).animationName)).toMatch(
    /scroll-fade-reveal/,
  );

  await expect.poll(async () => (await fades(scroller, axis)).end).toBeGreaterThan(0);
  expect((await fades(scroller, axis)).start).toBe(0);

  await scrollToEnd(scroller, axis);
  await expect.poll(async () => (await fades(scroller, axis)).start).toBeGreaterThan(0);
  await expect.poll(async () => (await fades(scroller, axis)).end).toBe(0);
}

test("an overflowing Snippet fades its end at the start and its start at the end", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openDemo(page, "snippet/overview");
  await expectFadesFollowTheScroll(page.locator("[data-slot=snippet] pre").first(), "x");
});

test("a DataTable that scrolls sideways fades its end while there is more, never its pinned start", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openDemo(page, "data-table/overview");
  const scroller = page.locator("[data-slot=table-container]").first();
  expect(await scroller.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
    true,
  );
  expect(await scroller.evaluate((element) => getComputedStyle(element).animationName)).toMatch(
    /scroll-fade-reveal-e/,
  );
  await expect.poll(async () => (await fades(scroller, "x")).end).toBeGreaterThan(0);
  expect((await fades(scroller, "x")).start).toBe(0);
  await scrollToEnd(scroller, "x");
  await expect.poll(async () => (await fades(scroller, "x")).end).toBe(0);
  // The start holds the pinned columns: it never fades, scrolled or not.
  expect((await fades(scroller, "x")).start).toBe(0);
});

test("a ScrollArea fades its bottom at the top and its top at the bottom", async ({ page }) => {
  await openDemo(page, "scroll-area/vertical-list");
  await expectFadesFollowTheScroll(page.locator("[data-slot=scroll-area-viewport]").first(), "y");
});

test("a CodeBlock whose line overflows fades the edge with more to scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openDemo(page, "code-block/overview");
  await expectFadesFollowTheScroll(page.locator("[data-slot=code-block] pre").first(), "x");
});
