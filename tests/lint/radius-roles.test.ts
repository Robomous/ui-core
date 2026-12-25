// @vitest-environment node
/**
 * Every component names its corner by role (#290; DESIGN, *Radius*): `rounded-mark`,
 * `rounded-control`, `rounded-surface`, `rounded-overlay`, or arithmetic on their variables.
 * Tailwind's t-shirt scale (`rounded-sm` … `rounded-4xl`) is the app's, for its own layouts, and
 * says nothing about a role: a component that reaches for it again drifts off the contract the
 * moment an app retunes a role. This reads every component source and refuses the scale, as a
 * utility on any side and as a variable inside an arbitrary value.
 *
 * The one exception is documented in DESIGN: the Tooltip's arrow keeps Tailwind's own 2px
 * `rounded-xs`, a rotated square too small to be any role.
 */

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const COMPONENTS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "src",
  "components",
);

const SIDE = "(?:-(?:t|b|l|r|s|e|tl|tr|bl|br|ss|se|es|ee))?";
const STEP = "(?:xs|sm|md|lg|xl|2xl|3xl|4xl)";
/** `rounded-md`, `rounded-t-lg`, `rounded-s-xl!`, and `var(--radius-lg)` inside a bracket. */
const SCALE = new RegExp(
  String.raw`(?<![\w-])rounded${SIDE}-${STEP}(?![\w-])|var\(--radius-${STEP}\)`,
  "g",
);

/** The documented exceptions: file → the exact matches it may hold. */
const ALLOWED: Record<string, string[]> = { "tooltip.tsx": ["rounded-xs"] };

function scaleUses(source: string): string[] {
  return [...source.matchAll(SCALE)].map((match) => match[0]);
}

describe("radius roles", () => {
  it("recognises the scale in every spelling it is refused in", () => {
    expect(
      scaleUses(
        'cn("rounded-md p-2", "data-[side=left]:rounded-r-lg", "rounded-s-xl!", "rounded-[calc(var(--radius-lg)-4px)]")',
      ),
    ).toEqual(["rounded-md", "rounded-r-lg", "rounded-s-xl", "var(--radius-lg)"]);
    expect(
      scaleUses(
        "rounded-control rounded-t-overlay rounded-[max(0px,var(--radius-surface)-4px)] rounded-full rounded-none",
      ),
    ).toEqual([]);
  });

  it("is the only corner language in src/components, but for the Tooltip's arrow", () => {
    const offenders: string[] = [];
    for (const file of readdirSync(COMPONENTS).filter((name) => name.endsWith(".tsx"))) {
      const found = scaleUses(readFileSync(path.join(COMPONENTS, file), "utf8"));
      const allowed = [...(ALLOWED[file] ?? [])];
      for (const use of found) {
        const at = allowed.indexOf(use);
        if (at >= 0) allowed.splice(at, 1);
        else offenders.push(`${file}: ${use}`);
      }
    }
    expect(offenders, "use a role utility (rounded-control…), never the t-shirt scale").toEqual([]);
  });
});
