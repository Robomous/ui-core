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

/** Light-theme role pairs under 4.5:1, measured by axe; #60 fixes the roles. */
const LOW_CONTRAST_ROLE_PAIRS = new Set([
  "#737373 on #f5f5f5", // muted-foreground on muted
  "#737373 on #f3f3f3", // muted-foreground on a checked card option's tint
  "#737373 on #f8f8f8", // muted-foreground on Table's muted/40 header
  "#737373 on #fef2f2", // muted-foreground on the destructive surface
  "#e60000 on #fde6e5", // destructive on bg-destructive/10
  "#e60000 on #fde6e6", // the same tint over a sidebar background
]);

const EXCEPTIONS: Exception[] = [
  {
    rule: "color-contrast",
    matches: (f) =>
      f.theme === "light" && LOW_CONTRAST_ROLE_PAIRS.has(`${f.data.fgColor} on ${f.data.bgColor}`),
    because: issue(60),
  },
  {
    rule: "color-contrast",
    matches: (f) =>
      f.demo.startsWith("code-block/") && f.target.includes("text-muted-foreground\\/70"),
    because: issue(35), // line numbers at muted-foreground/70
  },
  {
    rule: "target-size",
    matches: (f) =>
      f.demo === "code-block/referenced-lines" && f.target.includes("#train-config-L"),
    because: issue(35), // 32×20 line-number links
  },
  {
    rule: "target-size",
    matches: (f) =>
      (f.demo === "accordion/overview" && f.target === "#aug-flip") ||
      (f.demo === "accordion/multiple" && f.target === "#status-0"),
    because: issue(62), // Switch sm and Checkbox in dense lists
  },
  {
    rule: "scrollable-region-focusable",
    matches: (f) => f.demo === "attachment/group" || f.demo.startsWith("scroll-area/"),
    because: issue(61),
  },
  {
    rule: "aria-required-children",
    matches: (f) => f.demo.startsWith("command/"),
    because: issue(38), // CommandSeparator's role="separator" inside cmdk's listbox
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
      'accessibility tree names it ("Horizontal flip Mirrors frames…") and getByRole finds it',
  },
];

async function audit(
  page: Page,
  demo: string,
  theme: Theme,
  state: Finding["state"] = "rest",
): Promise<Finding[]> {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.flatMap((violation) =>
    violation.nodes.map((node) => ({
      demo,
      theme,
      state,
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
 * Overlays render their content only while open: audit them open. A
 * SortableList shows its moving states only mid-move: audit it there too.
 */
const OPEN_STATES: { demo: string; open: (page: Page) => Promise<void> }[] = [
  {
    demo: "dialog/default",
    open: async (page) => {
      await page.getByRole("button", { name: "New dataset" }).click();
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
      await page.getByRole("button", { name: "María López" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
    },
  },
  {
    demo: "context-menu/basic",
    open: async (page) => {
      await page.getByText("frame-000184.jpg").click({ button: "right" });
      await expect(page.getByRole("menu")).toBeVisible();
    },
  },
  {
    demo: "select/overview",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Base model" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
    },
  },
  {
    demo: "combobox/single-select",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Base model" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
    },
  },
  {
    demo: "popover/rename",
    open: async (page) => {
      await page.getByRole("button", { name: "Rename" }).click();
      await expect(page.getByRole("textbox", { name: "Robot name" })).toBeVisible();
    },
  },
  {
    demo: "hover-card/overview",
    open: async (page) => {
      await page.getByRole("button", { name: "Aisha Bello" }).hover();
      await expect(page.locator('[data-slot="hover-card-content"]')).toBeVisible();
    },
  },
  {
    demo: "sortable-list/basic",
    open: async (page) => {
      const item = page.getByRole("option", { name: "Horizontal flip" });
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
    demo: "tooltip/overview",
    open: async (page) => {
      await page.getByRole("button", { name: "Previous frame" }).focus();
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
  for (const { demo, open } of OPEN_STATES) {
    test(demo, async ({ page }) => {
      for (const theme of THEMES) {
        await openInTheme(page, demo, theme);
        await open(page);
        await settled(page);
        expect(
          unexplained(await audit(page, demo, theme, "open")),
          `${demo} open, in ${theme}`,
        ).toEqual([]);
      }
    });
  }
});
