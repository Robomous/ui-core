// @vitest-environment node
/**
 * `scripts/props-compat.ts` reads the props of every part from the docs
 * extractor and classifies what changed between two releases;
 * `docs/architecture/props-0.6.json` is the 0.6 side. These tests hold the
 * classification against synthetic surfaces, and hold the working tree to the
 * baseline: a prop that went, became required or narrowed, or a default that
 * moved, must be named in `docs/MIGRATION-0.7.md` before it can ship.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  changeName,
  diffInheritedProps,
  diffPropsSurface,
  isWidened,
  readInheritedProps,
  readPropsSurface,
  unionMembers,
  type PartSurface,
  type PropsSurface,
} from "../../scripts/props-compat";
import { APPROVED_REMOVALS } from "../../scripts/public-api";

const REPO = path.resolve(import.meta.dirname, "..", "..");

function part(overrides: Partial<PartSurface> = {}): PartSurface {
  return {
    component: "thing",
    props: { size: { type: '"sm" | "md"', required: false, default: '"md"' } },
    variants: { size: { values: ["sm", "md"], default: "md" } },
    extends: ['React.ComponentProps<"div">'],
    dataSlots: ["thing"],
    ...overrides,
  };
}

function surface(thing: PartSurface | null = part()): PropsSurface {
  return { package: "x", version: "1.0.0", parts: thing ? { Thing: thing } : {} };
}

function kinds(before: PropsSurface, after: PropsSurface) {
  return diffPropsSurface(before, after).map((c) => `${c.kind}: ${changeName(c)}`);
}

describe("props-compat: reading a type", () => {
  it("splits a union at its top level only", () => {
    expect(unionMembers('"a" | Array<"b" | "c"> | (() => void | null)')).toEqual([
      '"a"',
      'Array<"b" | "c">',
      "(() => void | null)",
    ]);
    expect(unionMembers("string")).toEqual(["string"]);
  });

  it("calls a type wider when it keeps every old member", () => {
    expect(isWidened('"a" | "b"', '"a" | "b" | "c"')).toBe(true);
    expect(isWidened("string", "string | undefined")).toBe(true);
    expect(isWidened('"a" | "b"', '"a"')).toBe(false);
    expect(isWidened("string", "number")).toBe(false);
  });

  it("calls an intersection that becomes one of its members wider, and nothing looser", () => {
    const handler = "React.ClipboardEventHandler<HTMLDivElement>";
    // Snippet's onCopy: whatever was assignable to `A & B` is assignable to `B`.
    expect(isWidened("A & B", "B")).toBe(true);
    expect(
      isWidened(
        `(${handler} & ((text: string) => void)) | undefined`,
        "((text: string) => void) | undefined",
      ),
    ).toBe(true);
    expect(isWidened("A & B & C", "A & C")).toBe(true);
    expect(isWidened("A & B", "C")).toBe(false);
    expect(isWidened("A & B", "B & C")).toBe(false);
    // The reverse is a narrowing: `B` is not assignable to `A & B`.
    expect(isWidened("B", "A & B")).toBe(false);
    expect(isWidened("A | B", "A & B")).toBe(false);
  });
});

describe("props-compat: classifying a change", () => {
  it("finds nothing when nothing changed", () => {
    expect(diffPropsSurface(surface(), surface())).toEqual([]);
  });

  it("calls a removed part, prop, variant value and variant axis breaking", () => {
    expect(kinds(surface(), surface(null))).toEqual(["breaking: Thing"]);
    expect(kinds(surface(), surface(part({ props: {} })))).toEqual(["breaking: Thing.size"]);
    expect(
      kinds(surface(), surface(part({ variants: { size: { values: ["md"], default: "md" } } }))),
    ).toEqual(["breaking: Thing.size"]);
    expect(kinds(surface(), surface(part({ variants: {} })))).toEqual(["breaking: Thing.size"]);
  });

  it("calls a narrowed type, a newly required prop and a removed base type breaking", () => {
    const narrowed = part({
      props: { size: { type: '"sm"', required: false, default: '"md"' } },
    });
    expect(kinds(surface(), surface(narrowed))).toEqual(["breaking: Thing.size"]);
    const required = part({
      props: { size: { type: '"sm" | "md"', required: true, default: '"md"' } },
    });
    expect(kinds(surface(), surface(required))).toEqual(["breaking: Thing.size"]);
    expect(kinds(surface(), surface(part({ extends: [] })))).toEqual(["breaking: Thing"]);
  });

  describe("a base that omits more keys", () => {
    const omit = (base: string, keys: string) => `Omit<React.ComponentProps<"${base}">, ${keys}>`;
    const before = surface(part({ extends: [omit("div", '"children"')] }));
    const onCopy = { type: "(text: string) => void", required: false, default: "" };
    const breaking = (after: PropsSurface) =>
      kinds(before, after).filter((change) => change.startsWith("breaking"));

    it("is not breaking when every added key is a prop the part now declares (Snippet's onCopy)", () => {
      const after = part({
        extends: [omit("div", '"children" | "onCopy"')],
        props: { ...part().props, onCopy },
      });
      // The base's onCopy is replaced by the part's own, which the prop diff judges.
      expect(kinds(before, surface(after))).toEqual(["added: Thing.onCopy"]);
    });

    it("reads a key list Prettier broke over lines (Drawer's snap points)", () => {
      const after = part({
        extends: [`Omit< React.ComponentProps<"div">, | "children" | "onCopy" >`],
        props: { ...part().props, onCopy },
      });
      expect(kinds(before, surface(after))).toEqual(["added: Thing.onCopy"]);
    });

    it("is breaking when an added key is a prop the part does not declare", () => {
      const after = part({ extends: [omit("div", '"children" | "onCopy"')] });
      expect(breaking(surface(after))).toEqual(["breaking: Thing"]);
    });

    it("is breaking when the base type itself changed", () => {
      const after = part({
        extends: [omit("span", '"children" | "onCopy"')],
        props: { ...part().props, onCopy },
      });
      expect(breaking(surface(after))).toEqual(["breaking: Thing"]);
    });
  });

  it("calls a widened type, an optional prop and new members additive", () => {
    const wider = part({
      props: {
        size: { type: '"sm" | "md" | "lg"', required: false, default: '"md"' },
        label: { type: "string", required: false, default: "" },
      },
      variants: { size: { values: ["sm", "md", "lg"], default: "md" } },
      dataSlots: ["thing", "thing-part"],
    });
    expect(kinds(surface(), surface(wider)).sort()).toEqual([
      "added: Thing.label",
      "added: Thing.size",
      "added: Thing.thing-part",
      "widened: Thing.size",
    ]);
    expect(
      kinds(surface(), { ...surface(), parts: { ...surface().parts, Other: part() } }),
    ).toEqual(["added: Other"]);
  });

  it("calls a new required prop breaking, and a moved default or dropped slot a behaviour change", () => {
    const required = part({
      props: {
        size: { type: '"sm" | "md"', required: false, default: '"md"' },
        label: { type: "string", required: true, default: "" },
      },
    });
    expect(kinds(surface(), surface(required))).toEqual(["breaking: Thing.label"]);

    const moved = part({
      props: { size: { type: '"sm" | "md"', required: false, default: '"sm"' } },
      variants: { size: { values: ["sm", "md"], default: "sm" } },
      dataSlots: [],
    });
    expect(kinds(surface(), surface(moved))).toEqual([
      "behaviour: Thing.size",
      "behaviour: Thing.size",
      "behaviour: Thing.thing",
    ]);
  });

  it("holds inherited props to the same rules", () => {
    const before = { Thing: { id: "?string", title: "?string" } };
    const after = { Thing: { id: "!string", title: "?string | number", extra: "?string" } };
    expect(diffInheritedProps(before, after).map((c) => `${c.kind}: ${changeName(c)}`)).toEqual([
      "breaking: Thing.id",
      "widened: Thing.title",
    ]);
    expect(diffInheritedProps(before, { Thing: { id: "?string" } }).map(changeName)).toEqual([
      "Thing.title",
    ]);
  });
});

describe("props-compat: noise that is not a change", () => {
  it("does not report a union written in another order, and still reports a narrowed one", () => {
    const align = (type: string) => ({
      props: { align: { type, required: false, default: "" } },
    });
    const was = surface(part(align('"center" | "start" | "end"')));
    expect(kinds(was, surface(part(align('"start" | "center" | "end"'))))).toEqual([]);
    expect(kinds(was, surface(part(align('"start" | "center"'))))).toEqual([
      "breaking: Thing.align",
    ]);
    const inherited = (before: string, after: string) =>
      diffInheritedProps({ Thing: { a: before } }, { Thing: { a: after } }).map((c) => c.kind);
    expect(inherited('?"x" | "y"', '?"y" | "x"')).toEqual([]);
    expect(inherited('?"x" | "y"', '?"y"')).toEqual(["breaking"]);
    // The optional marker is not a member: becoming required is still a narrowing.
    expect(inherited('?"x" | "y"', '!"y" | "x"')).toEqual(["breaking"]);
  });

  describe("an intersection that restates an optional prop its base already has", () => {
    // Once a component writes a prop in an intersection to document it (TooltipContent's
    // `sideOffset`), the checker prints `Base & { sideOffset?: number }` for a prop typed by
    // that component, which is no narrowing of what `Base` alone accepted. A literal that
    // constrains something still is one.
    const tip = (literal: string): string => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-core-restated-"));
      try {
        fs.mkdirSync(path.join(dir, "src"));
        fs.writeFileSync(
          path.join(dir, "tsconfig.json"),
          JSON.stringify({
            compilerOptions: { strict: true, target: "ES2022", module: "ESNext", noEmit: true },
            include: ["src"],
          }),
        );
        fs.writeFileSync(
          path.join(dir, "src", "index.ts"),
          "type Base = { sideOffset?: number; side?: string };\n" +
            `export function Thing(props: { tip?: string | (Base & ${literal}) }) { return props; }\n`,
        );
        return readInheritedProps(dir).Thing!.tip!;
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    };

    it("prints the type as it read before the restatement", () => {
      expect(tip("{ sideOffset?: number }")).toBe("?string | Base | undefined");
      expect(
        diffInheritedProps(
          { Thing: { tip: "?string | Base | undefined" } },
          { Thing: { tip: tip("{ sideOffset?: number }") } },
        ),
      ).toEqual([]);
    });

    it("keeps a literal that adds a prop, retypes one or makes one required", () => {
      expect(tip("{ extra?: number }")).toContain("extra?: number");
      expect(tip("{ sideOffset?: string }")).toContain("sideOffset?: string");
      expect(tip("{ sideOffset: number }")).toContain("sideOffset: number");
      expect(
        diffInheritedProps(
          { Thing: { tip: "?string | Base | undefined" } },
          { Thing: { tip: tip("{ sideOffset: number }") } },
        ).map((c) => c.kind),
      ).toEqual(["breaking"]);
    });
  });
});

describe("props-compat: the 0.6 baseline", () => {
  const baseline = JSON.parse(
    fs.readFileSync(path.join(REPO, "docs", "architecture", "props-0.6.json"), "utf8"),
  ) as PropsSurface;
  const changes = diffPropsSurface(baseline, readPropsSurface(REPO));
  const migration = fs.readFileSync(path.join(REPO, "docs", "MIGRATION-0.7.md"), "utf8");

  it("is the 0.6 surface, with every part the 0.6 entry point exported", () => {
    expect(baseline.version).toBe("0.6.0");
    expect(Object.keys(baseline.parts)).toContain("Button");
    expect(Object.keys(baseline.parts).length).toBeGreaterThan(200);
  });

  it("keeps every 0.6 part, prop, variant value and base type, or says so in the migration guide", () => {
    const unlisted = changes
      .filter((change) => change.kind === "breaking" || change.kind === "behaviour")
      .filter((change) => !migration.includes(`\`${changeName(change)}\``))
      .map((change) => `${change.kind}: ${changeName(change)} ${change.what}`);
    expect(
      unlisted,
      "name each one in docs/MIGRATION-0.7.md as `Part.member`, with the edit it needs",
    ).toEqual([]);
  });

  it("changes existing parts only by adding to them, but the approved removals", () => {
    // 0.7.0's one approved break is Table's twelve parts, gone with the component (#290, PR
    // #295: DataTable replaces Table). `APPROVED_REMOVALS` lists them; each is named in the
    // guide. Anything else breaking fails here.
    const breaking = changes.filter((change) => change.kind === "breaking");
    expect(breaking.filter((change) => !APPROVED_REMOVALS.includes(changeName(change)))).toEqual(
      [],
    );
    // And the removals are whole parts, nothing narrower.
    expect(breaking.map(changeName).sort()).toEqual([...APPROVED_REMOVALS].sort());
  });
});
