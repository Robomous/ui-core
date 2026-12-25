/**
 * @vitest-environment node
 *
 * The token contract. `styles.css` is the one home of the tokens, so this
 * suite parses it structurally and asserts that both themes declare every role
 * and nothing else, that the palette is trimmed to the kept scales, and that the few
 * stylesheet-level rules the components depend on are still there.
 *
 * Parsed rather than imported: nothing here evaluates `@theme`, and the
 * packed-consumer test is where a real Tailwind compiles this file.
 */

import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { contrast, over, resolve, type Rgb } from "./contrast";
import { exceptionNote, minimumFor, type ContrastExceptionId } from "./contrast-exceptions";

/** A component's source: the destructive recipes below are read from it, not restated. */
function component(name: string): string {
  return readFileSync(
    fileURLToPath(new URL(`../../src/components/${name}.tsx`, import.meta.url)),
    "utf8",
  );
}

/** The alpha (0..1) a class gives a role: `alphaOf(source, "dark:hover:bg-destructive")` is 0.25. */
function alphaOf(source: string, prefix: string): number {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = source.match(new RegExp(`(?<![\\w:\\]-])${escaped}/(\\d+)`));
  expect(match, `no ${prefix}/<n> in the component`).not.toBeNull();
  return Number(match?.[1]) / 100;
}

/** Every `color-mix(in_oklab,var(--primary)_N%,<other>)` share in the primary Button's variant. */
function primaryMixesOf(source: string): { share: number; toward: string }[] {
  const variants = source.slice(source.indexOf("variant: {"), source.indexOf("size: {"));
  const line = variants.match(/\bdefault:\s*"([^"]+)"/)?.[1] ?? "";
  const mixes = [
    ...line.matchAll(/color-mix\(in_oklab,var\(--primary\)_(\d+)%,(var\(--[\w-]+\))\)/g),
  ];
  if (mixes.length === 0)
    throw new Error("button.tsx: the default variant mixes no role into --primary");
  return mixes.map((m) => ({ share: Number(m[1]) / 100, toward: m[2] }));
}

const STYLESHEET = readFileSync(
  fileURLToPath(new URL("../../src/theme/styles.css", import.meta.url)),
  "utf8",
);

/** Whitespace and quote style are presentation, not value. */
function normalize(value: string): string {
  return value.replace(/\s+/g, " ").replace(/"/g, "'").trim();
}

/** The `{ … }` body of the block whose header appears first, matched by brace depth. */
function blockBody(css: string, header: string): string {
  const headerAt = css.indexOf(header);
  expect(headerAt, `styles.css has no ${JSON.stringify(header)} block`).toBeGreaterThan(-1);
  const braceAt = css.indexOf("{", headerAt);
  let depth = 1;
  let i = braceAt + 1;
  while (depth > 0 && i < css.length) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") depth--;
    i++;
  }
  return css.slice(braceAt + 1, i - 1);
}

/** Every `--name: value;` declaration in a block, keyed WITH the leading `--`. */
function rawDeclarations(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    map.set(match[1], normalize(match[2]));
  }
  return map;
}

/** The same, keyed WITHOUT the leading `--`, which is how a role is named. */
function declarations(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const [name, value] of rawDeclarations(block)) {
    map.set(name.slice(2), value);
  }
  return map;
}

// The vocabulary, written out rather than parsed out of the stylesheet, so a
// role deleted there fails here instead of quietly shrinking the expectation.
const ROLE_NAMES = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "selection",
  "selection-foreground",
  "selection-ink",
  "success",
  "success-surface",
  "warning",
  "warning-surface",
  "info",
  "info-surface",
  "destructive",
  "destructive-foreground",
  "progress",
  "border",
  "input",
  "ring",
  "ring-soft",
  "focus-edge",
  "focus-halo",
  "overlay",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
];

// Declared as a variable in both themes, exposed as no utility. `focus-halo-width` is the width of
// the field focus ring (#270): 2px in light, 1px in dark. `field-hover` is the veil of the field
// hover (#272); the `field-hover` utility reads it, so it is not a colour utility of its own.
const VARIABLE_ONLY = ["brand", "focus-halo-width", "field-hover"];

// Tailwind's palette, trimmed to what the design keeps. The values are
// Tailwind's own and are never restated in styles.css; what this file holds is
// which families survive and which are closed.
const KEPT_SCALES = [
  "neutral",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
];
const CLOSED_SCALES = ["slate", "gray", "zinc", "stone", "mauve", "olive", "mist", "taupe"];

/**
 * An opaque grey spelled as a literal, which is what a role must not be: a grey role is a step of
 * Tailwind's neutral scale. A literal with a trace of hue (chroma under 0.01) is still a grey and
 * counts. Pure white and the translucent strokes and scrims are not steps, so they stay literal;
 * the charcoal primary (#206), shared by `primary` and `sidebar-primary`, is the one sanctioned
 * tinted grey, pinned below.
 */
function isLooseGrey(value: string): boolean {
  const match = value.match(/^oklch\(([\d.]+)(%?) ([\d.]+) (none|[\d.]+)\)$/);
  if (match === null || (match[1] === "1" && match[2] === "")) return false;
  return Number(match[3]) < 0.01;
}

/** The charcoal primary (#206): zinc holds it, zinc is closed, and neutral has no hue. */
const PRIMARY_LITERALS = { light: "oklch(0.25 0.009 286)", dark: "oklch(0.92 0.004 286)" };
const CHARCOAL_ROLES = ["primary", "sidebar-primary"];

/**
 * The selection blue (#246): #1e6af1 in light, between blue-600 and blue-500, so no step of the
 * kept blue spells it; in dark, the same blue mixed 62% with white in sRGB. Both are pinned here,
 * and the dark one is held to that derivation.
 */
const SELECTION_LITERALS = { light: "oklch(0.563 0.216 261.1)", dark: "oklch(0.716 0.133 261.3)" };

/** The share of `--foreground` a checked control's hover mixes into `--selection`: 0.1 for `_10%`. */
function selectionHoverShares(): { file: string; share: number }[] {
  return ["checkbox", "radio-group", "switch", "calendar"].flatMap((file) => {
    const shares = [
      ...component(file).matchAll(
        /bg-\[color-mix\(in_oklab,var\(--selection\),var\(--foreground\)_(\d+)%\)\]/g,
      ),
    ].map((m) => Number(m[1]) / 100);
    if (shares.length === 0) throw new Error(`${file}.tsx has no hover mix of --selection`);
    return [...new Set(shares)].map((share) => ({ file, share }));
  });
}

describe(":root", () => {
  const root = declarations(blockBody(STYLESHEET, ":root {"));

  it("declares every role, the variables and --radius, and nothing else", () => {
    // No neutral scale of our own: the greys come from Tailwind's theme.
    expect([...root.keys()].sort()).toEqual([...ROLE_NAMES, ...VARIABLE_ONLY, "radius"].sort());
  });

  it("spells every grey role from Tailwind's neutral scale, never as a loose literal", () => {
    for (const name of CHARCOAL_ROLES)
      expect(root.get(name), `--${name}`).toBe(PRIMARY_LITERALS.light);
    for (const name of ROLE_NAMES.filter((role) => !CHARCOAL_ROLES.includes(role))) {
      expect(isLooseGrey(root.get(name) ?? ""), `--${name} is ${root.get(name)}`).toBe(false);
    }
  });

  it("pins --selection to the maintainer's blue, under white ink", () => {
    expect(root.get("selection")).toBe(SELECTION_LITERALS.light);
    expect(resolve(SELECTION_LITERALS.light).map((c) => Math.round(c * 255))).toEqual([
      0x1e, 0x6a, 0xf1,
    ]);
    expect(root.get("selection-foreground")).toBe("oklch(1 0 0)");
  });

  it("gives every role a value, and pins --radius", () => {
    for (const [name, value] of root) {
      expect(value, `--${name} is declared empty`).not.toBe("");
    }
    expect(root.get("radius")).toBe("0.5rem");
  });
});

describe(".dark", () => {
  const dark = declarations(blockBody(STYLESHEET, ".dark {"));

  it("declares every role and the variables, and nothing else", () => {
    expect([...dark.keys()].sort()).toEqual([...ROLE_NAMES, ...VARIABLE_ONLY].sort());
  });

  it("spells every grey role from Tailwind's neutral scale, never as a loose literal", () => {
    for (const name of CHARCOAL_ROLES)
      expect(dark.get(name), `--${name}`).toBe(PRIMARY_LITERALS.dark);
    for (const name of ROLE_NAMES.filter((role) => !CHARCOAL_ROLES.includes(role))) {
      expect(isLooseGrey(dark.get(name) ?? ""), `--${name} is ${dark.get(name)}`).toBe(false);
    }
  });

  it("pins --selection to the light blue mixed 62% with white in sRGB, under neutral-950", () => {
    expect(dark.get("selection")).toBe(SELECTION_LITERALS.dark);
    const mixed = over(resolve(SELECTION_LITERALS.light), 0.62, [1, 1, 1]);
    const spelled = resolve(SELECTION_LITERALS.dark);
    for (const i of [0, 1, 2]) expect(Math.abs(spelled[i] - mixed[i]) * 255).toBeLessThan(1.5);
    expect(dark.get("selection-foreground")).toBe("var(--color-neutral-950)");
  });

  /**
   * A role that repeats its light value is the bug this catches: the dark
   * theme is a counterpart, not a copy. `background` and `foreground` swap
   * ends of the scale, so those two are the cheapest thing to pin.
   */
  it("repoints the roles rather than restating them", () => {
    const light = declarations(blockBody(STYLESHEET, ":root {"));
    expect(dark.get("background")).not.toBe(light.get("background"));
    expect(dark.get("foreground")).not.toBe(light.get("foreground"));
  });
});

describe("@theme", () => {
  const inline = rawDeclarations(blockBody(STYLESHEET, "@theme inline {"));

  const palette = blockBody(STYLESHEET, "@theme {");

  it("closes the scales the design leaves out, and bare black and white", () => {
    for (const name of CLOSED_SCALES) {
      expect(palette, `--color-${name}-* is not closed`).toContain(`--color-${name}-*: initial;`);
    }
    expect(palette).toContain("--color-black: initial;");
    expect(palette).toContain("--color-white: initial;");
  });

  it("keeps the eighteen scales at Tailwind's values, neither closed nor restated", () => {
    expect(palette, "the whole palette is closed again").not.toContain("--color-*: initial;");
    for (const name of KEPT_SCALES) {
      expect(STYLESHEET, `--color-${name}-* is touched in styles.css`).not.toMatch(
        new RegExp(String.raw`--color-${name}-(\*|\d+):`),
      );
    }
  });

  it("spells the grey roles through --color-neutral-<step>", () => {
    const root = declarations(blockBody(STYLESHEET, ":root {"));
    const dark = declarations(blockBody(STYLESHEET, ".dark {"));
    expect(root.get("muted-foreground")).toBe("var(--color-neutral-600)");
    expect(dark.get("muted-foreground")).toBe("var(--color-neutral-400)");
    expect(root.get("border")).toBe("var(--color-neutral-200)");
  });

  it("exposes --color-<role>: var(--<role>) for every role", () => {
    for (const name of ROLE_NAMES) {
      expect(inline.get(`--color-${name}`), `missing --color-${name}`).toBe(`var(--${name})`);
    }
  });

  it("exposes no utility for the brand or for anything outside the roles", () => {
    const colours = [...inline.keys()].filter((key) => key.startsWith("--color-"));
    expect(colours.sort()).toEqual(ROLE_NAMES.map((name) => `--color-${name}`).sort());
  });

  it("declares the three font variables", () => {
    expect(inline.get("--font-sans")).toBe("'Inter Variable', sans-serif");
    expect(inline.get("--font-heading")).toBe("var(--font-sans)");
    expect(inline.get("--font-mono")).toBe("'Geist Mono Variable', monospace");
  });

  // Tailwind's own scale, for an app's layouts (#290): at the default --radius it is Tailwind's
  // stock 4, 6, 8, 12, 16, 24 and 32px, in order. No component uses it.
  it("derives every radius step from --radius, in order", () => {
    expect(inline.get("--radius-sm")).toBe("calc(var(--radius) * 0.5)");
    expect(inline.get("--radius-md")).toBe("calc(var(--radius) * 0.75)");
    expect(inline.get("--radius-lg")).toBe("var(--radius)");
    expect(inline.get("--radius-xl")).toBe("calc(var(--radius) * 1.5)");
    expect(inline.get("--radius-2xl")).toBe("calc(var(--radius) * 2)");
    expect(inline.get("--radius-3xl")).toBe("calc(var(--radius) * 3)");
    expect(inline.get("--radius-4xl")).toBe("calc(var(--radius) * 4)");
  });

  /** Every `@theme { … }` block (not `@theme inline`), in source order. */
  function themeBlocks(): string[] {
    const blocks: string[] = [];
    let from = 0;
    for (;;) {
      const at = STYLESHEET.indexOf("@theme {", from);
      if (at === -1) return blocks;
      blocks.push(blockBody(STYLESHEET.slice(at), "@theme {"));
      from = at + 1;
    }
  }

  // The role radii (#290), the corner contract: a mark 4px, a control 10px, a surface 8px, an
  // overlay 8px at the default --radius. In `@theme`, not `@theme inline`, so `rounded-control`
  // reads `var(--radius-control)` and an app retunes a role by setting the variable.
  it("declares the four role radii as fractions of --radius, outside @theme inline", () => {
    const roles = themeBlocks()
      .map(rawDeclarations)
      .find((block) => block.has("--radius-control"));
    expect(roles, "no @theme block declares the role radii").toBeDefined();
    expect(Object.fromEntries(roles ?? [])).toEqual({
      "--radius-mark": "calc(var(--radius) * 0.5)",
      "--radius-control": "calc(var(--radius) * 1.25)",
      "--radius-surface": "var(--radius)",
      "--radius-overlay": "var(--radius)",
    });
    for (const role of ["mark", "control", "surface", "overlay"]) {
      expect(inline.has(`--radius-${role}`), `--radius-${role} is inlined`).toBe(false);
    }
  });
});

describe("base layer", () => {
  it("keys dark mode off the .dark class", () => {
    expect(STYLESHEET).toContain("@custom-variant dark (&:is(.dark *));");
  });

  it("names the border and outline colour on every element", () => {
    expect(/\*\s*\{\s*@apply border-border outline-ring\/50;\s*\}/.test(STYLESHEET)).toBe(true);
  });

  /**
   * Focus geometry belongs to the components. A stylesheet-level
   * `:focus-visible` rule would override every component's ring at once, which
   * is how thirteen rings were once lost together.
   */
  it("declares no focus geometry", () => {
    const rules = STYLESHEET.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(rules).not.toContain(":focus-visible");
  });

  it("applies the heading font at the semantic-HTML level", () => {
    expect(/h1,\s*h2,\s*h3,\s*h4\s*\{\s*@apply font-heading;\s*\}/.test(STYLESHEET)).toBe(true);
  });
});

/**
 * WCAG 1.4.3: 4.5:1 for normal-size text. The pairs are the ones components
 * paint, written as the classes they wear: `text-muted-foreground` on
 * `bg-muted`, `bg-muted/40` over the page, a checked option's `bg-primary/5`,
 * `text-destructive` on `bg-destructive/10`, and the destructive Button's
 * `text-destructive` on its tint at rest and on hover. Values are resolved from the
 * stylesheet, so darkening a role back under the line fails here before the
 * browser audit sees it. The pairs the maintainer holds below 4.5:1 are named in
 * `contrast-exceptions.ts` and held at their floor there; no other pair is.
 */
describe("contrast", () => {
  for (const [theme, header] of [
    ["light", ":root {"],
    ["dark", ".dark {"],
  ] as const) {
    describe(theme, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      const colour = (name: string): Rgb => resolve(role.get(name) ?? "");

      const pairs: [label: string, ink: Rgb, surface: Rgb, exception?: ContrastExceptionId][] = [];
      const add = (label: string, ink: Rgb, surface: Rgb, exception?: ContrastExceptionId) =>
        pairs.push([label, ink, surface, exception]);

      // A surface and the ink written for it.
      for (const [surface, ink] of [
        ["background", "foreground"],
        ["card", "card-foreground"],
        ["popover", "popover-foreground"],
        ["primary", "primary-foreground"],
        ["secondary", "secondary-foreground"],
        ["muted", "muted-foreground"],
        ["accent", "accent-foreground"],
        ["selection", "selection-foreground"],
        ["sidebar", "sidebar-foreground"],
        ["sidebar-primary", "sidebar-primary-foreground"],
        ["sidebar-accent", "sidebar-accent-foreground"],
      ]) {
        add(`${ink} on ${surface}`, colour(ink), colour(surface));
      }

      // Status ink on its soft surface.
      for (const status of ["success", "warning", "info"]) {
        add(`${status} on ${status}-surface`, colour(status), colour(`${status}-surface`));
      }

      // Muted text on every surface it lands on, tinted ones included.
      const muted = colour("muted-foreground");
      for (const surface of ["background", "card", "popover", "secondary", "accent", "sidebar"]) {
        add(`muted-foreground on ${surface}`, muted, colour(surface));
      }
      const page = colour("background");
      const card = colour("card");
      add(
        "muted-foreground on bg-muted/40 over background",
        muted,
        over(colour("muted"), 0.4, page),
      );
      add("muted-foreground on bg-muted/50 over card", muted, over(colour("muted"), 0.5, card));
      add("muted-foreground on bg-primary/5 over card", muted, over(colour("primary"), 0.05, card));
      // The inverted Snippet's surface, `bg-muted/60` with `text-foreground`, over the page and a card.
      const foreground = colour("foreground");
      add(
        "foreground on bg-muted/60 over background",
        foreground,
        over(colour("muted"), 0.6, page),
      );
      add("foreground on bg-muted/60 over card", foreground, over(colour("muted"), 0.6, card));

      // Destructive ink on the surface it wears: a share of itself over the page.
      const destructive = colour("destructive");
      const share = theme === "light" ? 0.1 : 0.2;
      for (const surface of ["background", "card", "popover", "sidebar", "muted", "accent"]) {
        add(
          `destructive on bg-destructive/${share * 100} over ${surface}`,
          destructive,
          over(destructive, share, colour(surface)),
        );
        add(`destructive on ${surface}`, destructive, colour(surface));
      }

      // The hover step of the Badge's link, read from the component so a heavier tint fails
      // here. It is the darkest tint a destructive part wears, so the tight pair. Light holds the
      // page-level surfaces: a hover on a solid `muted` or `accent` well reads 4.46:1 there, the
      // one pair held back (#139).
      const hoverSurfaces =
        theme === "light"
          ? ["background", "card", "popover", "sidebar"]
          : ["background", "card", "popover", "sidebar", "muted", "accent"];
      for (const [file, prefix] of [
        ["badge", theme === "light" ? "[a]:hover:bg-destructive" : "dark:[a]:hover:bg-destructive"],
      ] as const) {
        const step = alphaOf(component(file), prefix);
        for (const surface of hoverSurfaces) {
          add(
            `destructive on ${file} ${prefix}/${step * 100} over ${surface}`,
            destructive,
            over(destructive, step, colour(surface)),
          );
        }
      }
      // The destructive Button (#298): `text-destructive` on a tint of the role, at rest and on
      // hover, the steps read from button.tsx, over the page-level surfaces a Button sits on. A
      // heavier tint fails here. The light hover is the maintainer's exception (#298), held at
      // its floor in `contrast-exceptions.ts`; everything else keeps 4.5:1.
      for (const prefix of theme === "light"
        ? ["bg-destructive", "hover:bg-destructive"]
        : ["dark:bg-destructive", "dark:hover:bg-destructive"]) {
        const step = alphaOf(component("button"), prefix);
        for (const surface of ["background", "card", "popover", "sidebar"]) {
          const exception: ContrastExceptionId | undefined =
            prefix === "hover:bg-destructive"
              ? surface === "sidebar"
                ? "destructive-button-hover-light-sidebar"
                : "destructive-button-hover-light"
              : undefined;
          add(
            `destructive on the Button's ${prefix}/${step * 100} over ${surface}`,
            destructive,
            over(destructive, step, colour(surface)),
            exception,
          );
        }
      }
      // `destructive-foreground` is no longer worn by the Button, but the role pair stays: the ink
      // written for the solid role.
      add("destructive-foreground on destructive", colour("destructive-foreground"), destructive);

      // The primary Button's hover (#206): the role mixed toward the page, read from button.tsx,
      // under its ink. At rest the fill is the role itself, held by the pair above.
      for (const { share, toward } of primaryMixesOf(component("button"))) {
        const other = colour(toward.replace(/^var\(--|\)$/g, ""));
        add(
          `primary-foreground on the primary Button, primary ${share * 100}% with ${toward}`,
          colour("primary-foreground"),
          over(colour("primary"), share, other),
        );
      }
      // A checked Checkbox, Radio or Switch hovered (#246): `selection` mixed toward `foreground` by
      // the share read from each component, under its tick, dot or thumb.
      for (const { file, share } of selectionHoverShares()) {
        add(
          `selection-foreground on ${file}'s hover, selection with foreground ${share * 100}%`,
          colour("selection-foreground"),
          over(colour("foreground"), share, colour("selection")),
        );
      }
      // An applied FilterBar chip (#267): `selection-ink` on a tint of `selection`, at rest and on
      // the hover step read from filter-bar.tsx, over every surface a filter row sits on. The blue
      // itself, `text-selection`, read 4.18:1 on the light page's tint; this is why the role exists.
      const chip = component("filter-bar");
      for (const prefix of ["bg-selection", "hover:bg-selection"]) {
        const step = alphaOf(chip, prefix);
        for (const surface of ["background", "card", "popover", "sidebar", "muted"]) {
          add(
            `selection-ink on FilterBar's ${prefix}/${step * 100} over ${surface}`,
            colour("selection-ink"),
            over(colour("selection"), step, colour(surface)),
          );
        }
      }
      // A Calendar's range (#268): the days between the ends are `selection-ink` on a tint of
      // `selection`, and hovering one lays the hover step over that band. Both steps are read from
      // calendar.tsx.
      const calendar = component("calendar");
      // The band is drawn on the cell's ::before.
      const band =
        Number(calendar.match(/data-range-middle:before:bg-selection\/(\d+)/)?.[1]) / 100;
      const bandHover = alphaOf(calendar, "hover:bg-selection");
      expect(band, "no data-range-middle:before:bg-selection/<n> in calendar.tsx").toBeGreaterThan(
        0,
      );
      for (const surface of ["background", "card", "popover", "muted"]) {
        const under = over(colour("selection"), band, colour(surface));
        add(
          `selection-ink on Calendar's range band, selection ${band * 100}% over ${surface}`,
          colour("selection-ink"),
          under,
        );
        add(
          `selection-ink on Calendar's hovered range day, selection ${bandHover * 100}% over the band over ${surface}`,
          colour("selection-ink"),
          over(colour("selection"), bandHover, under),
        );
      }
      add(
        "muted-foreground on bg-destructive tint over background",
        muted,
        over(destructive, share, page),
      );

      for (const [label, ink, surface, exception] of pairs) {
        const minimum = minimumFor(exception);
        it(`${label} is at least ${minimum}:1${exceptionNote(exception)}`, () => {
          expect(contrast(ink, surface), label).toBeGreaterThanOrEqual(minimum);
        });
      }
    });
  }

  it("measures what axe measures", () => {
    // The pair axe-core reported for the old values, #737373 on #f5f5f5: 4.34:1.
    expect(
      contrast(resolve("var(--color-neutral-500)"), resolve("var(--color-neutral-100)")),
    ).toBeCloseTo(4.34, 1);
  });
});

/**
 * WCAG 1.4.11: 3:1 for the focus indicator. It is the opaque `--ring` (see the
 * `focus-ring` utility), so its contrast is the ring role against whatever the
 * focused part sits on. The surfaces are the ones a focusable part is placed
 * on: the page, a card, a popover, a muted well, a secondary or accent fill and
 * the sidebar.
 */
describe("focus ring", () => {
  const MINIMUM = 3;
  const SURFACES = ["background", "card", "popover", "muted", "secondary", "accent", "sidebar"];

  for (const [theme, header] of [
    ["light", ":root {"],
    ["dark", ".dark {"],
  ] as const) {
    describe(theme, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      const ring = resolve(role.get("ring") ?? "");

      it.each(SURFACES)("is at least 3:1 on %s", (surface) => {
        const ratio = contrast(ring, resolve(role.get(surface) ?? ""));
        expect(ratio).toBeGreaterThanOrEqual(MINIMUM);
      });
    });
  }

  it("is one opaque utility, declared once", () => {
    const rules = STYLESHEET.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(rules).toMatch(/@utility focus-ring\s*\{\s*@apply ring-2 ring-ring!;\s*\}/);
  });
});

/**
 * WCAG 1.4.11: 3:1 for the part of a Progress that says how far the work has come. That is the
 * `--progress` fill (#241), read against what borders it: the muted track it fills, and the page
 * and the card the track sits on, where the fill meets the edge of a thin track.
 */
describe("progress fill", () => {
  const MINIMUM = 3;
  const SURFACES = ["muted", "background", "card", "popover"];

  for (const [theme, header] of [
    ["light", ":root {"],
    ["dark", ".dark {"],
  ] as const) {
    it.each(SURFACES)(`is at least 3:1 in ${theme} on %s`, (surface) => {
      const role = declarations(blockBody(STYLESHEET, header));
      const ratio = contrast(resolve(role.get("progress") ?? ""), resolve(role.get(surface) ?? ""));
      expect(ratio).toBeGreaterThanOrEqual(MINIMUM);
    });
  }

  it("is a step of the kept blue scale in both themes, not a literal", () => {
    expect(declarations(blockBody(STYLESHEET, ":root {")).get("progress")).toBe(
      "var(--color-blue-600)",
    );
    expect(declarations(blockBody(STYLESHEET, ".dark {")).get("progress")).toBe(
      "var(--color-blue-400)",
    );
  });
});

/**
 * The soft focus: a part that darkens its own border on focus writes
 * `focus-visible:border-ring-soft` with `focus-visible:focus-ring-soft`, a 3px ring at 30%
 * of `--ring-soft`. It is the maintainer's reference and it is below the 3:1 of WCAG 1.4.11 on
 * purpose (DESIGN.md, *Surfaces, borders and focus*). What these hold is the rest of the
 * contract: the border stays at the grey the reference measured or darker, the pair is never
 * written apart, and a part with no border keeps the opaque ring.
 */
describe("soft focus ring", () => {
  const SURFACE = "background";
  // The reference measured about 2.6:1 in light; the border must not fade below this.
  const FLOOR = { light: 2.5, dark: 3 };

  for (const [theme, header] of [
    ["light", ":root {"],
    ["dark", ".dark {"],
  ] as const) {
    it(`keeps the focused border at ${FLOOR[theme]}:1 or more on the page in ${theme}`, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      const ratio = contrast(
        resolve(role.get("ring-soft") ?? ""),
        resolve(role.get(SURFACE) ?? ""),
      );
      expect(ratio).toBeGreaterThanOrEqual(FLOOR[theme]);
    });
  }

  it("is one 3px ring at 30% of --ring-soft, declared once", () => {
    const rules = STYLESHEET.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(rules).toMatch(/@utility focus-ring-soft\s*\{\s*@apply ring-3 ring-ring-soft\/30;\s*\}/);
  });

  it("is never written without its border, nor its border without it", () => {
    const dir = fileURLToPath(new URL("../../src/components/", import.meta.url));
    const apart: string[] = [];
    for (const file of readdirSync(dir).filter((name) => name.endsWith(".tsx"))) {
      const source = readFileSync(dir + file, "utf8");
      const ring = /focus-ring-soft/.test(source);
      const border = /border-ring-soft/.test(source);
      if (ring !== border) apart.push(file);
    }
    expect(apart).toEqual([]);
  });

  // Since #278 every field has a real border, so the field focus draws no inner line. The
  // exceptions have none to darken: the opt-in `filled` InputGroup, and the Slider (#297), which
  // draws the line over its block from the root's `::after`.
  it("draws no inner line on a bordered field; the filled InputGroup and the Slider keep a 1px line", () => {
    const dir = fileURLToPath(new URL("../../src/components/", import.meta.url));
    const worn = readdirSync(dir)
      .filter((name) => name.endsWith(".tsx"))
      .filter((name) => /focus-line-soft/.test(readFileSync(dir + name, "utf8")));
    expect(worn).toEqual(["input-group.tsx", "slider.tsx"]);
    expect(component("slider"), "the slider wears the line with the ring").toMatch(
      /focus-visible\]:focus-ring-field has-\[\[data-slot=slider-thumb\]:focus-visible\]:after:focus-line-soft/,
    );
    const group = readFileSync(dir + "input-group.tsx", "utf8");
    const filled = group.slice(
      group.indexOf("const FILLED_GROUP"),
      group.indexOf("const OUTLINE_GROUP"),
    );
    const outline = group.slice(
      group.indexOf("const OUTLINE_GROUP"),
      group.indexOf("const inputGroupVariants"),
    );
    expect(filled, "the filled group wears the line with the ring").toMatch(
      /focus-visible\]:focus-line-soft/,
    );
    expect(outline, "the outline group has a border and no line").not.toMatch(/focus-line-soft/);
    expect(outline, "the outline group darkens its border").toMatch(
      /focus-visible\]:border-focus-edge/,
    );
    const rules = STYLESHEET.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(rules).toMatch(
      /@utility focus-line-soft\s*\{\s*@apply inset-ring-1 inset-ring-focus-edge;\s*\}/,
    );
  });

  it("gives a ButtonGroup holding an Input a border to darken and no soft ring of its own", () => {
    const source = readFileSync(
      fileURLToPath(new URL("../../src/components/button-group.tsx", import.meta.url)),
      "utf8",
    );
    expect(source).toMatch(/focus-visible\]:border-focus-edge/);
    expect(source).toMatch(/focus-visible\]:focus-ring-field/);
    expect(source).toMatch(/\[readonly\]:focus-visible\]:ring-0/);
    expect(source).not.toMatch(/focus-line-soft|inset-ring/);
    expect(source).not.toMatch(/border-ring-soft|focus-ring-soft/);
  });

  it("is never drawn with a hand-written ring-ring-soft", () => {
    const dir = fileURLToPath(new URL("../../src/components/", import.meta.url));
    const byHand = readdirSync(dir)
      .filter((name) => name.endsWith(".tsx"))
      .filter((name) => /(?<!focus-)ring-ring-soft/.test(readFileSync(dir + name, "utf8")));
    expect(byHand).toEqual([]);
  });
});

/**
 * The field focus (#270, then #278, "Contorno"): every field's edge is the full `--ring-soft` and
 * its ring is 3px of `--ring-soft` at 30%, attached to the edge, in both themes: the values of the
 * soft focus, read through the `--focus-*` roles. Like the soft focus it is below 3:1 on purpose
 * (DESIGN.md, *Surfaces, borders and focus*); what is held is the values and where they are worn,
 * so a field cannot drift back to a quieter cut and an invalid one keeps its 3px.
 */
describe("field focus", () => {
  const THEMES = [
    { theme: "light", header: ":root {" },
    { theme: "dark", header: ".dark {" },
  ] as const;

  for (const { theme, header } of THEMES) {
    it(`is the full --ring-soft for the edge, and a 3px ring of it at 30% in ${theme}`, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      expect(role.get("focus-edge")).toBe("var(--ring-soft)");
      expect(role.get("focus-halo")).toBe("color-mix(in oklab, var(--ring-soft) 30%, transparent)");
      expect(role.get("focus-halo-width")).toBe("3px");
    });
  }

  // The edge is `--ring-soft`, so it keeps what the soft focus is held to: 2.5:1 on the page in
  // light, 3:1 in dark.
  const EDGE_FLOOR = { light: 2.5, dark: 3 };
  for (const { theme, header } of THEMES) {
    it(`keeps the focused edge at ${EDGE_FLOOR[theme]}:1 or more on the page in ${theme}`, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      const page = resolve(role.get("background") ?? "");
      const edge = resolve(role.get("ring-soft") ?? "");
      expect(contrast(edge, page)).toBeGreaterThanOrEqual(EDGE_FLOOR[theme]);
    });
  }

  it("is one ring of the themed width in --focus-halo, declared once", () => {
    const rules = STYLESHEET.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(rules).toMatch(
      /@utility focus-ring-field\s*\{\s*@apply ring-\(length:--focus-halo-width\) ring-focus-halo;\s*\}/,
    );
  });

  // The fields wear it; nothing else does, and they wear no soft focus. `Select` keeps writing the
  // soft focus, which has the same values. The Slider (#297) wears it as a field with no border.
  const FIELDS = [
    "slider",
    "input",
    "textarea",
    "input-group",
    "button-group",
    "number-stepper",
    "combobox",
    "composer",
  ];
  const dir = fileURLToPath(new URL("../../src/components/", import.meta.url));
  const worn = readdirSync(dir)
    .filter((name) => name.endsWith(".tsx"))
    .filter((name) => /focus-ring-field/.test(readFileSync(dir + name, "utf8")))
    .map((name) => name.replace(/\.tsx$/, ""))
    .sort();

  it("is worn by the fields and by nothing else", () => {
    expect(worn).toEqual([...FIELDS].sort());
  });

  it("keeps the soft ring and its border off a text field", () => {
    // ButtonGroup still dresses the Buttons inside it, and the combobox's pills have no focus ring.
    for (const file of ["input", "textarea", "input-group", "number-stepper", "combobox"]) {
      const source = readFileSync(`${dir}${file}.tsx`, "utf8");
      expect(source, `${file} wears the soft ring`).not.toMatch(/focus-ring-soft/);
      expect(source, `${file} takes the soft border`).not.toMatch(/border-ring-soft/);
    }
  });

  it("restores the 3px ring that an invalid field has always had", () => {
    // The field ring is thinner, so `ring-destructive/30` alone would recolour a 2px or 1px band.
    for (const file of [
      "input",
      "textarea",
      "input-group",
      "button-group",
      "combobox",
      "composer",
    ]) {
      const source = readFileSync(`${dir}${file}.tsx`, "utf8");
      expect(source, `${file} restores 3px on invalid focus`).toMatch(
        /aria-invalid[^ ]*(?:true\]\])?[^ ]*:(?:focus-visible|focus-within)(?:\])?:ring-3/,
      );
      expect(source, `${file} recolours the ring on invalid focus`).toMatch(/ring-destructive\/30/);
    }
  });
});

/**
 * The field hover (#272, "Velo"): one veil for every text field, `--foreground` at 2.5% in light and
 * 3.5% in dark, painted by the one `field-hover` utility as a `background-image` layer over the
 * field's own fill. What is held is the role in both themes, that the utility is a gradient of that
 * role and nothing else (an image layer, so `transition-colors` never animates it), that the
 * fields wear it, and that the darker hovers it replaced do not come back.
 */
describe("field hover", () => {
  for (const { theme, header, share } of [
    { theme: "light", header: ":root {", share: 2.5 },
    { theme: "dark", header: ".dark {", share: 3.5 },
  ] as const) {
    it(`is --foreground at ${share}% in ${theme}`, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      expect(role.get("field-hover")).toBe(
        `color-mix(in oklab, var(--foreground) ${share}%, transparent)`,
      );
    });
  }

  it("is one background-image layer of the role, declared once", () => {
    const rules = STYLESHEET.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(rules).toMatch(
      /@utility field-hover\s*\{\s*background-image: linear-gradient\(var\(--field-hover\), var\(--field-hover\)\);\s*\}/,
    );
    expect(rules.match(/@utility field-hover/g)).toHaveLength(1);
  });

  const dir = fileURLToPath(new URL("../../src/components/", import.meta.url));
  const worn = readdirSync(dir)
    .filter((name) => name.endsWith(".tsx"))
    .filter((name) => /\bfield-hover\b/.test(readFileSync(dir + name, "utf8")))
    .map((name) => name.replace(/\.tsx$/, ""))
    .sort();

  // The Slider's trough (#297) takes the fields' veil too.
  it("is worn by the text fields and the Slider, and by nothing else", () => {
    expect(worn).toEqual(
      ["input", "textarea", "select", "input-group", "button-group", "combobox", "slider"].sort(),
    );
  });

  it("is never transitioned, and replaces the darker hovers", () => {
    for (const name of worn) {
      const source = readFileSync(`${dir}${name}.tsx`, "utf8");
      expect(source, `${name} transitions the veil`).not.toMatch(
        /transition-(?:all|\[[^\]]*background-image)/,
      );
      expect(source, `${name} darkens the field on hover`).not.toMatch(
        /hover:[^ "]*bg-\[color-mix\(in_oklab,var\(--muted\),var\(--foreground\)_4%\)\]/,
      );
    }
    expect(readFileSync(`${dir}select.tsx`, "utf8")).not.toMatch(/dark:hover:bg-input/);
  });

  it("is absent while the field is focused, disabled or invalid", () => {
    // Each field spells the exclusions in its own variant; none may wear the veil bare.
    for (const name of worn) {
      const source = readFileSync(`${dir}${name}.tsx`, "utf8");
      const uses = source.match(/[^\s"`]+:field-hover\b/g) ?? [];
      expect(uses.length, `${name} wears the veil`).toBeGreaterThan(0);
      for (const use of uses) {
        expect(use, `${name}: ${use} is bare on hover`).toMatch(/^hover:/);
        expect(use, `${name}: ${use} shows while focused`).toMatch(/focus-(?:visible|within)/);
        expect(use, `${name}: ${use} shows while invalid`).toMatch(/aria-invalid/);
      }
    }
  });
});

/**
 * The selection fill (#246) is what says a Checkbox, Radio or Switch is on, so it is held to the
 * 3:1 of WCAG 1.4.11 against every surface such a control is placed on, and so is what sits on it:
 * an on Switch's thumb is `selection-foreground`.
 */
describe("selection fill", () => {
  const MINIMUM = 3;
  const SURFACES = ["background", "card", "popover", "muted", "secondary", "accent", "sidebar"];

  for (const [theme, header] of [
    ["light", ":root {"],
    ["dark", ".dark {"],
  ] as const) {
    describe(theme, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      const selection = resolve(role.get("selection") ?? "");

      it.each(SURFACES)("is at least 3:1 on %s", (surface) => {
        expect(contrast(selection, resolve(role.get(surface) ?? ""))).toBeGreaterThanOrEqual(
          MINIMUM,
        );
      });

      it("carries the Switch's thumb at 3:1 or more", () => {
        const thumb = role.get("selection-foreground") ?? "";
        expect(contrast(resolve(thumb), selection)).toBeGreaterThanOrEqual(MINIMUM);
      });
    });
  }
});

/**
 * The selection focus (#246, Halo): a Checkbox, Radio or Switch that takes focus turns
 * its edge `--selection` and wears `focus-ring-selection`, a 3px glow of the blue at 30% (34% in
 * dark). It is the soft focus in blue and, like it, below the 3:1 of WCAG 1.4.11 on purpose
 * (DESIGN.md, *Surfaces, borders and focus*). What these hold: the glow does not fade below what
 * the maintainer chose, the edge stays at 3:1, and the pair is never written apart.
 */
describe("selection focus ring", () => {
  const rules = STYLESHEET.replace(/\/\*[\s\S]*?\*\//g, "");
  const utility = rules.match(
    /@utility focus-ring-selection\s*\{\s*@apply ring-3 ring-selection\/(\d+) dark:ring-selection\/(\d+);\s*\}/,
  );
  // Measured when the maintainer chose Halo: 1.53:1 in light and 1.84:1 in dark, on the page.
  const FLOOR = { light: 1.5, dark: 1.8 };

  it("is one 3px glow of --selection, declared once", () => {
    expect(utility).not.toBeNull();
  });

  for (const [theme, header] of [
    ["light", ":root {"],
    ["dark", ".dark {"],
  ] as const) {
    const role = declarations(blockBody(STYLESHEET, header));
    const page = resolve(role.get("background") ?? "");
    const selection = resolve(role.get("selection") ?? "");

    it(`keeps the glow at ${FLOOR[theme]}:1 or more on the page in ${theme}`, () => {
      const alpha = Number(utility?.[theme === "light" ? 1 : 2]) / 100;
      expect(contrast(over(selection, alpha, page), page)).toBeGreaterThanOrEqual(FLOOR[theme]);
    });

    it(`keeps the focused edge at 3:1 or more on the page in ${theme}`, () => {
      expect(contrast(selection, page)).toBeGreaterThanOrEqual(3);
    });
  }

  it("is always written beside border-selection under the same variant", () => {
    const dir = fileURLToPath(new URL("../../src/components/", import.meta.url));
    const apart: string[] = [];
    for (const file of readdirSync(dir).filter((name) => name.endsWith(".tsx"))) {
      const source = readFileSync(dir + file, "utf8").replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "");
      for (const [, variant] of source.matchAll(/([\w/:[\]-]*?)focus-ring-selection\b/g)) {
        if (!source.includes(`${variant}border-selection`)) apart.push(`${file}: ${variant}`);
      }
    }
    expect(apart).toEqual([]);
  });

  it("is worn by the three selection controls", () => {
    for (const file of ["checkbox", "radio-group", "switch"]) {
      expect(component(file), file).toMatch(/focus-visible[\w/:-]*:focus-ring-selection\b/);
    }
  });

  it("is never drawn with a hand-written ring-selection", () => {
    const dir = fileURLToPath(new URL("../../src/components/", import.meta.url));
    const byHand = readdirSync(dir)
      .filter((name) => name.endsWith(".tsx"))
      .filter((name) => /(?<![\w-])ring-selection/.test(readFileSync(dir + name, "utf8")));
    expect(byHand).toEqual([]);
  });
});

/**
 * The Slider (Fija, #297). A raised block in a trough, in neutral roles: the block is `background`
 * in light and `foreground` at 15% over `background` in dark; the trough is `muted` in light and
 * the fields' `input/30` over the page in dark. The label (`foreground`) is written on the block
 * and the value (`muted-foreground`) on either, so both are held to 4.5:1. The handle is `ring` at
 * a low alpha on the block, firmer while the reader interacts: below the 3:1 of WCAG 1.4.11 by the
 * maintainer's choice (DESIGN.md, *Surfaces, borders and focus*), with the value always written as
 * text. What this holds is that it does not fade below what the decision measured, and that the
 * interacting ink stays firmer than the resting one. The alphas are read from slider.tsx.
 */
describe("slider", () => {
  const source = component("slider");
  const alpha = (pattern: RegExp, what: string) => {
    const match = source.match(pattern);
    if (!match) throw new Error(`slider.tsx has no ${what}`);
    return Number(match[1]) / 100;
  };
  const rest = alpha(/"block rounded-\S+ bg-ring\/(\d+)/, "resting handle");
  const active = alpha(/group-data-dragging\/slider:bg-ring\/(\d+)/, "interacting handle");
  // Measured when the maintainer chose the Neutro ink: 1.82 and 2.49 in light, 1.61 and 2.00 in
  // dark, on the block.
  const FLOOR = {
    light: { rest: 1.8, active: 2.4 },
    dark: { rest: 1.6, active: 1.95 },
  };

  it("draws the block and the handle from roles, with no selection blue", () => {
    expect(source).toMatch(/bg-background dark:bg-linear-to-r dark:from-foreground\/15/);
    expect(source).toMatch(/bg-muted .*dark:bg-input\/30/);
    expect(source).not.toMatch(/selection/);
    expect(active).toBeGreaterThan(rest);
  });

  for (const [theme, header] of [
    ["light", ":root {"],
    ["dark", ".dark {"],
  ] as const) {
    describe(theme, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      const colour = (name: string) => resolve(role.get(name) ?? "");
      const page = colour("background");
      const block = theme === "light" ? page : over(colour("foreground"), 0.15, page);
      const input = (role.get("input") ?? "").match(/^oklch\((.+?)\s*\/\s*([\d.]+)%\)$/);
      const trough =
        theme === "light"
          ? colour("muted")
          : over(resolve(`oklch(${input?.[1]})`), (Number(input?.[2]) / 100) * 0.3, page);

      it("writes the label on the block at 4.5:1 or more", () => {
        expect(contrast(colour("foreground"), block)).toBeGreaterThanOrEqual(4.5);
      });

      it("writes the value at 4.5:1 or more on the trough and on the block", () => {
        expect(contrast(colour("muted-foreground"), trough)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(colour("muted-foreground"), block)).toBeGreaterThanOrEqual(4.5);
      });

      it(`keeps the handle at ${FLOOR[theme].rest}:1 at rest and ${FLOOR[theme].active}:1 interacting`, () => {
        const handle = (share: number) => over(colour("ring"), share, block);
        expect(contrast(handle(rest), block)).toBeGreaterThanOrEqual(FLOOR[theme].rest);
        expect(contrast(handle(active), block)).toBeGreaterThanOrEqual(FLOOR[theme].active);
      });
    });
  }
});

/**
 * The resting field border: `--input`, the hairline of Input, Textarea and Select and the 1px inset
 * line of the filled compound field (InputGroup, a ButtonGroup holding an Input, #264), is far below
 * the 3:1 of WCAG 1.4.11 on purpose (#150, DESIGN.md, *Surfaces, borders and focus*). The maintainer
 * kept today's look after comparing a 3:1 outline, a 3:1 underline and a 2.5:1 compromise. What this
 * holds is that it does not fade further than the decision measured.
 */
describe("resting field border", () => {
  // Measured when the exception was recorded: 1.26:1 in light, 1.28:1 in dark, on the page.
  const FLOOR = 1.2;

  /** `--input` as the browser paints it over `under`: dark spells it as white at low alpha. */
  function line(role: Map<string, string>, under: string): Rgb {
    const below = resolve(role.get(under) ?? "");
    const value = role.get("input") ?? "";
    const alpha = value.match(/^oklch\((.+?)\s*\/\s*([\d.]+)%\)$/);
    return alpha
      ? over(resolve(`oklch(${alpha[1]})`), Number(alpha[2]) / 100, below)
      : resolve(value);
  }

  for (const [theme, header] of [
    ["light", ":root {"],
    ["dark", ".dark {"],
  ] as const) {
    it(`keeps --input at ${FLOOR}:1 or more on the page in ${theme}`, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      const page = resolve(role.get("background") ?? "");
      expect(contrast(line(role, "background"), page)).toBeGreaterThanOrEqual(FLOOR);
    });

    // The filled field's line sits over its `muted` fill, so that is what it is painted over; what
    // the reader sees it against is the page around the piece.
    it(`keeps the filled field's line at ${FLOOR}:1 or more on the page in ${theme}`, () => {
      const role = declarations(blockBody(STYLESHEET, header));
      const page = resolve(role.get("background") ?? "");
      expect(contrast(line(role, "muted"), page)).toBeGreaterThanOrEqual(FLOOR);
    });
  }

  it("is the border of every field at rest, and the line only of the opt-in filled InputGroup", () => {
    const dir = fileURLToPath(new URL("../../src/components/", import.meta.url));
    for (const file of ["input.tsx", "textarea.tsx", "button-group.tsx", "input-group.tsx"]) {
      expect(readFileSync(dir + file, "utf8"), `${file} draws the --input border`).toMatch(
        /(?:border border-input|has-\[>\[data-slot=input\]\]:border-input)/,
      );
    }
    expect(readFileSync(dir + "button-group.tsx", "utf8")).not.toMatch(/inset-ring/);
    expect(readFileSync(dir + "input-group.tsx", "utf8")).toMatch(/inset-ring-1 inset-ring-input/);
  });
});

/**
 * WCAG 1.4.11: 3:1 for the part of an invalid control that says it is invalid.
 * That is the destructive border: the whole role in light, `/50` of it in dark,
 * read from `Input` so a fainter border fails here. The control's own border
 * (`--input`) is not held to this line anywhere in the system; this holds the
 * destructive one, which is the state.
 */
describe("destructive border", () => {
  const MINIMUM = 3;
  const SURFACES = ["background", "card", "popover", "sidebar", "muted"];
  const input = component("input");

  for (const [theme, header, prefix] of [
    ["light", ":root {", "aria-invalid:border-destructive"],
    ["dark", ".dark {", "dark:aria-invalid:border-destructive"],
  ] as const) {
    it.each(SURFACES)(`is at least 3:1 in ${theme} on %s`, (surface) => {
      const role = declarations(blockBody(STYLESHEET, header));
      const destructive = resolve(role.get("destructive") ?? "");
      const page = resolve(role.get(surface) ?? "");
      const border = prefix.startsWith("dark:")
        ? over(destructive, alphaOf(input, prefix), page)
        : destructive;
      expect(contrast(border, page)).toBeGreaterThanOrEqual(MINIMUM);
    });
  }
});

/**
 * A component never names a palette step: colour reaches it through a role. CodeBlock's syntax
 * highlighter is the one exception (#113, DESIGN.md, *The palette*): syntax hues are categorical,
 * they tell token kinds apart and say nothing a role could. So the guard is a list of one file, and
 * a second component that copies the pattern fails here rather than slipping past a lint that
 * cannot tell a kept scale from a role.
 */
describe("palette steps in components", () => {
  const ALLOWED = ["code-block.tsx"];
  const SCALE = KEPT_SCALES.join("|");
  // `text-emerald-700`, `dark:hover:bg-red-50/40`, `from-sky-500`, `var(--color-pink-400)`.
  const STEP = new RegExp(
    `(?<![\\w-])(?:[a-z]+-)?(?:${SCALE})-\\d{2,3}(?![\\w-])|--color-(?:${SCALE})-\\d{2,3}`,
  );
  const sources = ["components", "lib", "hooks", "behaviors"].flatMap((folder) => {
    const dir = fileURLToPath(new URL(`../../src/${folder}/`, import.meta.url));
    return readdirSync(dir)
      .filter((name) => /\.tsx?$/.test(name))
      .map((name) => ({ name, source: readFileSync(dir + name, "utf8") }));
  });
  const withoutComments = (source: string) => source.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, "");

  it("appears only in the files the exception names", () => {
    const offenders = sources
      .filter(({ name, source }) => !ALLOWED.includes(name) && STEP.test(withoutComments(source)))
      .map(({ name }) => name);
    expect(offenders).toEqual([]);
  });

  it("still appears in the exception, so a stale entry fails instead of lingering", () => {
    for (const name of ALLOWED) {
      expect(sources.find((file) => file.name === name)?.source).toMatch(STEP);
    }
  });

  describe("CodeBlock's syntax colours", () => {
    // `string: "text-emerald-700 dark:text-emerald-400"`: a light step and a dark step per kind.
    const recipes = [
      ...component("code-block").matchAll(/(\w+): "text-([a-z]+-\d+) dark:text-([a-z]+-\d+)"/g),
    ].map(([, kind, light, dark]) => ({ kind, light, dark }));

    it("spells every kind with a light step and a dark step", () => {
      expect(recipes.map(({ kind }) => kind).sort()).toEqual(
        ["fn", "keyword", "number", "string", "tag"].sort(),
      );
    });

    // The code surface is `bg-background`; a line mark tints it with a status role.
    const tints: [string, number][] = [
      ["info", 0.1], // highlightLines
      ["success", 0.1], // addedLines
      ["destructive", 0.1], // removedLines
      ["warning", 0.15], // the line a `#<id>-L<n>` link targets
    ];

    for (const [theme, header] of [
      ["light", ":root {"],
      ["dark", ".dark {"],
    ] as const) {
      const role = declarations(blockBody(STYLESHEET, header));
      const page = resolve(role.get("background") ?? "");
      const step = (recipe: (typeof recipes)[number]) =>
        resolve(`var(--color-${theme === "light" ? recipe.light : recipe.dark})`);

      // 4.5:1 (WCAG 1.4.3) on the code surface, the ground every token sits on.
      it.each(recipes.map((recipe) => [recipe.kind, recipe] as const))(
        `%s is at least 4.5:1 on the code surface in ${theme}`,
        (_, recipe) => {
          expect(contrast(step(recipe), page)).toBeGreaterThanOrEqual(4.5);
        },
      );

      // On a marked line the pair is tighter. Light `emerald-700` falls just under 4.5:1 on a
      // removed line (4.45) and on a targeted one (4.34); DESIGN.md records the gap, and this
      // floor keeps it from widening.
      it.each(recipes.map((recipe) => [recipe.kind, recipe] as const))(
        `%s stays at 4.3:1 or more on a marked line in ${theme}`,
        (_, recipe) => {
          for (const [name, alpha] of tints) {
            const row = over(resolve(role.get(name) ?? ""), alpha, page);
            expect(contrast(step(recipe), row), `${recipe.kind} on ${name}`).toBeGreaterThanOrEqual(
              4.3,
            );
          }
        },
      );
    }
  });
});
