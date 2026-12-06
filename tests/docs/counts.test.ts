// @vitest-environment node
/**
 * The number of components is written in prose in a few places a reader meets
 * first. Adding a component and forgetting one of them is the commonest way the
 * documents drift, so each is held to the number of files in `src/components/`.
 * Dated records (ADRs, baselines) keep the count they were written with and are
 * not checked.
 */
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const REPO = path.resolve(import.meta.dirname, "..", "..");

const UNITS = [
  "",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** 20 to 99 are all this package will see in the foreseeable future; the rest are digits. */
function words(count: number): string {
  if (count < 20) return UNITS[count]!;
  if (count < 100)
    return [TENS[Math.floor(count / 10)], UNITS[count % 10]].filter(Boolean).join("-");
  return String(count);
}

const COUNT = fs.readdirSync(path.join(REPO, "src", "components")).filter((name) => {
  return name.endsWith(".tsx");
}).length;

const PLACES = [
  "README.md",
  "docs/DESIGN.md",
  "docs/components/README.md",
  "src/index.ts",
  "examples/catalog/src/content/sections/introduction.mdx",
];

describe("the component count written in prose", () => {
  it("has a number to compare against", () => {
    expect(words(55)).toBe("fifty-five");
    expect(words(60)).toBe("sixty");
    expect(COUNT).toBeGreaterThan(50);
  });

  it.each(PLACES)("is %s", (file) => {
    const text = fs.readFileSync(path.join(REPO, file), "utf8").replace(/\s+/g, " ");
    const written = [
      ...text.matchAll(
        /\b((?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-\w+)?|\d+) (?:React )?components\b/gi,
      ),
    ].map(([, count]) => count!.toLowerCase());
    expect(written.length, `${file} states how many components there are`).toBeGreaterThan(0);
    expect(written, file).toEqual(written.map(() => words(COUNT)));
  });
});
