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

import { openDemo } from "./fixture";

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

const issue = (n: number) => `https://github.com/Robomous/ui-core/issues/${n}`;

const EXCEPTIONS: Exception[] = [
  {
    rule: "aria-required-children",
    // Only a listbox that holds a CommandSeparator: cmdk draws it as role="separator", which ARIA
    // forbids inside a listbox. cmdk removes the separators while a query is typed, so a filtered or
    // empty list never matches this; a violation there needs its own exception.
    matches: (f) =>
      ["command/dialog", "command/inline"].includes(f.demo) &&
      f.failure.includes("[role=separator]"),
    because: issue(84),
  },
  {
    rule: "aria-required-children",
    // The empty state: a query that matches nothing leaves cmdk's listbox with no option or group,
    // only the CommandEmpty message, and a listbox must own at least one.
    matches: (f) =>
      f.demo.startsWith("command/") &&
      f.variant === "empty" &&
      f.failure.includes("Required ARIA children role not present: group, option"),
    because: issue(146), // CommandEmpty leaves an empty listbox
  },
  {
    rule: "aria-hidden-focus",
    matches: (f) =>
      f.state === "open" &&
      ["dropdown-menu/basic", "select/overview"].includes(f.demo) &&
      f.target.startsWith("astro-island"),
    because:
      "false positive: while a modal menu or listbox is open, Radix hides the rest of the page " +
      "and keeps Tab inside the surface, so nothing aria-hidden can take focus " +
      '(held by "… keep Tab inside while open" in menus.spec.ts)',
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
        expect(unexplained(await audit(page, demo, theme)), `${demo} in ${theme}`).toEqual([]);
      }
    });
  }
});

/**
 * `scrollable-region-focusable` at a phone width. The audit above runs at desktop width, where
 * Snippet's text and Table's card fit, so it never sees them overflow; at 320px they do, and a
 * keyboard must be able to scroll them (WCAG 2.1.1).
 */
test.describe("scroll regions at 320px", () => {
  for (const demo of DEMOS.filter((d) => /^(snippet|table)\//.test(d))) {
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
    demo: "dropdown-menu/basic",
    open: async (page) => {
      await page.getByRole("button", { name: "Alex Morgan" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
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
      await expect(page.locator("[data-drag-preview]")).toHaveCount(1);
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
  ...commandStates("command/overview", "Search items", "fruit"),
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

/** Waits until no animation is running, so contrast is read at the end state, not mid-fade. */
async function settled(page: Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== "running"),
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
