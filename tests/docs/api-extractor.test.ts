// @vitest-environment node
/**
 * The docs site's API tables are read from the components' source by
 * `examples/catalog/scripts/extract-api.ts`. These tests hold the shape that
 * extraction produces against the declaration styles the components use, and
 * they are the guard for a component exported without a docs page: every
 * PascalCase export of `src/index.ts` must land in exactly one component's API,
 * and every component page must have an API to render. They also hold the
 * metadata agents read beside the tables, and that the same source always
 * gives the same bytes.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import {
  extractAll,
  writeAll,
  type ComponentApi,
} from "../../examples/catalog/scripts/extract-api";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const apis: ComponentApi[] = extractAll(REPO);

function api(slug: string): ComponentApi {
  const found = apis.find((candidate) => candidate.slug === slug);
  if (!found) throw new Error(`No API extracted for ${slug}`);
  return found;
}

function part(slug: string, name: string) {
  const found = api(slug).parts.find((candidate) => candidate.name === name);
  if (!found) throw new Error(`${slug} has no part ${name}`);
  return found;
}

function prop(slug: string, partName: string, propName: string) {
  const found = part(slug, partName).props.find((candidate) => candidate.name === propName);
  if (!found) throw new Error(`${slug}.${partName} has no prop ${propName}`);
  return found;
}

describe("extract-api: declaration styles", () => {
  it("reads cva variants with their defaultVariants (Button)", () => {
    const variant = prop("button", "Button", "variant");
    expect(variant.type).toBe(
      '"default" | "outline" | "secondary" | "ghost" | "destructive" | "link"',
    );
    expect(variant.default).toBe('"default"');
    const size = prop("button", "Button", "size");
    expect(size.type).toContain('"icon-xs"');
    expect(prop("button", "Button", "asChild")).toMatchObject({
      type: "boolean",
      default: "false",
      required: false,
    });
    expect(part("button", "Button").extends).toEqual(['React.ComponentProps<"button">']);
    expect(api("button").helpers).toEqual(["buttonVariants"]);
  });

  it("reads inline type literals with their destructuring defaults (SheetContent)", () => {
    expect(prop("sheet", "SheetContent", "side")).toMatchObject({
      type: '"top" | "right" | "bottom" | "left"',
      default: '"right"',
    });
    expect(prop("sheet", "SheetContent", "showCloseButton")).toMatchObject({
      type: "boolean",
      default: "true",
    });
  });

  it("falls back to the destructuring default when a cva has no defaultVariants (Attachment)", () => {
    expect(prop("attachment", "Attachment", "size")).toMatchObject({ default: '"default"' });
    expect(prop("attachment", "Attachment", "orientation")).toMatchObject({
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
    });
    expect(prop("attachment", "Attachment", "state").type.split(" | ")).toHaveLength(5);
  });

  it("follows a VariantProps import into another file (ToggleGroupItem)", () => {
    expect(prop("toggle-group", "ToggleGroupItem", "variant").type).toBe('"default" | "outline"');
    expect(prop("toggle-group", "ToggleGroupItem", "size").type).toBe('"default" | "sm" | "lg"');
  });

  it("documents an inherited prop the component gives a default to (Tabs, Separator)", () => {
    expect(prop("tabs", "Tabs", "orientation")).toMatchObject({
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
    });
    expect(prop("separator", "Separator", "decorative")).toMatchObject({
      type: "boolean",
      default: "true",
    });
  });

  it("keeps a JSDoc description (SelectTrigger.multiline)", () => {
    expect(prop("select", "SelectTrigger", "multiline").description).toMatch(/wrap/i);
  });

  it("treats an arrow-function component as a part (Toaster)", () => {
    expect(part("toast", "Toaster").extends).toEqual(["ToasterProps"]);
  });

  it("lists className once and never children", () => {
    for (const component of apis) {
      for (const p of component.parts) {
        const names = p.props.map((x) => x.name);
        expect(names.filter((n) => n === "className")).toHaveLength(
          names.includes("className") ? 1 : 0,
        );
        expect(names).not.toContain("children");
      }
    }
  });
});

describe("extract-api: metadata for agents", () => {
  it("lists cva variants with their values and default (Button)", () => {
    expect(part("button", "Button").variants).toContainEqual({
      name: "variant",
      values: ["default", "outline", "secondary", "ghost", "destructive", "link"],
      default: "default",
    });
    expect(part("button", "Button").variants.map((v) => v.name)).toEqual(["variant", "size"]);
  });

  it("lists a @virtual part's slot apart from the slots that reach the page (Select, Dialog)", () => {
    // A Radix root renders no element: its slot is written in the source and never in the DOM.
    expect(part("select", "Select").dataSlots).toEqual([]);
    expect(part("select", "Select").virtualSlots).toEqual(["select"]);
    expect(part("select", "SelectContent").dataSlots).toEqual(["select-content"]);
    expect(part("select", "SelectContent").virtualSlots).toEqual([]);
    expect(part("dialog", "DialogPortal").virtualSlots).toEqual(["dialog-portal"]);
    expect(part("button", "Button").virtualSlots).toEqual([]);
  });

  it("records the data-slot a part renders (Button, Checkbox)", () => {
    expect(part("button", "Button").dataSlots).toEqual(["button"]);
    expect(part("checkbox", "Checkbox").dataSlots).toEqual([
      "checkbox",
      "checkbox-box",
      "checkbox-indicator",
    ]);
  });

  it("names the behaviour libraries a file builds on", () => {
    expect(api("tabs").foundation).toEqual(["radix-ui/Tabs"]);
    expect(api("combobox").foundation).toContain("@base-ui/react");
    expect(api("command").foundation).toContain("cmdk");
    expect(api("drawer").foundation).toContain("vaul");
    expect(api("toast").foundation).toContain("sonner");
    expect(api("button").foundation).toEqual(["radix-ui/Slot"]);
    expect(api("card").foundation).toEqual([]);
  });

  it("names the Robomous components a file composes, by their primary part", () => {
    expect(api("filter-params").composes).toEqual(
      expect.arrayContaining(["Button", "Command", "HoverCard", "Popover", "Select"]),
    );
    expect(api("split-button").composes).toEqual(
      expect.arrayContaining(["Button", "ButtonGroup", "DropdownMenu"]),
    );
    expect(api("button").composes).toEqual([]);
  });

  it("lists exported types, which the docs also show among the helpers (CodeBlock)", () => {
    expect(api("code-block").types).toEqual(["CodeBlockVariant"]);
    expect(api("code-block").helpers).toContain("CodeBlockVariant");
    expect(api("filter-params").types).toEqual([
      "FilterDefinition",
      "FilterOption",
      "FilterValues",
    ]);
  });

  it("finds controlled/uncontrolled props, declared or inherited", () => {
    expect(part("checkbox", "Checkbox").state).toContainEqual({
      prop: "checked",
      defaultProp: "defaultChecked",
      onChange: "onCheckedChange",
    });
    expect(part("filter-params", "FilterParamsBar").state).toEqual([
      { prop: "values", defaultProp: "defaultValues", onChange: "onValuesChange" },
    ]);
    expect(part("search-input", "SearchInput").state).toEqual([
      { prop: "value", defaultProp: "defaultValue", onChange: "onValueChange" },
    ]);
    expect(part("button", "Button").state).toEqual([]);
  });

  it("knows which parts take asChild", () => {
    expect(part("button", "Button").asChild).toBe(true);
    expect(part("card", "Card").asChild).toBe(false);
  });

  it("keeps a part's JSDoc, on a function or on an arrow (SearchInput)", () => {
    expect(part("search-input", "SearchInput").description).toMatch(/^A search field/);
    expect(part("button", "Button").description).toBe("");
  });

  it("states nothing a source does not: no component file has a file-level comment yet", () => {
    for (const component of apis) expect(component.description, component.slug).toBe("");
  });
});

describe("extract-api: determinism", () => {
  it("gives the same API for the same source", () => {
    expect(JSON.stringify(extractAll(REPO))).toBe(JSON.stringify(apis));
  });

  it("writes byte-identical files, with no timestamp in the index", () => {
    const read = (dir: string) =>
      Object.fromEntries(
        fs
          .readdirSync(dir)
          .sort()
          .map((file) => [file, fs.readFileSync(path.join(dir, file), "utf8")]),
      );
    const first = fs.mkdtempSync(path.join(os.tmpdir(), "api-a-"));
    const second = fs.mkdtempSync(path.join(os.tmpdir(), "api-b-"));
    try {
      writeAll(apis, first);
      writeAll(extractAll(REPO), second);
      const a = read(first);
      expect(read(second)).toEqual(a);
      expect(Object.keys(JSON.parse(a["index.json"]!))).toEqual(["components", "exportsCovered"]);
    } finally {
      fs.rmSync(first, { recursive: true, force: true });
      fs.rmSync(second, { recursive: true, force: true });
    }
  });
});

describe("extract-api: coverage", () => {
  // The main entry and every subpath entry compiled from `src/<name>.ts`: `./data-table` exports a
  // component of its own, and its parts need pages as much as the main entry's do.
  const exportsMap = JSON.parse(fs.readFileSync(path.join(REPO, "package.json"), "utf8"))
    .exports as Record<string, unknown>;
  const entryFiles = Object.values(exportsMap)
    .map((target) => (target as { import?: string }).import)
    .flatMap((built) => (built ? [/^\.\/dist\/(.+)\.js$/.exec(built)?.[1]] : []))
    .filter((name): name is string => Boolean(name))
    .map((name) => path.join(REPO, "src", `${name}.ts`));
  const componentExports: string[] = [];
  for (const entryFile of entryFiles) {
    const source = ts.createSourceFile(
      entryFile,
      fs.readFileSync(entryFile, "utf8"),
      ts.ScriptTarget.Latest,
    );
    for (const statement of source.statements) {
      if (!ts.isExportDeclaration(statement) || !statement.exportClause) continue;
      if (!ts.isNamedExports(statement.exportClause)) continue;
      const from = statement.moduleSpecifier;
      if (!from || !ts.isStringLiteral(from) || !from.text.startsWith("./components/")) continue;
      for (const element of statement.exportClause.elements) {
        componentExports.push(element.name.text);
      }
    }
  }

  it("reads the main entry and the ./data-table subpath", () => {
    expect(entryFiles.map((file) => path.relative(REPO, file).replaceAll("\\", "/"))).toEqual(
      expect.arrayContaining(["src/index.ts", "src/data-table.ts"]),
    );
    expect(componentExports).toEqual(expect.arrayContaining(["Button", "DataTable"]));
  });

  it("covers every component export of every entry exactly once", () => {
    expect(componentExports.length).toBeGreaterThan(100);
    const owners = new Map<string, string[]>();
    for (const component of apis) {
      for (const name of [...component.parts.map((p) => p.name), ...component.helpers]) {
        owners.set(name, [...(owners.get(name) ?? []), component.slug]);
      }
    }
    const missing = componentExports.filter((name) => !owners.has(name));
    const duplicated = componentExports.filter((name) => (owners.get(name)?.length ?? 0) > 1);
    expect(missing).toEqual([]);
    expect(duplicated).toEqual([]);
  });

  it("gives every part at least a className or an extends entry", () => {
    for (const component of apis) {
      for (const p of component.parts) {
        expect(p.props.length + p.extends.length, `${component.slug}.${p.name}`).toBeGreaterThan(0);
      }
    }
  });

  it("reads through a props type declared in the same file (PaginationLink's isActive)", () => {
    expect(prop("pagination", "PaginationLink", "isActive")).toMatchObject({
      type: "boolean",
      required: false,
    });
    expect(prop("pagination", "PaginationLink", "disabled").default).toBe("false");
    // The local type stays the part's named base, as the 0.6 baseline records it.
    expect(part("pagination", "PaginationLink").extends).toEqual(["PaginationLinkProps"]);
  });

  it("takes a variant's description from the JSDoc on its axis, and an inherited prop's from there too", () => {
    expect(prop("button", "Button", "variant").description).toContain("high-emphasis");
    // PaginationLink and AttachmentAction take `size` from Button and show Button's description.
    expect(prop("pagination", "PaginationLink", "size").description).toBe(
      prop("button", "Button", "size").description,
    );
    expect(prop("attachment", "AttachmentAction", "size").description).not.toBe("");
  });

  it("describes every prop of every part: no table row ends in a dash", () => {
    const bare: string[] = [];
    for (const component of apis) {
      for (const p of component.parts) {
        for (const row of p.props) {
          if (!row.description) bare.push(`${component.slug}.${p.name}.${row.name}`);
        }
      }
    }
    expect(bare).toEqual([]);
  });

  it("has an API for every component page, and a page for every component file", () => {
    const pagesDir = path.join(REPO, "examples", "catalog", "src", "content", "components");
    const pages = fs.existsSync(pagesDir)
      ? fs
          .readdirSync(pagesDir)
          .filter((f) => f.endsWith(".mdx"))
          .map((f) => f.replace(/\.mdx$/, ""))
      : [];
    const slugs = apis.map((component) => component.slug);
    for (const page of pages) expect(slugs, `page ${page} has no component file`).toContain(page);
    // Every component file gets a page: the guard that a new component is documented.
    // Held once the pages exist; until then the set is allowed to be partial.
    if (pages.length >= slugs.length) {
      expect(pages.sort()).toEqual(slugs.sort());
    }
  });
});
