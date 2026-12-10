/* eslint-disable no-restricted-syntax -- the fixtures below are the bracketed spellings the rule refuses */
// @vitest-environment node
/**
 * The state-variant rule in `eslint.config.js`, held by running ESLint on class strings.
 *
 * DESIGN, *State attributes*, writes a state in shadcn's variant (`data-open:`,
 * `group-data-disabled/field:`), never in the attribute a library emits in brackets. The bracketed
 * form is not only a style: `group-data-[disabled=true]/field:` does not dim a label that carries
 * a bare `data-disabled=""`, which the variant does (#109). The brackets stay for a state the
 * layer has no variant for and for an attribute that is not a state.
 */

import path from "node:path";
import { fileURLToPath } from "node:url";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const eslint = new ESLint({ cwd: REPO });

async function refusals(classes: string, as: "string" | "template" = "string") {
  const code =
    as === "template"
      ? `export const x = <div className={\`${classes}\`} />;\n`
      : `export const x = <div className="${classes}" />;\n`;
  const [result] = await eslint.lintText(code, {
    filePath: path.join(REPO, "src", "components", "fixture.tsx"),
  });
  return result.messages.filter((m) => m.ruleId === "no-restricted-syntax");
}

describe("state-variant rule", () => {
  describe("refuses a state written in brackets", () => {
    it.each([
      "data-[state=open]:bg-accent",
      "data-[state=closed]:hidden",
      "data-[state=checked]:bg-primary",
      "data-[state=unchecked]:bg-input",
      "data-[state=active]:bg-background",
      "data-[orientation=horizontal]:flex-row",
      "data-[orientation=vertical]:flex-col",
      "data-[disabled=true]:opacity-50",
      "data-[disabled]:opacity-50",
      "data-[checked=true]:opacity-100",
      "data-[selected=true]:bg-muted",
      "data-[open]:bg-accent",
      "group-data-[disabled=true]/field:opacity-50",
      "group-data-[disabled=true]:opacity-50",
      "peer-data-[state=open]/menu-button:text-foreground",
      "group-data-[orientation=vertical]/attachment:w-full",
      "has-data-[state=checked]:bg-primary/5",
      "md:group-data-[state=open]/section:rotate-180",
    ])("%s", async (classes) => {
      expect(await refusals(classes)).toHaveLength(1);
    });

    it("also in a template literal", async () => {
      expect(await refusals("p-2 data-[state=open]:bg-accent", "template")).toHaveLength(1);
    });
  });

  describe("allows the variant, and the brackets where DESIGN keeps them", () => {
    it.each([
      "data-open:bg-accent",
      "data-closed:hidden",
      "data-vertical:flex-col",
      "group-data-disabled/field:opacity-50",
      "group-data-checked/command-item:opacity-100",
      "peer-data-open/menu-button:text-foreground",
      // A state the layer declares no variant for.
      "data-[state=delayed-open]:animate-in",
      "data-[state=selected]:bg-muted/70",
      "data-[state=collapsed]:hidden",
      "group-data-[state=indeterminate]/checkbox:hidden",
      "group-data-[state=processing]/attachment:shimmer",
      "data-[state=on]:bg-accent",
      // An attribute that is not a state.
      "data-[slot=kbd]:px-1",
      "data-[variant=inset]:m-2",
      "peer-data-[size=lg]/menu-button:top-2.5",
      "data-[side=left]:border-r",
      "group-data-[collapsible=icon]:hidden",
      "data-[align=block-end]:pt-3",
    ])("%s", async (classes) => {
      expect(await refusals(classes)).toHaveLength(0);
    });
  });
});
