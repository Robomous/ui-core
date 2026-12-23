/**
 * @vitest-environment node
 *
 * The `count` Badge against every host it lives in (WCAG 1.4.3, 4.5:1 for text).
 *
 * The badge paints no colour of its own: its ink is the host's and its surface is a wash of that
 * ink, `bg-current/14` (`/18` in a `default` or `destructive` Button). So the pair to hold is the
 * host's ink on a share of itself over the host's surface, and it has to hold in every state a host
 * paints: each Button variant at rest, hovered and open, a highlighted menu item, a sidebar row, a
 * tab, a table row, in both themes. The shares are read from `badge.tsx` and the hover mixes from `button.tsx`, so a
 * lighter wash or a heavier hover fails here. `tests/browser/badge-pocket.spec.ts` measures the
 * same pairs where they are drawn. A count Badge in the soft destructive Button reads under 4.5:1
 * by the maintainer's decision (#298); those cases are named in `contrast-exceptions.ts` and held
 * at their floor, and every other case keeps 4.5:1.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { contrast, over, resolve, type Rgb } from "./contrast";
import { exceptionNote, minimumFor, type ContrastExceptionId } from "./contrast-exceptions";

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");
const STYLESHEET = read("../../src/theme/styles.css");
const BADGE = read("../../src/components/badge.tsx");
const BUTTON = read("../../src/components/button.tsx");

/** The `{ … }` body of the block whose header appears first, matched by brace depth. */
function blockBody(css: string, header: string): string {
  const braceAt = css.indexOf("{", css.indexOf(header));
  let depth = 1;
  let i = braceAt + 1;
  while (depth > 0 && i < css.length) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") depth--;
    i++;
  }
  return css.slice(braceAt + 1, i - 1);
}

/** The share (0..1) a class gives `currentColor`: `shareOf("bg-current")` is 0.14. */
function shareOf(prefix: string): number {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = BADGE.match(new RegExp(`(?<![\\w:\\]-])${escaped}/(\\d+)`));
  expect(match, `no ${prefix}/<n> in badge.tsx`).not.toBeNull();
  return Number(match?.[1]) / 100;
}

/** A mix share written in `button.tsx`, e.g. `_12%` in the destructive hover. */
function mixOf(pattern: RegExp): number {
  const match = BUTTON.match(pattern);
  expect(match, `button.tsx has no ${pattern}`).not.toBeNull();
  return Number(match?.[1]) / 100;
}

const WASH = shareOf("bg-current");
const SOLID_WASH = shareOf("group-data-[variant=default]/button:bg-current");

describe("the count Badge's wash", () => {
  it("is a share of the host's ink, a little more in a default or destructive Button", () => {
    expect(WASH).toBeGreaterThan(0.1);
    expect(SOLID_WASH).toBeGreaterThanOrEqual(WASH);
    expect(shareOf("group-data-[variant=destructive]/button:bg-current")).toBe(SOLID_WASH);
  });

  it("is the same fainter wash in a destructive menu item of either menu", () => {
    expect(shareOf("group-data-[variant=destructive]/context-menu-item:bg-current")).toBe(
      shareOf("group-data-[variant=destructive]/dropdown-menu-item:bg-current"),
    );
  });

  it("takes the full ink in a tab, whose inactive label is dimmed", () => {
    expect(BADGE).toContain("in-data-[slot=tabs-trigger]:text-foreground");
  });
});

for (const [theme, header] of [
  ["light", ":root {"],
  ["dark", ".dark {"],
] as const) {
  describe(`the count Badge's text on its wash, ${theme}`, () => {
    const roles = new Map<string, string>();
    for (const match of blockBody(STYLESHEET, header).matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      roles.set(match[1].slice(2), match[2].replace(/\s+/g, " ").trim());
    }
    /** A role as an opaque colour; a role with an alpha (dark `input`) loses it here. */
    const c = (name: string): Rgb =>
      resolve((roles.get(name) ?? "").replace(/\s*\/\s*[\d.]+%/, ""));
    /** The alpha a role carries: 1 unless it is written `… / 12%`. */
    const alpha = (name: string): number => {
      const match = (roles.get(name) ?? "").match(/\/\s*([\d.]+)%/);
      return match ? Number(match[1]) / 100 : 1;
    };
    /** A role at a class's opacity over a surface: `bg-input/50` is `tint("input", 0.5, surface)`. */
    const tint = (name: string, share: number, surface: Rgb) =>
      over(c(name), share * alpha(name), surface);

    const page = c("background");
    const dark = theme === "dark";
    const destructiveTint = dark ? 0.2 : 0.1;

    const primaryHover = mixOf(/hover:bg-\[color-mix\(in_oklab,var\(--primary\)_(\d+)%,/);
    const secondaryHover = mixOf(
      /hover:bg-\[color-mix\(in_oklch,var\(--secondary\),var\(--foreground\)_(\d+)%\)\]/,
    );
    /** The destructive Button's tint at rest and on hover (#298), read from `button.tsx`. */
    const destructiveButton = (prefix: string): number => {
      const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return mixOf(new RegExp(`(?<![\\w:\\]-])${escaped}/(\\d+)`));
    };
    const destructiveButtonRest = destructiveButton(
      dark ? "dark:bg-destructive" : "bg-destructive",
    );
    const destructiveButtonHover = destructiveButton(
      dark ? "dark:hover:bg-destructive" : "hover:bg-destructive",
    );

    interface Host {
      name: string;
      ink: Rgb;
      /** Every surface the host paints under its content, one per state. */
      surfaces: Rgb[];
      solid?: boolean;
      /** A wash other than the usual one, where the host's own tint would sink it. */
      share?: number;
      /** The maintainer's exception for a state, by its index in `surfaces`; 4.5:1 otherwise. */
      exceptions?: (ContrastExceptionId | undefined)[];
    }
    const hosts: Host[] = [
      {
        name: "Button default, rest and hover",
        ink: c("primary-foreground"),
        surfaces: [c("primary"), over(c("primary"), primaryHover, page)],
        solid: true,
      },
      {
        // Soft since #298: the role's ink on a tint of itself over the page, with the wash
        // `badge.tsx` gives a Badge in a destructive Button.
        name: "Button destructive, rest and hover",
        ink: c("destructive"),
        surfaces: [
          over(c("destructive"), destructiveButtonRest, page),
          over(c("destructive"), destructiveButtonHover, page),
        ],
        share: shareOf("group-data-[variant=destructive]/button:bg-current"),
        exceptions: dark
          ? [undefined, "count-badge-destructive-button-hover-dark"]
          : [
              "count-badge-destructive-button-rest-light",
              "count-badge-destructive-button-hover-light",
            ],
      },
      {
        name: "Button secondary, rest and hover",
        ink: c("secondary-foreground"),
        surfaces: [c("secondary"), over(c("foreground"), secondaryHover, c("secondary"))],
      },
      {
        name: "Button outline, rest, hover and open",
        ink: c("foreground"),
        surfaces: [
          dark ? tint("input", 0.3, page) : page,
          tint("input", 0.5, page),
          c("muted"),
          // On a card, as in a dialog footer or a card action.
          tint("input", 0.5, c("card")),
        ],
      },
      {
        name: "Button ghost, hover and open",
        ink: c("foreground"),
        surfaces: [page, dark ? tint("muted", 0.5, page) : c("muted")],
      },
      {
        name: "Button link, rest and hover",
        ink: c("primary"),
        surfaces: [page, c("card"), c("muted")],
      },
      {
        // The link's hover is `text-primary/80`: the ink is the role over the page.
        name: "Button link, hovered with a badge",
        ink: over(c("primary"), 0.8, page),
        surfaces: [page, c("card")],
      },
      {
        name: "menu item, highlighted",
        ink: c("accent-foreground"),
        surfaces: [c("popover"), c("accent")],
      },
      {
        name: "destructive menu item, highlighted",
        ink: c("destructive"),
        surfaces: [c("popover"), over(c("destructive"), destructiveTint, c("popover"))],
        share: shareOf("group-data-[variant=destructive]/dropdown-menu-item:bg-current"),
      },
      {
        name: "sidebar row, rest",
        ink: c("sidebar-foreground"),
        surfaces: [c("sidebar")],
      },
      {
        name: "sidebar row, hover and active",
        ink: c("sidebar-accent-foreground"),
        surfaces: [c("sidebar"), c("sidebar-accent")],
      },
      {
        // Inactive: full ink on the list's `muted` track, or on the page in a `line` list.
        name: "tab, inactive",
        ink: c("foreground"),
        surfaces: [c("muted"), page],
      },
      {
        name: "tab, active",
        ink: c("foreground"),
        surfaces: [page, dark ? tint("input", 0.3, c("muted")) : page],
      },
      {
        name: "table cell, rest, hover and selected",
        ink: c("foreground"),
        surfaces: [page, c("card"), tint("muted", 0.5, page), c("muted")],
      },
    ];

    for (const host of hosts) {
      const share = host.share ?? (host.solid ? SOLID_WASH : WASH);
      host.surfaces.forEach((surface, state) => {
        const exception = host.exceptions?.[state];
        const minimum = minimumFor(exception);
        it(`${host.name}, state ${state + 1}, at least ${minimum}:1${exceptionNote(exception)}`, () => {
          expect(contrast(host.ink, over(host.ink, share, surface))).toBeGreaterThanOrEqual(
            minimum,
          );
        });
      });
    }

    // The menu repaints every descendant with `accent-foreground`, a status badge included.
    it.each(["success", "warning", "info"])(
      "a %s Badge in a highlighted menu item keeps accent-foreground legible",
      (status) => {
        expect(contrast(c("accent-foreground"), c(`${status}-surface`))).toBeGreaterThanOrEqual(
          minimumFor(),
        );
      },
    );
  });
}
