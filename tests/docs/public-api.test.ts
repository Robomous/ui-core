// @vitest-environment node
/**
 * `scripts/public-api.ts` reads the package's public surface from its entry
 * points; `docs/architecture/public-api-0.6.json` is the 0.6 baseline it wrote.
 * These tests hold what the reader finds against names known to be exported,
 * and hold the baseline to the current surface: a 0.6 export that disappears
 * from `src/index.ts` fails here, so removing one is a decision, not an
 * accident: the maintainer approves it, `APPROVED_REMOVALS` names it and the
 * migration guide says how to move off it.
 */
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  APPROVED_REMOVALS,
  missingExports,
  readPublicApi,
  type PublicApi,
} from "../../scripts/public-api";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const api = readPublicApi(REPO);
const baseline = JSON.parse(
  fs.readFileSync(path.join(REPO, "docs", "architecture", "public-api-0.6.json"), "utf8"),
) as PublicApi;

function entry(name: string) {
  return api.entries["."].find((candidate) => candidate.name === name);
}

describe("public-api: reading the entry points", () => {
  it("finds a component as a value, with the file it is declared in", () => {
    expect(entry("Button")).toEqual({
      name: "Button",
      kind: "value",
      from: "src/components/button.tsx",
    });
  });

  it("finds a type-only export as a type", () => {
    expect(entry("CodeBlockVariant")).toEqual({
      name: "CodeBlockVariant",
      kind: "type",
      from: "src/components/code-block.tsx",
    });
  });

  it("names the package a re-export comes from", () => {
    expect(entry("toast")?.from).toBe("sonner");
  });

  // 0.7 (#290): `cn` is ours, the upstream merger taught the role radii; still a value.
  it("finds cn as a value declared in src/lib/utils.ts", () => {
    expect(entry("cn")).toEqual({ name: "cn", kind: "value", from: "src/lib/utils.ts" });
  });

  it("lists names in a stable order", () => {
    const names = api.entries["."].map((candidate) => candidate.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
  });

  it("exports DataTable from the main entry, its column helper and its types with it", () => {
    expect(entry("DataTable")).toEqual({
      name: "DataTable",
      kind: "value",
      from: "src/components/data-table.tsx",
    });
    expect(entry("createDataTableColumnHelper")?.kind).toBe("value");
    expect(entry("DataTableColumnDef")?.kind).toBe("type");
    // No subpath of its own any more (0.7, #290): one entry, read name by name.
    expect(Object.keys(api.entries)).toEqual([".", "./icons", "./styles.css"]);
  });

  it("records ./icons as the lucide re-export, not name by name", () => {
    expect(api.entries["./icons"].reexports).toBe("lucide-react");
    expect(api.entries["./icons"].exportCount).toBeGreaterThan(1000);
  });
});

describe("public-api: the 0.6 baseline", () => {
  it("still exports every name 0.6 exported, as the same kind, but the approved removals", () => {
    const missing = baseline.entries["."]
      .filter((old) => !APPROVED_REMOVALS.includes(old.name))
      .filter((old) => {
        const now = entry(old.name);
        return !now || now.kind !== old.kind;
      });
    expect(missing).toEqual([]);
  });

  it("removes only names 0.6 exported, removes each of them, and names each in the migration guide", () => {
    const migration = fs.readFileSync(path.join(REPO, "docs", "MIGRATION-0.7.md"), "utf8");
    const old = new Set(baseline.entries["."].map((candidate) => candidate.name));
    for (const name of APPROVED_REMOVALS) {
      expect(old.has(name), `${name} was a 0.6 export`).toBe(true);
      expect(entry(name), `${name} is still exported`).toBeUndefined();
      expect(migration, `docs/MIGRATION-0.7.md names ${name}`).toContain(`\`${name}\``);
    }
  });

  it("reports a removed export, and an export that changed kind, by name", () => {
    const old = [
      { name: "Button", kind: "value" as const },
      { name: "FilterValues", kind: "type" as const },
      { name: "Gone", kind: "value" as const },
    ];
    expect(missingExports(old, old)).toEqual([]);
    expect(
      missingExports(old, [
        { name: "Button", kind: "type" },
        { name: "FilterValues", kind: "type" },
        { name: "Extra", kind: "value" },
      ]),
    ).toEqual(["Button (was a value, is a type)", "Gone (value)"]);
  });

  it("keeps the stylesheet export where 0.6 had it", () => {
    expect(api.entries["./styles.css"]).toBe(baseline.entries["./styles.css"]);
  });
});
