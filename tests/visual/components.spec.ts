/**
 * Screenshots of representative components and states, in the light and the
 * dark theme, compared with the baselines in tests/visual/__screenshots__/.
 * Run only through `pnpm test:visual` (see playwright.visual.config.ts).
 *
 * Each shot waits until the demo has rendered, its fonts have loaded and no
 * animation is running. Reduced motion and `animations: "disabled"` stop the
 * rest, and the caret is hidden. A changed baseline is a design change: update
 * it with `pnpm test:visual:update` and review the image diff in the PR.
 */
import { expect, test, type Page } from "@playwright/test";

import { openDemo } from "../browser/fixture";

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

async function show(page: Page, demo: string, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await openDemo(page, demo);
  await settle(page);
}

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // A scroll-driven edge fade (`scroll-fade*`) runs on the scroll, not on time, and never ends:
  // only animations on the document's timeline are waited for.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          !(animation.timeline instanceof DocumentTimeline) || animation.playState !== "running",
      ),
  );
}

const fixture = (page: Page) => page.getByTestId("fixture");
const shot = (demo: string, theme: Theme, suffix = "") =>
  `${demo.replace("/", "--")}${suffix}-${theme}.png`;

/** Demos shown as they load: variants, sizes, and the disabled, invalid and checked states. */
const AT_REST = [
  "button/variants",
  "button/sizes",
  "button/disabled",
  "button-group/text-input",
  "button-group/input-states",
  "badge/variants",
  "badge/counts",
  "badge/in-hosts",
  "split-button/default",
  "input/default",
  "input/invalid",
  "input/disabled",
  "input/read-only",
  "field/errors",
  "checkbox/overview",
  "input-group/filled",
  "input-group/overview",
  "input-group/segments",
  "input-group/states",
  "checkbox/indeterminate",
  "checkbox/disabled",
  "checkbox/invalid",
  "switch/overview",
  "switch/disabled",
  "radio-group/default",
  "radio-group/disabled",
  "radio-group/invalid",
  "slider/overview",
  "slider/settings",
  "slider/steps",
  "slider/units",
  "slider/range",
  "slider/vertical",
  "slider/invalid",
  "slider/disabled",
  "tabs/variants",
  "alert/variants",
  "snippet/variants",
  "snippet/truncate-middle",
  "alert/action",
  "card/footer",
  "card/form",
  "data-table/overview",
  "data-table/static",
  "data-table/frame",
  "data-table/sorting",
  "data-table/selection",
  "data-table/pagination",
  "data-table/empty",
  "code-block/language-tabs",
  "code-block/added-removed",
  "sortable-list/basic",
  "empty/ghost-shapes",
  "sortable-list/disabled",
  "sortable-list/handle",
  "number-stepper/overview",
  "number-stepper/with-unit",
  "number-stepper/disabled",
  "number-stepper/invalid",
  "number-stepper/at-bound",
  "number-stepper/read-only",
  "resize-handle/overview",
  "resize-handle/horizontal",
  "resize-handle/disabled",
  "filter-bar/overview",
  "filter-bar/narrow",
  "filter-bar/number-range",
  "calendar/overview",
  "calendar/range",
  "calendar/limits",
  "calendar/locale",
  "composer/formatting",
  "composer/count",
  "composer/narrow",
  "resize-handle/collapse",
  "progress/types",
  "progress/indeterminate",
];

for (const demo of AT_REST) {
  for (const theme of THEMES) {
    test(`${demo} (${theme})`, async ({ page }) => {
      await show(page, demo, theme);
      await expect(fixture(page)).toHaveScreenshot(shot(demo, theme));
    });
  }
}

/** Surfaces that only exist once opened or expanded. The whole viewport, since they portal out. */
const OPENED: { demo: string; open: (page: Page) => Promise<void> }[] = [
  {
    demo: "accordion/default",
    open: async (page) => {
      const trigger = page.getByRole("button").first();
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
    },
  },
  {
    demo: "select/overview",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Fruit" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
    },
  },
  {
    demo: "dropdown-menu/basic",
    open: async (page) => {
      await page.getByRole("button", { name: "Alex Morgan" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
    },
  },
  {
    // The Columns menu, its checkbox items.
    demo: "data-table/overview",
    open: async (page) => {
      await page.getByRole("button", { name: "Columns" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
    },
  },
  {
    // A sortable header's menu: the current direction checked, Hide column after a separator.
    demo: "data-table/sorting",
    open: async (page) => {
      await page.getByRole("button", { name: "mAP@50" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
    },
  },
  {
    demo: "combobox/single-select",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Fruit" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
    },
  },
  {
    demo: "combobox/virtualized",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Frame" }).click();
      const list = page.getByRole("listbox", { name: "Frame" });
      await expect(list.getByRole("option", { name: "Frame 1", exact: true })).toBeVisible();
    },
  },
  {
    demo: "filter-bar/overview",
    open: async (page) => {
      await page.getByRole("button", { name: "Status: Paid, Overdue" }).click();
      await expect(page.getByRole("listbox", { name: "Status" })).toBeVisible();
    },
  },
  {
    demo: "filter-bar/date-range",
    open: async (page) => {
      // The calendar marks the reader's today, which the bar cannot be told: hold the clock.
      await page.clock.setFixedTime(new Date("2026-12-16T12:00:00"));
      await page.getByRole("button", { name: "Created: Last 7 days" }).click();
      await page.getByRole("radio", { name: "Custom range" }).click();
      await expect(page.getByRole("grid", { name: "December 2026" })).toBeVisible();
    },
  },
  {
    demo: "filter-bar/number-range",
    open: async (page) => {
      await page.getByRole("button", { name: /^Battery:/ }).click();
      await expect(page.getByRole("textbox", { name: "Minimum" })).toBeVisible();
    },
  },
  {
    demo: "destructive-action-modal/overview",
    open: async (page) => {
      await page.getByRole("button", { name: "Delete Project" }).click();
      await expect(page.getByRole("alertdialog", { name: "Delete Project" })).toBeVisible();
    },
  },
  {
    demo: "dialog/default",
    open: async (page) => {
      await page.getByRole("button", { name: "Open dialog" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    },
  },
  {
    // At Half: the first section lit, the second dimmed and inert.
    demo: "drawer/bottom-sheet",
    open: async (page) => {
      await page.getByRole("button", { name: "Show amr-07" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      const half = page.getByRole("radio", { name: "Half" });
      await half.click();
      await expect(half).toHaveAttribute("aria-checked", "true");
    },
  },
];

for (const { demo, open } of OPENED) {
  for (const theme of THEMES) {
    test(`${demo} open (${theme})`, async ({ page }) => {
      await show(page, demo, theme);
      await open(page);
      await settle(page);
      await expect(page).toHaveScreenshot(shot(demo, theme, "-open"));
    });
  }
}

/** Mid-interaction: a ButtonGroup input, an InputGroup input and a read-only field focused, SortableList focused from the keyboard, picked up and mid-drag, and a ResizeHandle focused. */
const MOVING: { demo: string; suffix: string; act: (page: Page) => Promise<void> }[] = [
  {
    demo: "button-group/text-input",
    suffix: "-focused",
    act: async (page) => {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("textbox", { name: "Address" })).toBeFocused();
    },
  },
  {
    demo: "input-group/overview",
    suffix: "-focused",
    act: async (page) => {
      await page.getByRole("textbox", { name: "Subdomain" }).focus();
      await expect(page.getByRole("textbox", { name: "Subdomain" })).toBeFocused();
    },
  },
  {
    demo: "input-group/filled",
    suffix: "-focused",
    act: async (page) => {
      await page.getByRole("textbox", { name: "Search" }).focus();
      await expect(page.getByRole("textbox", { name: "Search" })).toBeFocused();
    },
  },
  {
    demo: "number-stepper/overview",
    suffix: "-focused",
    act: async (page) => {
      await page.getByRole("textbox", { name: "Quantity" }).focus();
      await expect(page.getByRole("textbox", { name: "Quantity" })).toBeFocused();
    },
  },
  {
    demo: "search-input/overview",
    suffix: "-focused",
    act: async (page) => {
      await page.getByRole("searchbox", { name: "Search" }).focus();
      await expect(page.getByRole("searchbox", { name: "Search" })).toBeFocused();
    },
  },
  {
    demo: "composer/overview",
    suffix: "-focused",
    act: async (page) => {
      await page.getByRole("textbox", { name: "Incident note" }).focus();
      await expect(page.getByRole("textbox", { name: "Incident note" })).toBeFocused();
    },
  },
  {
    demo: "composer/invalid",
    suffix: "-focused",
    act: async (page) => {
      await page.getByRole("button", { name: "Post note" }).click();
      await page.getByRole("textbox", { name: "Incident note" }).focus();
      await expect(page.getByRole("textbox", { name: "Incident note" })).toHaveAttribute(
        "aria-invalid",
        "true",
      );
    },
  },
  {
    demo: "input/read-only",
    suffix: "-focused",
    act: async (page) => {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("textbox", { name: "Account ID" })).toBeFocused();
    },
  },
  {
    demo: "sortable-list/basic",
    suffix: "-focused",
    act: async (page) => {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("option").first()).toBeFocused();
    },
  },
  {
    demo: "resize-handle/overview",
    suffix: "-focused",
    act: async (page) => {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("separator", { name: "Resize details" })).toBeFocused();
    },
  },
  {
    demo: "resize-handle/collapse",
    suffix: "-collapsed",
    act: async (page) => {
      await page.getByRole("button", { name: "Collapse details" }).click();
      await expect(page.getByRole("button", { name: "Expand details" })).toBeVisible();
      // The pointer leaves and the button lets go of focus, so neither its tooltip nor a ring is
      // in the shot: this is the collapsed seam at rest.
      await page.mouse.move(0, 0);
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await expect(page.getByRole("tooltip")).toHaveCount(0);
    },
  },
  {
    demo: "sortable-list/basic",
    suffix: "-picked-up",
    act: async (page) => {
      await page.keyboard.press("Tab");
      await page.keyboard.press("Space");
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("option").nth(1)).toHaveAttribute("aria-selected", "true");
    },
  },
  {
    demo: "sortable-list/basic",
    suffix: "-dragging",
    act: async (page) => {
      const box = (await page.getByRole("option").first().boundingBox())!;
      const x = box.x + box.width / 2;
      await page.mouse.move(x, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(x, box.y + box.height * 1.9, { steps: 6 });
      await expect(page.locator("[data-dragging]")).toHaveCount(1);
    },
  },
];

for (const { demo, suffix, act } of MOVING) {
  for (const theme of THEMES) {
    test(`${demo}${suffix} (${theme})`, async ({ page }) => {
      await show(page, demo, theme);
      await act(page);
      await settle(page);
      await expect(page).toHaveScreenshot(shot(demo, theme, suffix));
    });
  }
}

/** Layouts that change with the viewport. */
const RESPONSIVE: { demo: string; width: number; suffix: string }[] = [
  { demo: "sidebar/overview", width: 1280, suffix: "-desktop" },
  { demo: "sidebar/overview", width: 375, suffix: "-phone" },
  { demo: "data-table/overview", width: 375, suffix: "-phone" },
  { demo: "filter-bar/overview", width: 390, suffix: "-phone" },
];

for (const { demo, width, suffix } of RESPONSIVE) {
  for (const theme of THEMES) {
    test(`${demo} at ${width}px (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await show(page, demo, theme);
      await expect(page).toHaveScreenshot(shot(demo, theme, suffix));
    });
  }
}
