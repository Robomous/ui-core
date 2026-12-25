/**
 * axe-core over every demo, in the light and the dark theme, plus the open
 * state of each overlay, against WCAG 2.2 A and AA. It runs in a real browser
 * because contrast, target size and visibility depend on layout and CSS that
 * jsdom does not compute.
 *
 * A violation fails the test with its rule, impact, element, the failure and
 * axe's help URL. The only exceptions are listed below, one per rule and
 * element. Each names the issue that will remove it, or, for a false positive,
 * the evidence that it is one. There is no global `disableRules`.
 *
 * What this cannot see: whether a name is meaningful, whether focus order makes
 * sense, what a screen reader announces, or anything the demos do not render.
 * See DESIGN.md, *Accessibility*.
 */
import fs from "node:fs";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { openDemo, settled as settledFinite } from "./fixture";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/**
 * Rules axe tags `best-practice` that the audit runs all the same, because each is a name a screen
 * reader needs: `aria-dialog-name` for a `role="dialog"` with none (#98).
 */
const EXTRA_RULES = Object.fromEntries(
  ["aria-dialog-name"].map((rule) => [rule, { enabled: true }]),
);
const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

const DEMOS_DIR = path.resolve(
  import.meta.dirname,
  "..",
  "..",
  "examples",
  "catalog",
  "src",
  "demos",
);
const DEMOS = fs
  .readdirSync(DEMOS_DIR)
  .flatMap((component) =>
    fs
      .readdirSync(path.join(DEMOS_DIR, component))
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => `${component}/${file.replace(/\.tsx$/, "")}`),
  )
  .sort();

interface Finding {
  demo: string;
  theme: Theme;
  /** "open" for the overlay audits, "rest" for each demo as it loads. */
  state: "rest" | "open";
  /** Which open state of the demo: "filtered", "empty", … Unset for the others. */
  variant?: string;
  rule: string;
  impact: string;
  target: string;
  help: string;
  failure: string;
  data: { fgColor?: string; bgColor?: string };
}

interface Exception {
  rule: string;
  /** Which findings it covers: a demo, an element, a theme, a colour pair. */
  matches: (finding: Finding) => boolean;
  /** The issue that removes it, or "false positive: <evidence>". */
  because: string;
}

const EXCEPTIONS: Exception[] = [
  {
    rule: "aria-hidden-focus",
    matches: (f) =>
      f.state === "open" &&
      [
        "dropdown-menu/basic",
        "context-menu/basic",
        "select/overview",
        // «+ Filter», a modal DropdownMenu.
        "filter-bar/controlled",
      ].includes(f.demo) &&
      f.target.startsWith("astro-island"),
    because:
      "false positive: while a modal menu or listbox is open, Radix hides the rest of the page " +
      "and keeps Tab inside the surface, so nothing aria-hidden can take focus " +
      '(held by "… keep Tab inside while open" in menus.spec.ts)',
  },
  {
    rule: "aria-hidden-focus",
    matches: (f) =>
      f.state === "open" && ["data-table/overview", "data-table/sorting"].includes(f.demo),
    because:
      "false positive, the one above for a DataTable's modal menus (the Columns menu, a header's " +
      "menu). Radix's hideOthers leaves an aria-live region exposed, so with the pager's live " +
      "range inside the island it hides the range's siblings (toolbar, thead, tbody, the pager's " +
      "controls) rather than the island; Tab stays inside the open menu all the same " +
      '(held by "a menu keeps Tab inside while open" in data-table.spec.ts)',
  },
  {
    rule: "button-name",
    matches: (f) =>
      (f.demo === "checkbox/card-options" && f.target.startsWith("#aug-")) ||
      (f.demo === "radio-group/cards" && f.target.startsWith("#rg-card-")),
    because:
      "false positive: the checkbox or radio is a button inside the <label for> that names it; Chromium's " +
      'accessibility tree names it ("Option 1 A short sentence about this option.") and getByRole finds it',
  },
];

async function audit(
  page: Page,
  demo: string,
  theme: Theme,
  state: Finding["state"] = "rest",
  variant?: string,
): Promise<Finding[]> {
  const results = await new AxeBuilder({ page })
    .options({ runOnly: { type: "tag", values: TAGS }, rules: EXTRA_RULES })
    .analyze();
  return results.violations.flatMap((violation) =>
    violation.nodes.map((node) => ({
      demo,
      theme,
      state,
      variant,
      rule: violation.id,
      impact: violation.impact ?? "",
      target: node.target.join(" "),
      help: violation.helpUrl,
      failure: (node.failureSummary ?? "").replace(/\s+/g, " ").trim(),
      data: (node.any[0]?.data ?? {}) as Finding["data"],
    })),
  );
}

function unexplained(findings: Finding[]): string[] {
  return findings
    .filter((finding) => !EXCEPTIONS.some((e) => e.rule === finding.rule && e.matches(finding)))
    .map(
      (f) => `[${f.impact}] ${f.rule} (${f.theme}) at ${f.target}\n    ${f.failure}\n    ${f.help}`,
    );
}

async function openInTheme(page: Page, demo: string, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme });
  await openDemo(page, demo);
  await expect(page.locator("html")).toHaveClass(theme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/);
}

test.describe("every demo", () => {
  for (const demo of DEMOS) {
    test(demo, async ({ page }) => {
      for (const theme of THEMES) {
        await openInTheme(page, demo, theme);
        // A demo that fades in or opens on mount (EmptyGhost, FieldError) would be read mid-fade, at a
        // blended colour. Wait for the finite transitions, not for a time.
        await settledFinite(page);
        expect(unexplained(await audit(page, demo, theme)), `${demo} in ${theme}`).toEqual([]);
      }
    });
  }
});

/**
 * `scrollable-region-focusable` at a phone width. The audit above runs at desktop width, where
 * Snippet's text and DataTable's card fit, so it never sees them overflow; at 320px they do, and a
 * keyboard must be able to scroll them (WCAG 2.1.1).
 */
test.describe("scroll regions at 320px", () => {
  for (const demo of DEMOS.filter((d) => /^(snippet|data-table)\//.test(d))) {
    test(demo, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      for (const theme of THEMES) {
        await openInTheme(page, demo, theme);
        const { violations } = await new AxeBuilder({ page })
          .withRules(["scrollable-region-focusable"])
          .analyze();
        expect(
          violations.flatMap((v) => v.nodes.map((n) => n.target.join(" "))),
          `${demo} in ${theme}`,
        ).toEqual([]);
      }
    });
  }
});

/**
 * Overlays render their content only while open: audit them open. A
 * SortableList shows its moving states only mid-move: audit it there too.
 */
interface OpenState {
  demo: string;
  /** Names another state of the same demo, so each test title stays unique. */
  variant?: string;
  open: (page: Page) => Promise<void>;
}

/**
 * Command, in the states a list has only after the user acts: the palette or popover open, a query
 * that leaves some items, and a query that leaves none (the `CommandEmpty` message). Each demo's
 * resting list is already audited by "every demo".
 */
function commandStates(
  demo: string,
  search: string,
  filter: string,
  reveal?: (page: Page) => Promise<void>,
): OpenState[] {
  const input = (page: Page) => page.getByRole("combobox", { name: search });
  const show = async (page: Page) => {
    await reveal?.(page);
    await expect(input(page)).toBeVisible();
  };
  return [
    ...(reveal ? [{ demo, variant: "open", open: show }] : []),
    {
      demo,
      variant: "filtered",
      open: async (page) => {
        await show(page);
        const all = await page.getByRole("option").count();
        await input(page).fill(filter);
        await expect(page.getByRole("option")).not.toHaveCount(all);
        await expect(page.getByRole("option").first()).toBeVisible();
      },
    },
    {
      demo,
      variant: "empty",
      open: async (page) => {
        await show(page);
        await input(page).fill("zzzz");
        await expect(page.getByRole("option")).toHaveCount(0);
        await expect(page.locator('[data-slot="command-empty"]')).toBeVisible();
      },
    },
  ];
}

const OPEN_STATES: OpenState[] = [
  {
    demo: "dialog/default",
    open: async (page) => {
      await page.getByRole("button", { name: "Open dialog" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    },
  },
  {
    demo: "sheet/sides",
    open: async (page) => {
      await page.getByRole("button", { name: "right", exact: true }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    },
  },
  {
    demo: "drawer/bottom",
    open: async (page) => {
      await page.getByRole("button", { name: "Report", exact: true }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    },
  },
  {
    // At Full, so every section is shown and audited.
    demo: "drawer/bottom-sheet",
    open: async (page) => {
      await page.getByRole("button", { name: "Show amr-07" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      const full = page.getByRole("radio", { name: "Full" });
      await full.click();
      await expect(full).toHaveAttribute("aria-checked", "true");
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
    // DataTable's Columns menu: checkbox items, one of them toggled off.
    demo: "data-table/overview",
    variant: "columns",
    open: async (page) => {
      await page.getByRole("button", { name: "Columns" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await page.getByRole("menuitemcheckbox", { name: "Model" }).click();
      await expect(page.getByRole("menuitemcheckbox", { name: "Model" })).toHaveAttribute(
        "aria-checked",
        "false",
      );
    },
  },
  {
    // A sortable header's menu, with the current direction checked.
    demo: "data-table/sorting",
    variant: "header",
    open: async (page) => {
      await page.getByRole("button", { name: "mAP@50" }).click();
      await expect(page.getByRole("menuitemradio", { name: "Highest first" })).toHaveAttribute(
        "aria-checked",
        "true",
      );
    },
  },
  {
    demo: "context-menu/basic",
    open: async (page) => {
      await page.getByText("report.pdf").click({ button: "right" });
      await expect(page.getByRole("menu")).toBeVisible();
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
    demo: "combobox/single-select",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Fruit" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
    },
  },
  {
    // The virtual list's options sit in positioned rows inside the listbox, and only some of them
    // are in the DOM; the highlight is moved so an option carries `aria-activedescendant` too.
    demo: "combobox/virtualized",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Frame" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await page.keyboard.press("ArrowUp");
      await expect(page.getByRole("option", { name: "Frame 10000", exact: true })).toBeVisible();
    },
  },
  {
    demo: "popover/rename",
    open: async (page) => {
      await page.getByRole("button", { name: "Rename" }).click();
      await expect(page.getByRole("textbox", { name: "Name", exact: true })).toBeVisible();
    },
  },
  // The other popover demos: each content is a role="dialog" that needs a name (#98).
  ...["popover/overview", "popover/labels", "popover/align", "popover/anchor"].map((demo) => ({
    demo,
    open: async (page: Page) => {
      await page.locator('[data-slot="popover-trigger"]').first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
    },
  })),
  {
    demo: "hover-card/overview",
    open: async (page) => {
      await page.getByRole("button", { name: "Alex Morgan" }).hover();
      await expect(page.locator('[data-slot="hover-card-content"]')).toBeVisible();
    },
  },
  // FilterBar's editors, one of each type, and its «+ Filter» menu.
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
      await page.getByRole("button", { name: "Created: Last 7 days" }).click();
      await page.getByRole("radio", { name: "Custom range" }).click();
      await expect(page.getByLabel("From")).toBeVisible();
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
    demo: "filter-bar/controlled",
    open: async (page) => {
      await page.getByRole("button", { name: "Filter", exact: true }).click();
      await expect(page.getByRole("menu")).toBeVisible();
    },
  },
  {
    demo: "filter-params/overview",
    open: async (page) => {
      await page.getByRole("button", { name: "Add filter" }).click();
      await expect(page.getByRole("listbox", { name: "Status options" })).toBeVisible();
    },
  },
  {
    demo: "filter-params/readonly",
    open: async (page) => {
      await page.getByRole("button", { name: "Why Workspace is fixed" }).focus();
      await expect(page.locator('[data-slot="hover-card-content"]')).toBeVisible();
    },
  },
  {
    demo: "sortable-list/basic",
    open: async (page) => {
      const item = page.getByRole("option", { name: "Item 2" });
      await item.focus();
      await page.keyboard.press("Space");
      await expect(item).toHaveAttribute("aria-selected", "true");
    },
  },
  {
    demo: "sortable-list/custom-content",
    open: async (page) => {
      const box = (await page.getByRole("option").first().boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height, { steps: 4 });
      await expect(page.locator("[data-dragging]")).toHaveCount(1);
    },
  },
  {
    demo: "toast/with-action",
    open: async (page) => {
      await page.getByRole("button", { name: "Save changes", exact: true }).click();
      const toast = page.locator("[data-sonner-toast]");
      await expect(toast.getByText("Changes saved")).toBeVisible();
      await expect(toast.getByRole("button", { name: "View", exact: true })).toBeVisible();
    },
  },
  // The palette is opened the way a user does: the button, not the Cmd/Ctrl+K shortcut.
  ...commandStates("command/dialog", "Search a command", "new", async (page) => {
    await page.getByRole("button", { name: "Search or run a command" }).click();
    await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();
  }),
  ...commandStates("command/inline", "Search a command", "new"),
  ...commandStates("command/keywords", "Search items", "fruit"),
  ...commandStates("command/overview", "Search records or run an action", "robot", async (page) => {
    await page.getByRole("button", { name: /Search or jump to/ }).click();
    await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();
  }),
  ...commandStates("command/popover", "Search fruit", "blue", async (page) => {
    await page.getByRole("combobox", { name: "Fruit" }).click();
    await expect(page.getByRole("combobox", { name: "Search fruit" })).toBeVisible();
  }),
  {
    demo: "tooltip/overview",
    open: async (page) => {
      await page.getByRole("button", { name: "Bold" }).focus();
      await expect(page.getByRole("tooltip")).toBeVisible();
    },
  },
];

/**
 * Waits until no animation is running, so contrast is read at the end state, not mid-fade. A
 * scroll-driven edge fade (`scroll-fade*`) runs on the scroll, not on time, and never ends: only
 * animations on the document's timeline count.
 */
async function settled(page: Page) {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          !(animation.timeline instanceof DocumentTimeline) || animation.playState !== "running",
      ),
  );
}

test.describe("overlays, open", () => {
  for (const { demo, variant, open } of OPEN_STATES) {
    test(variant ? `${demo} (${variant})` : demo, async ({ page }) => {
      for (const theme of THEMES) {
        await openInTheme(page, demo, theme);
        await open(page);
        await settled(page);
        expect(
          unexplained(await audit(page, demo, theme, "open", variant)),
          `${demo} open${variant ? ` (${variant})` : ""}, in ${theme}`,
        ).toEqual([]);
      }
    });
  }
});
