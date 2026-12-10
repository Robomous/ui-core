import path from "node:path";

import { includeIgnoreFile } from "@eslint/compat";
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

/**
 * A Tailwind arbitrary value whose content is a colour: `bg-[#fff]`,
 * `text-[rgb(0 0 0)]`, `ring-[var(--x)]`. `src/theme/styles.css` trims
 * Tailwind's palette to the scales the design keeps, so a closed scale already
 * produces nothing; this is the one road left for a literal to enter a class
 * string, and it is
 * held by the linter rather than by a scanner of our own. A consumer that wants
 * the same rule copies these two selectors.
 */
const COLOUR_IN_CLASS = String.raw`-\[\s*(?:#|rgba?\(|hsla?\(|oklch\(|var\(--)`;
const COLOUR_MESSAGE =
  "Colour belongs to the token contract: add a role to src/theme/styles.css and use its " +
  "utility (bg-primary, text-warning), never a literal inside a class.";

/**
 * A state written in the attribute a library emits, in brackets: `data-[state=open]:`,
 * `group-data-[disabled=true]/field:`, `data-[orientation=vertical]:`. shadcn's variant layer
 * (`src/theme/shadcn.css`) declares one name for each of these states that matches the Radix
 * spelling, the Base UI one and a bare attribute alike: `data-open:`, `group-data-disabled/field:`,
 * `data-vertical:`. A state the layer has no variant for (`data-[state=delayed-open]:`,
 * `data-[state=indeterminate]:`) and an attribute that is not a state (`data-[slot=…]:`) keep the
 * bracket. DESIGN, *State attributes*. `\x3d` is `=`, which a selector's regex cannot hold bare.
 */
const BRACKETED_STATE = String.raw`data-\[(?:state\x3d(?:open|closed|checked|unchecked|active)|orientation\x3d(?:horizontal|vertical)|(?:open|closed|checked|unchecked|selected|active|disabled)(?:\x3dtrue)?)\]`;
const BRACKETED_STATE_MESSAGE =
  "Write the state in shadcn's variant (data-open:, group-data-disabled/field:, data-vertical:), " +
  "not in the attribute a library emits: DESIGN, State attributes.";

export default tseslint.config(
  // Whatever the repository already ignores, the linter ignores: build output and
  // local tooling are not ours to hold to these rules, and naming them twice is how
  // the two lists drift. `.gitignore` is the one list.
  includeIgnoreFile(path.resolve(import.meta.dirname, ".gitignore")),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Everywhere a component can be written: the package, its tests, the catalog.
    files: ["src/**/*.{ts,tsx}", "tests/**/*.{ts,tsx}", "examples/**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=/${COLOUR_IN_CLASS}/]`, message: COLOUR_MESSAGE },
        { selector: `TemplateElement[value.raw=/${COLOUR_IN_CLASS}/]`, message: COLOUR_MESSAGE },
        { selector: `Literal[value=/${BRACKETED_STATE}/]`, message: BRACKETED_STATE_MESSAGE },
        {
          selector: `TemplateElement[value.raw=/${BRACKETED_STATE}/]`,
          message: BRACKETED_STATE_MESSAGE,
        },
      ],
    },
  },
  {
    // A fixed wait is a guess at how long the page takes: too short and the test flakes on a slow
    // runner, too long and the suite pays for it on every run. Wait for the state instead
    // (`expect(...).toBe...`, `expect.poll`, `settled` in tests/browser/fixture.ts, `page.clock`).
    files: ["tests/browser/**/*.ts"],
    rules: {
      "no-restricted-properties": [
        "error",
        {
          property: "waitForTimeout",
          message:
            "Do not wait for time in a browser test. Assert the state the wait was for: a web-first " +
            "expect, expect.poll, `settled(page)` for transitions, or page.clock to drive timers.",
        },
      ],
    },
  },
);
