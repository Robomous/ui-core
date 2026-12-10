// @vitest-environment node
/**
 * The colour-literal rule in `eslint.config.js`, held by running ESLint on class strings.
 *
 * The rule is a regex in a `no-restricted-syntax` selector, and a regex that is edited with one
 * example in mind is how a gap opens: it matched a colour only right after the bracket, so
 * `shadow-[inset_2px_0_0_#fff]` passed (#114). Each case below is one class string; the ones that
 * must fail are the roads a literal could take, the ones that must pass are the arbitrary values
 * the components legitimately write.
 */

import path from "node:path";
import { fileURLToPath } from "node:url";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const eslint = new ESLint({ cwd: REPO });

/** The rule's messages for a component that writes `classes`, as a string or a template. */
async function lint(classes: string, as: "string" | "template" = "string") {
  const code =
    as === "template"
      ? `export const x = <div className={\`${classes}\`} />;\n`
      : `export const x = <div className="${classes}" />;\n`;
  const [result] = await eslint.lintText(code, {
    filePath: path.join(REPO, "src", "components", "fixture.tsx"),
  });
  return result.messages.filter((m) => m.ruleId === "no-restricted-syntax");
}

describe("colour-literal rule", () => {
  describe("refuses a colour right after the bracket (as before)", () => {
    it.each([
      "bg-[#fff]",
      "text-[rgb(0_0_0)]",
      "text-[rgba(0,0,0,0.5)]",
      "bg-[hsl(10_20%_30%)]",
      "bg-[oklch(0.5_0.1_20)]",
      "ring-[var(--x)]",
      "border-[var(--color-info)]",
    ])("%s", async (classes) => {
      expect(await lint(classes)).toHaveLength(1);
    });

    it("also black at an alpha: that is a role's job", async () => {
      expect(await lint("bg-[oklch(0_0_0/0.5)]")).toHaveLength(1);
    });
  });

  describe("refuses a colour later inside the brackets", () => {
    it.each([
      "shadow-[inset_2px_0_0_#fff]",
      "shadow-[inset_2px_0_0_#ffffff]",
      "shadow-[inset_2px_0_0_#fff8]",
      "shadow-[inset_2px_0_0_rgb(0_0_0)]",
      "shadow-[0_1px_2px_rgba(0,0,0,0.2)]",
      "shadow-[0_1px_2px_hsl(0_0%_0%)]",
      "shadow-[0_1px_2px_hwb(0_0%_0%)]",
      "shadow-[0_1px_2px_oklch(0.5_0.2_20)]",
      "shadow-[0_1px_2px_oklab(0.5_0.1_0.1)]",
      "shadow-[0_1px_2px_lab(50%_40_20)]",
      "shadow-[0_1px_2px_lch(50%_40_20)]",
      "shadow-[0_1px_2px_color(display-p3_1_0_0)]",
      "shadow-[inset_2px_0_0_var(--color-red-500)]",
      "bg-[linear-gradient(to_right,var(--color-sky-400),transparent)]",
      "shadow-[0_0_0_1px_oklch(0.9_0.05_20/0.1)]",
      "hover:shadow-[0_1px_2px_#000]!",
    ])("%s", async (classes) => {
      expect(await lint(classes)).toHaveLength(1);
    });

    it("also in a template literal", async () => {
      expect(await lint("p-2 shadow-[inset_2px_0_0_#fff]", "template")).toHaveLength(1);
    });

    it("also when the class sits among others", async () => {
      expect(await lint("flex gap-2 shadow-[inset_2px_0_0_#fff] p-2")).toHaveLength(1);
    });
  });

  describe("allows what the components write", () => {
    it.each([
      // A role variable inside a value that has no utility of its own (CodeBlock's gutter bar).
      "shadow-[inset_2px_0_0_var(--color-info)]",
      "shadow-[inset_2px_0_0_var(--info)]",
      // The Button's hover step: a mix of two roles names no colour of its own.
      "hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
      // The ink of a shadow or a dark hairline: black or white at an alpha.
      "shadow-[0_1px_2px_oklch(0_0_0/0.04)]",
      "dark:shadow-[0_0_0_1px_oklch(1_0_0/0.1),0_16px_40px_-12px_oklch(0_0_0/0.7)]",
      // Not colours at all.
      "rounded-[calc(var(--radius-sm)-2px)]",
      "w-[calc(100%-2rem)]",
      "text-[0.625rem]",
      "data-[slot=kbd]:px-1",
      "[&>svg:not([class*='size-'])]:size-3",
      "group-data-[collapsible=icon]:hidden",
      "bg-primary text-primary-foreground",
    ])("%s", async (classes) => {
      expect(await lint(classes)).toHaveLength(0);
    });
  });
});
