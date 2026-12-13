/**
 * The props of every part, as a surface to diff between two releases.
 *
 * `scripts/public-api.ts` proves no export disappeared. This proves no export
 * changed under a consumer: for each part, the props it declares (name, type,
 * required, default), the values of each `cva` variant, what it `extends`, and
 * the `data-slot`s it renders, all read by the docs extractor
 * (`examples/catalog/scripts/extract-api.ts`) from the source. A change is
 * classified, so a review reads only the ones that can break a caller:
 *
 * - `added`: a new part, prop, variant value, slot or extended type.
 * - `widened`: a type that accepts everything the old one did, or a prop that
 *   became optional.
 * - `behaviour`: a default or a `data-slot` that changed or went. Nothing fails
 *   to compile, but a screen or a selector may notice.
 * - `breaking`: a part, prop, variant or extended type that went, a prop that
 *   became required or a type that is not a superset of the old one.
 *
 *     node scripts/props-compat.ts --out <file>                # write the surface
 *     node scripts/props-compat.ts --ref v0.6.0 --out <file>   # write it for a git ref
 *     node scripts/props-compat.ts --against v0.6.0            # diff the working tree against a ref
 *
 * `docs/architecture/props-0.6.json` is the 0.6 baseline, written with
 * `--ref v0.6.0` and then formatted with `pnpm exec prettier --write`. `--against` also compares the props a part inherits (every
 * prop the checker resolves, not only the ones declared), which is too large to
 * commit as a baseline but is the proof that an `Omit<…>` or a widened base type
 * moved nothing.
 *
 * Runs under Node's type stripping, so only erasable syntax is used here.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

import { extractAll } from "../examples/catalog/scripts/extract-api.ts";

export interface PropSurface {
  type: string;
  required: boolean;
  default: string;
}

export interface PartSurface {
  /** The component file the part lives in, without extension. */
  component: string;
  props: Record<string, PropSurface>;
  variants: Record<string, { values: string[]; default: string }>;
  extends: string[];
  dataSlots: string[];
}

export interface PropsSurface {
  package: string;
  version: string;
  parts: Record<string, PartSurface>;
}

export type ChangeKind = "added" | "widened" | "behaviour" | "breaking";

export interface PropChange {
  kind: ChangeKind;
  part: string;
  /** The prop, variant axis or slot the change is about; absent for a whole part. */
  member?: string;
  what: string;
}

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const byName = <T>(entries: [string, T][]): Record<string, T> =>
  Object.fromEntries(entries.sort(([a], [b]) => a.localeCompare(b, "en")));

/** The surface of `repo`'s working tree: the docs extractor's output, reduced to what a caller sees. */
export function readPropsSurface(repo: string = REPO): PropsSurface {
  const manifest = JSON.parse(fs.readFileSync(path.join(repo, "package.json"), "utf8")) as {
    name: string;
    version: string;
  };
  const parts: [string, PartSurface][] = extractAll(repo).flatMap((api) =>
    api.parts.map((part): [string, PartSurface] => [
      part.name,
      {
        component: api.slug,
        props: byName(
          part.props.map((prop) => [
            prop.name,
            { type: prop.type, required: prop.required, default: prop.default },
          ]),
        ),
        variants: byName(
          part.variants.map((variant) => [
            variant.name,
            { values: variant.values, default: variant.default },
          ]),
        ),
        extends: part.extends,
        // What the source writes, rendered or not: a root's slot is still part of its surface.
        dataSlots: [...part.dataSlots, ...part.virtualSlots],
      },
    ]),
  );
  return { package: manifest.name, version: manifest.version, parts: byName(parts) };
}

/** Splits a union at its top level: `"a" | Array<"b" | "c">` is two members. */
export function unionMembers(type: string): string[] {
  return splitTopLevel(type, "|");
}

/** Splits an intersection at its top level: `A & (B | C)` is two members. */
export function intersectionMembers(type: string): string[] {
  return splitTopLevel(type, "&");
}

/** One type without the whitespace runs and the parentheses that wrap all of it. */
function normalise(type: string): string {
  let out = type.trim().replace(/\s+/g, " ");
  while (out.startsWith("(") && closesAtEnd(out)) out = out.slice(1, -1).trim();
  return out;
}

/** True when the `(` at the start of `type` is closed by its last character. */
function closesAtEnd(type: string): boolean {
  let depth = 0;
  let quote = "";
  for (let i = 0; i < type.length; i++) {
    const char = type[i]!;
    if (quote) {
      if (char === quote && type[i - 1] !== "\\") quote = "";
    } else if (char === '"' || char === "'" || char === "`") quote = char;
    else if ("([{<".includes(char)) depth++;
    else if (")]}>".includes(char) && !(char === ">" && type[i - 1] === "=")) {
      depth--;
      if (depth === 0) return i === type.length - 1;
    }
  }
  return false;
}

function splitTopLevel(type: string, separator: "|" | "&"): string[] {
  const members: string[] = [];
  let depth = 0;
  let quote = "";
  let start = 0;
  for (let i = 0; i < type.length; i++) {
    const char = type[i]!;
    if (quote) {
      if (char === quote && type[i - 1] !== "\\") quote = "";
    } else if (char === '"' || char === "'" || char === "`") quote = char;
    else if ("([{<".includes(char)) depth++;
    else if (")]}>".includes(char) && !(char === ">" && type[i - 1] === "=")) depth--;
    else if (char === separator && depth === 0) {
      members.push(type.slice(start, i).trim());
      start = i + 1;
    }
  }
  members.push(type.slice(start).trim());
  return members.filter(Boolean);
}

/**
 * True when every member of `before` is still a member of `after`. A member
 * that is an intersection `A & B` is also kept by a member of `after` made of
 * some of its parts (`B`, or `A & B` minus one): whatever is assignable to
 * `A & B` is assignable to `B`. Anything else is not a widening.
 */
export function isWidened(before: string, after: string): boolean {
  const now = unionMembers(after);
  const exact = new Set(now);
  return unionMembers(before).every((member) => {
    if (exact.has(member)) return true;
    const parts = new Set(intersectionMembers(normalise(member)).map(normalise));
    if (parts.size < 2) return false;
    return now.some((candidate) =>
      intersectionMembers(normalise(candidate))
        .map(normalise)
        .every((part) => parts.has(part)),
    );
  });
}

/**
 * True when two types are the same union written in a different order. The
 * checker prints a union in the order it interned the members, which moves
 * with unrelated edits (`align`'s `"center" | "start" | "end"`), so an order is
 * not a change.
 */
export function sameMembers(before: string, after: string): boolean {
  const a = new Set(unionMembers(before));
  const b = new Set(unionMembers(after));
  return a.size === b.size && [...a].every((member) => b.has(member));
}

/**
 * `Omit<Base, "a" | "b">` as its base and omitted keys; any other type is its own base. Prettier
 * breaks a long key list over lines with a leading `|`, which the source text keeps.
 */
function parseBase(type: string): { base: string; omitted: string[] } {
  const match = /^Omit<\s*(.+),\s*\|?\s*((?:"[^"]*"(?:\s*\|\s*)?)+)\s*>$/.exec(type);
  if (!match) return { base: type, omitted: [] };
  return {
    base: match[1]!.trim(),
    omitted: [...match[2]!.matchAll(/"([^"]*)"/g)].map((m) => m[1]!),
  };
}

/**
 * True when `after` is `before` with more keys omitted, every added key being
 * a prop the part now declares itself. The part still takes that prop, typed by
 * its own declaration, which the prop diff holds to the usual rules; only the
 * base's version of it is gone (Snippet's `onCopy`). Omitting a key the part
 * does not declare removes a prop, and so does not qualify.
 */
function redeclares(before: string, after: string, now: PartSurface): boolean {
  const was = parseBase(before);
  const is = parseBase(after);
  return (
    was.base === is.base &&
    was.omitted.every((key) => is.omitted.includes(key)) &&
    is.omitted.filter((key) => !was.omitted.includes(key)).every((key) => key in now.props)
  );
}

function keepsBase(type: string, now: PartSurface): boolean {
  return now.extends.includes(type) || now.extends.some((t) => redeclares(type, t, now));
}

/** Every change from `before` to `after`, classified. Nothing here is a pass or fail on its own. */
export function diffPropsSurface(before: PropsSurface, after: PropsSurface): PropChange[] {
  const changes: PropChange[] = [];
  const add = (kind: ChangeKind, part: string, member: string | undefined, what: string) =>
    changes.push({ kind, part, member, what });

  for (const [name, old] of Object.entries(before.parts)) {
    const now = after.parts[name];
    if (!now) {
      add("breaking", name, undefined, "part removed");
      continue;
    }
    for (const [prop, was] of Object.entries(old.props)) {
      const is = now.props[prop];
      if (!is) {
        add("breaking", name, prop, `prop removed (was \`${was.type}\`)`);
        continue;
      }
      if (was.type !== is.type && !sameMembers(was.type, is.type)) {
        add(
          isWidened(was.type, is.type) ? "widened" : "breaking",
          name,
          prop,
          `type \`${was.type}\` is now \`${is.type}\``,
        );
      }
      if (!was.required && is.required)
        add("breaking", name, prop, "optional prop is now required");
      if (was.required && !is.required) add("widened", name, prop, "required prop is now optional");
      if (was.default !== is.default) {
        add(
          "behaviour",
          name,
          prop,
          `default \`${was.default || "none"}\` is now \`${is.default || "none"}\``,
        );
      }
    }
    for (const [prop, is] of Object.entries(now.props)) {
      if (old.props[prop]) continue;
      add(
        is.required ? "breaking" : "added",
        name,
        prop,
        `${is.required ? "required " : ""}prop added (\`${is.type}\`)`,
      );
    }
    for (const [axis, was] of Object.entries(old.variants)) {
      const is = now.variants[axis];
      if (!is) {
        add("breaking", name, axis, "variant removed");
        continue;
      }
      for (const value of was.values.filter((v) => !is.values.includes(v))) {
        add("breaking", name, axis, `variant value \`${value}\` removed`);
      }
      for (const value of is.values.filter((v) => !was.values.includes(v))) {
        add("added", name, axis, `variant value \`${value}\` added`);
      }
      if (was.default !== is.default) {
        add("behaviour", name, axis, `default \`${was.default}\` is now \`${is.default}\``);
      }
    }
    for (const axis of Object.keys(now.variants)) {
      if (!old.variants[axis]) add("added", name, axis, "variant added");
    }
    for (const type of old.extends.filter((t) => !keepsBase(t, now))) {
      add("breaking", name, undefined, `no longer extends \`${type}\``);
    }
    for (const type of now.extends.filter(
      (t) => !old.extends.includes(t) && !old.extends.some((o) => redeclares(o, t, now)),
    )) {
      add("added", name, undefined, `now extends \`${type}\``);
    }
    for (const slot of old.dataSlots.filter((s) => !now.dataSlots.includes(s))) {
      add("behaviour", name, slot, "data-slot no longer rendered");
    }
    for (const slot of now.dataSlots.filter((s) => !old.dataSlots.includes(s))) {
      add("added", name, slot, "data-slot rendered");
    }
  }
  for (const name of Object.keys(after.parts)) {
    if (!before.parts[name]) add("added", name, undefined, "part added");
  }
  return changes;
}

/**
 * The object literals an intersection only restates: `A & { sideOffset?: number }`
 * where `A` already has an optional `sideOffset` of that very type. Such a
 * member adds no constraint, it only gives the prop a place for its JSDoc
 * (`TooltipContent` does it for `sideOffset`), so the type means what it meant
 * before and its text should too. A literal that adds a prop, or retypes or
 * requires one, is not redundant and stays.
 */
function restatedMembers(
  type: ts.Type,
  checker: ts.TypeChecker,
): { whole: ts.Type; kept: ts.Type[] }[] {
  if (type.isUnion()) return type.types.flatMap((member) => restatedMembers(member, checker));
  if (!type.isIntersection()) return [];
  const members = type.types;
  const restated = (member: ts.Type, at: number): boolean => {
    const props = checker.getPropertiesOfType(member);
    if (!(member.flags & ts.TypeFlags.Object) || props.length === 0) return false;
    if (!((member as ts.ObjectType).objectFlags & ts.ObjectFlags.Anonymous)) return false;
    return props.every((prop) => {
      if (!(prop.flags & ts.SymbolFlags.Optional)) return false;
      const declared = checker.getTypeOfSymbol(prop);
      return members.some((other, i) => {
        const twin = i === at ? undefined : checker.getPropertyOfType(other, prop.name);
        return (
          twin !== undefined &&
          (twin.flags & ts.SymbolFlags.Optional) !== 0 &&
          checker.getTypeOfSymbol(twin) === declared
        );
      });
    });
  };
  const kept = members.filter((member, at) => !restated(member, at));
  return kept.length === members.length || kept.length === 0 ? [] : [{ whole: type, kept }];
}

/** A type as text, without the object literals an intersection in it only restates. */
function typeText(type: ts.Type, checker: ts.TypeChecker, node: ts.Node): string {
  const print = (t: ts.Type) => checker.typeToString(t, node, ts.TypeFormatFlags.NoTruncation);
  let text = print(type);
  for (const { whole, kept } of restatedMembers(type, checker)) {
    const was = print(whole);
    const now = kept.map(print).join(" & ");
    // An intersection that is down to one member loses the parentheses that set it off in a union.
    text =
      kept.length === 1 ? text.replace(`(${was})`, now).replace(was, now) : text.replace(was, now);
  }
  return text;
}

/**
 * Every prop the checker resolves on each exported component's props, inherited
 * ones included, as `?type` (optional) or `!type` (required). A component
 * that takes no props is left out.
 */
export function readInheritedProps(repo: string = REPO): Record<string, Record<string, string>> {
  const parsed = ts.getParsedCommandLineOfConfigFile(
    path.join(repo, "tsconfig.json"),
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic(diagnostic) {
        throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
      },
    },
  );
  if (!parsed) throw new Error("Could not read tsconfig.json");
  const index = path.join(repo, "src", "index.ts");
  const program = ts.createProgram([index], { ...parsed.options, noEmit: true });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(index);
  const moduleSymbol = source && checker.getSymbolAtLocation(source);
  if (!moduleSymbol) throw new Error("No module symbol for src/index.ts");
  const out: Record<string, Record<string, string>> = {};
  for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
    if (!/^[A-Z]/.test(symbol.name)) continue;
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const declaration = target.valueDeclaration;
    if (!declaration) continue;
    const signature = checker.getTypeOfSymbolAtLocation(target, declaration).getCallSignatures()[0];
    const param = signature?.parameters[0];
    if (!param) continue;
    const props: [string, string][] = checker
      .getPropertiesOfType(checker.getTypeOfSymbolAtLocation(param, declaration))
      .map((prop) => [
        prop.name,
        (prop.flags & ts.SymbolFlags.Optional ? "?" : "!") +
          typeText(checker.getTypeOfSymbolAtLocation(prop, declaration), checker, declaration),
      ]);
    out[symbol.name] = byName(props);
  }
  return byName(Object.entries(out));
}

/** The inherited-prop diff, in the same vocabulary as `diffPropsSurface`. */
export function diffInheritedProps(
  before: Record<string, Record<string, string>>,
  after: Record<string, Record<string, string>>,
): PropChange[] {
  const changes: PropChange[] = [];
  for (const [part, props] of Object.entries(before)) {
    const now = after[part];
    if (!now) {
      changes.push({ kind: "breaking", part, what: "component removed" });
      continue;
    }
    for (const [prop, was] of Object.entries(props)) {
      const is = now[prop];
      if (is === undefined) {
        changes.push({ kind: "breaking", part, member: prop, what: "prop removed" });
      } else if (is !== was && !(is[0] === was[0] && sameMembers(was.slice(1), is.slice(1)))) {
        const narrowed = was[0] === "?" && is[0] === "!";
        changes.push({
          kind: narrowed || !isWidened(was.slice(1), is.slice(1)) ? "breaking" : "widened",
          part,
          member: prop,
          what: `\`${was}\` is now \`${is}\``,
        });
      }
    }
  }
  return changes;
}

/** `part.member` for a change, the name a migration guide uses to list it. */
export function changeName(change: PropChange): string {
  return change.member ? `${change.part}.${change.member}` : change.part;
}

/** The working-tree surface of `ref`, extracted from `git archive` into a temporary directory. */
function withRef<T>(ref: string, read: (repo: string) => T): T {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-core-ref-"));
  try {
    const archive = execFileSync(
      "git",
      ["archive", "--format=tar", ref, "src", "tsconfig.json", "package.json"],
      { cwd: REPO, maxBuffer: 256 * 1024 * 1024 },
    );
    execFileSync("tar", ["-x", "-C", dir], { input: archive });
    fs.symlinkSync(path.join(REPO, "node_modules"), path.join(dir, "node_modules"), "junction");
    return read(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  const flag = (name: string) => {
    const at = process.argv.indexOf(name);
    return at === -1 ? undefined : process.argv[at + 1];
  };
  const against = flag("--against");
  if (against) {
    const surfaces = withRef(against, (repo) => ({
      declared: readPropsSurface(repo),
      inherited: readInheritedProps(repo),
    }));
    const changes = [
      ...diffPropsSurface(surfaces.declared, readPropsSurface()),
      ...diffInheritedProps(surfaces.inherited, readInheritedProps()),
    ];
    for (const kind of ["breaking", "behaviour", "widened", "added"] as const) {
      const list = changes.filter((change) => change.kind === kind);
      console.log(`${kind}: ${list.length}`);
      for (const change of list) console.log(`  ${changeName(change)}: ${change.what}`);
    }
    process.exitCode = changes.some((change) => change.kind === "breaking") ? 1 : 0;
  } else {
    const ref = flag("--ref");
    const json =
      JSON.stringify(ref ? withRef(ref, readPropsSurface) : readPropsSurface(), null, 2) + "\n";
    const out = flag("--out");
    if (out) fs.writeFileSync(out, json);
    else process.stdout.write(json);
  }
}
