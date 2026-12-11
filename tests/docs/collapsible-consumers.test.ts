// @vitest-environment node
/**
 * `CollapsibleContent` animates its own height with a grid, and its `className` lands on the inner
 * body. A consumer that still writes `overflow-hidden data-closed:animate-collapsible-up
 * data-open:animate-collapsible-down` (the recipe before the grid) animates the body a second time.
 * The docs site's sidebar was one, missed once; this holds that no site in the repository is.
 */
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const ROOTS = ["examples/catalog/src", "src"];

function sources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(file);
    return /\.(tsx|mdx)$/.test(entry.name) ? [file] : [];
  });
}

describe("CollapsibleContent consumers", () => {
  it("none animates the region itself on top of the grid", () => {
    const offenders = ROOTS.flatMap((root) => sources(path.join(REPO, root)))
      .filter((file) => {
        const text = fs.readFileSync(file, "utf8");
        return text.includes("<CollapsibleContent") && /animate-collapsible-(up|down)/.test(text);
      })
      .map((file) => path.relative(REPO, file));
    expect(offenders).toEqual([]);
  });
});
