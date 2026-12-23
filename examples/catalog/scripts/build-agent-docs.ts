/**
 * Agent-readable documentation: an `llms.txt` index and one Markdown reference
 * per component, generated from the sources the docs site already has, so
 * there is no second documentation system to keep in step.
 *
 * Each `components/<slug>.md` puts together:
 * - from the component manifest (`build-manifest.ts`): the summary, category,
 *   import line, anatomy with `data-slot`s, props, variants, controlled and
 *   uncontrolled props, foundation, composition, related components, and the
 *   authored when-to-use guidance ("Not documented yet." until it is written);
 * - from the page (`src/content/components/<slug>.mdx`): its prose, turned into
 *   plain Markdown. A live demo becomes the demo file's source, verbatim,
 *   since the file is the code sample the page shows. `Callout` becomes a
 *   quote, `Guidelines` a do/don't list and `Keyboard` a table. Any other JSX
 *   outside a code fence stops the build: it would otherwise reach an agent as
 *   noise.
 *
 * `llms.txt` (https://llmstxt.org) lists every reference by category, plus the
 * design rules, the agent instructions, the ADRs and the manifest.
 *
 * Output: `docs/generated/llms.txt` and `docs/generated/components/*.md`,
 * committed and deterministic. `--check` writes nothing and fails when any of
 * them is stale; `pnpm docs:check` runs it. The docs site serves both
 * (`src/pages/llms.txt.ts`, `src/pages/components/[slug].md.ts`).
 *
 *     node scripts/build-agent-docs.ts           # write
 *     node scripts/build-agent-docs.ts --check   # fail if stale
 *
 * Runs under Node's type stripping, so only erasable syntax is used here.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

import { GROUPS } from "../src/lib/groups.ts";
import { buildManifest, type Manifest, type ManifestEntry } from "./build-manifest.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..", "..");
export const AGENT_DOCS_DIR = path.join("docs", "generated");
const NOT_DOCUMENTED = "Not documented yet.";

/** Every generated file, keyed by its path relative to `docs/generated/`. */
export function buildAgentDocs(
  repo: string = REPO,
  manifest: Manifest = buildManifest(repo),
): Map<string, string> {
  const files = new Map<string, string>();
  files.set("llms.txt", renderLlms(repo, manifest));
  for (const entry of manifest.components) {
    files.set(`components/${entry.slug}.md`, renderReference(repo, manifest, entry));
  }
  return files;
}

// ---------------------------------------------------------------------------
// llms.txt

function renderLlms(repo: string, manifest: Manifest): string {
  const pkg = JSON.parse(fs.readFileSync(path.join(repo, "package.json"), "utf8")) as {
    description: string;
    peerDependencies: Record<string, string>;
    peerDependenciesMeta?: Record<string, { optional?: boolean }>;
  };
  const blob = (file: string) =>
    `https://github.com/Robomous/ui-core/blob/v${manifest.version}/${file}`;
  const optional = (name: string) => pkg.peerDependenciesMeta?.[name]?.optional === true;
  const peers = Object.entries(pkg.peerDependencies)
    .filter(([name]) => !optional(name))
    .map(([name, range]) => `\`${name}\` ${range}`)
    .join(", ");
  // An optional peer is named with the entry that needs it, so an agent installs it only then.
  const optionalPeers = Object.entries(pkg.peerDependencies)
    .filter(([name]) => optional(name))
    .map(([name, range]) => `\`${name}\` ${range}`)
    .join(", ");
  const bySlug = new Map(manifest.components.map((entry) => [entry.slug, entry]));
  const lines = [
    `# ${manifest.package}`,
    "",
    `> ${pkg.description}`,
    "",
    `Version ${manifest.version}. Install with \`pnpm add ${manifest.package}\`; peers: ${peers}.`,
    `Import the stylesheet once (\`import "${manifest.package}/styles.css"\`), components by name`,
    `from \`${manifest.package}\`, and icons from \`${manifest.package}/icons\` (lucide-react).`,
    ...(optionalPeers
      ? [
          `DataTable is imported from \`${manifest.package}/data-table\`, and only that entry needs the`,
          `optional peer ${optionalPeers}; install it when you use DataTable.`,
        ]
      : []),
    "Components paint only with semantic colour roles (`bg-primary`, `text-warning`), never palette",
    "steps or literal colours. Each reference below lists a component's parts, props, variants,",
    "`data-slot`s and state props, read from its source, followed by its documentation and demos.",
    "",
  ];
  for (const [category, slugs] of Object.entries(GROUPS)) {
    lines.push(`## ${category}`, "");
    for (const slug of slugs) {
      const entry = bySlug.get(slug);
      if (!entry) continue;
      lines.push(`- [${entry.authored.title}](components/${slug}.md): ${entry.authored.summary}`);
    }
    lines.push("");
  }
  lines.push(
    "## Design and architecture",
    "",
    `- [Design rules](${blob("docs/DESIGN.md")}): tokens, palette, status, action hierarchy, focus, motion, accessibility, state attributes.`,
    `- [Agent instructions](${blob("AGENTS.md")}): how to build or change a component in this repository.`,
    `- [ADR 0001](${blob("docs/adr/0001-ui-sdk-adoption.md")}): the order in which a component chooses its foundation, and when UI SDK is used.`,
    `- [Contributing](${blob("docs/CONTRIBUTING.md")}): scripts, the docs site, tests, releasing.`,
    "",
    "## Optional",
    "",
    "- [Component manifest](components.manifest.json): every component's contract as JSON, with extracted and authored fields kept apart.",
    "",
  );
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// components/<slug>.md

function renderReference(repo: string, manifest: Manifest, entry: ManifestEntry): string {
  const { extracted, authored } = entry;
  // A component file without its page is a component nobody has documented yet:
  // say which file is missing rather than failing on a read deep inside.
  if (!fs.existsSync(path.join(repo, entry.docsPage))) {
    throw new Error(
      `${entry.source} has no docs page. Add ${entry.docsPage} with its demos ` +
        "(the robomous-component-development skill, step 11), then run `pnpm docs:agents`.",
    );
  }
  const types = new Set(extracted.types);
  const values = extracted.exports.filter((name) => !types.has(name));
  const bySlug = new Map(manifest.components.map((other) => [other.slug, other]));
  const out: string[] = [`# ${authored.title}`, "", `> ${authored.summary}`, "", "```tsx"];
  out.push(importLine(values, entry.import, false));
  if (types.size > 0) out.push(importLine([...types], entry.import, true));
  out.push(
    "```",
    "",
    `- **Category:** ${authored.category}`,
    `- **Built on:** ${authored.builtOn.join(", ") || "native HTML"}`,
    `- **Source:** \`${entry.source}\``,
    `- **Package:** \`${manifest.package}@${manifest.version}\``,
    "",
    "## When to use",
    "",
    authored.whenToUse || NOT_DOCUMENTED,
    "",
    "## When not to use",
    "",
    authored.whenNotToUse || NOT_DOCUMENTED,
    "",
    "## Anatomy",
    "",
    "| Part | `data-slot` | Description |",
    "| --- | --- | --- |",
  );
  for (const part of extracted.parts) {
    const slots = part.dataSlots.map((slot) => `\`${slot}\``).join(", ") || "—";
    // A root, portal or provider that renders no element: its slot is written in the source and
    // never reaches the page, so it is not offered as something to select on.
    const virtual = part.virtualSlots.length
      ? ` Renders no element; ${part.virtualSlots.map((slot) => `\`${slot}\``).join(", ")} is not in the page.`
      : "";
    out.push(
      `| \`${part.name}\` | ${slots} | ${(cell(part.description) + virtual).trim() || "—"} |`,
    );
  }
  if (extracted.helpers.length > 0) {
    out.push("", `Also exported: ${extracted.helpers.map((name) => `\`${name}\``).join(", ")}.`);
  }

  out.push("", "## API", "");
  for (const part of extracted.parts) {
    out.push(`### ${part.name}`, "");
    if (part.extends.length > 0) {
      out.push(
        `Accepts everything ${part.extends.map((base) => `\`${base}\``).join(" & ")} does, plus:`,
        "",
      );
    }
    if (part.props.length === 0) {
      out.push("No props of its own.", "");
      continue;
    }
    out.push("| Prop | Type | Default | Description |", "| --- | --- | --- | --- |");
    for (const prop of part.props) {
      const name = `\`${prop.name}\`${prop.required ? " (required)" : ""}`;
      const fallback = prop.default ? `\`${cell(prop.default)}\`` : "—";
      out.push(
        `| ${name} | \`${cell(prop.type)}\` | ${fallback} | ${cell(prop.description) || "—"} |`,
      );
    }
    out.push("");
  }

  out.push("## Variants", "");
  const variantParts = extracted.parts.filter((part) => part.variants.length > 0);
  if (variantParts.length === 0) out.push("None.", "");
  for (const part of variantParts) {
    for (const variant of part.variants) {
      const list = variant.values
        .map((value) => `\`${value}\`${value === variant.default ? " (default)" : ""}`)
        .join(", ");
      out.push(`- \`${part.name}\` \`${variant.name}\`: ${list}`);
    }
  }
  if (variantParts.length > 0) out.push("");

  out.push("## State", "");
  const stateful = extracted.parts.filter((part) => part.state.length > 0);
  if (stateful.length === 0) out.push("No part takes a controlled/uncontrolled prop pair.", "");
  for (const part of stateful) {
    for (const state of part.state) {
      const uncontrolled = state.defaultProp ? `, uncontrolled with \`${state.defaultProp}\`` : "";
      out.push(
        `- \`${part.name}\`: controlled with \`${state.prop}\`${uncontrolled}; \`${state.onChange}\` reports changes.`,
      );
    }
  }
  if (stateful.length > 0) out.push("");

  out.push("## Composition", "");
  out.push(
    `- **Behaviour from:** ${extracted.foundation.map((name) => `\`${name}\``).join(", ") || "native HTML, no behaviour library"}`,
  );
  if (extracted.composes.length > 0) {
    out.push(`- **Composes:** ${extracted.composes.map((name) => `\`${name}\``).join(", ")}`);
  }
  const asChild = extracted.parts.filter((part) => part.asChild).map((part) => `\`${part.name}\``);
  if (asChild.length > 0) out.push(`- **\`asChild\`:** ${asChild.join(", ")}`);
  out.push("");

  out.push("## Guide", "", mdxToMarkdown(repo, path.join(repo, entry.docsPage)), "");

  out.push("## Related", "");
  if (authored.related.length === 0) out.push("None.");
  for (const slug of authored.related) {
    const other = bySlug.get(slug);
    if (other) out.push(`- [${other.authored.title}](${slug}.md): ${other.authored.summary}`);
  }
  out.push("");
  return out.join("\n");
}

function importLine(names: string[], from: string, typeOnly: boolean): string {
  const keyword = typeOnly ? "import type" : "import";
  const single = `${keyword} { ${names.join(", ")} } from "${from}";`;
  if (single.length <= 100) return single;
  return [`${keyword} {`, ...names.map((name) => `  ${name},`), `} from "${from}";`].join("\n");
}

/** Text safe inside a GFM table cell. */
function cell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\n+/g, " ").trim();
}

// ---------------------------------------------------------------------------
// MDX → Markdown

/**
 * A component page's prose as plain Markdown: frontmatter and imports dropped,
 * headings moved one level down (they sit under the reference's "Guide"), and
 * the four documentation components replaced. Code fences pass through
 * untouched.
 */
export function mdxToMarkdown(repo: string, file: string): string {
  const source = fs.readFileSync(file, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
  const lines = source.split("\n");
  const out: string[] = [];
  let fence: string | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fenceMatch = /^(\s*)(```+|~~~+)/.exec(line);
    if (fence) {
      out.push(line);
      if (fenceMatch && fenceMatch[2]!.startsWith(fence)) fence = null;
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[2]!;
      out.push(line);
      continue;
    }
    if (/^import .* from ".*";\s*$/.test(line)) continue;
    if (/^#{1,5} /.test(line)) {
      out.push(`#${line}`);
      continue;
    }
    if (/^<Preview\b/.test(line)) {
      const end = closing(lines, i, "</Preview>", file);
      const demo = /demo="([^"]+)"/.exec(line)?.[1];
      if (!demo) throw new Error(`${file}:${i + 1}: <Preview> without a demo attribute`);
      out.push(...renderDemo(repo, demo));
      i = end;
      continue;
    }
    if (/^<Callout\b/.test(line)) {
      const end = closing(lines, i, "</Callout>", file);
      const title = /title="([^"]+)"/.exec(line)?.[1];
      const tone = /tone="warning"/.test(line) ? "Warning" : "Note";
      const body = dedent(lines.slice(i + 1, end));
      out.push(`> **${tone}${title ? `: ${title}` : ""}**`, ">");
      for (const bodyLine of body) out.push(bodyLine ? `> ${bodyLine}` : ">");
      i = end;
      continue;
    }
    if (/^<Guidelines\b/.test(line) || /^<Keyboard\b/.test(line)) {
      const end = closing(lines, i, "/>", file);
      const props = jsxProps(lines.slice(i, end + 1).join("\n"), file);
      if (/^<Guidelines\b/.test(line)) {
        out.push("**Do**", "", ...(props.do ?? []).map((item) => `- ${String(item)}`), "");
        out.push("**Don't**", "", ...(props.dont ?? []).map((item) => `- ${String(item)}`));
      } else {
        out.push("| Key | Action |", "| --- | --- |");
        for (const row of props.keys ?? []) {
          const [key, action] = row as string[];
          out.push(`| ${cell(key ?? "")} | ${cell(action ?? "")} |`);
        }
      }
      i = end;
      continue;
    }
    if (/<[A-Z]/.test(line.replace(/`[^`]*`/g, ""))) {
      throw new Error(`${file}:${i + 1}: unhandled JSX outside a code fence: ${line.trim()}`);
    }
    out.push(line);
  }
  return out
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function renderDemo(repo: string, demo: string): string[] {
  const relative = path.posix.join("examples", "catalog", "src", "demos", `${demo}.tsx`);
  const code = fs.readFileSync(path.join(repo, relative), "utf8").trimEnd();
  // A fence longer than any run of backticks inside the code, so a demo that
  // shows Markdown cannot close it early.
  const longest = Math.max(0, ...[...code.matchAll(/`+/g)].map((run) => run[0].length));
  const fence = "`".repeat(Math.max(3, longest + 1));
  return [`Demo \`${relative}\`:`, "", `${fence}tsx`, code, fence];
}

function closing(lines: string[], start: number, marker: string, file: string): number {
  for (let i = start; i < lines.length; i++) {
    if (lines[i]!.trimEnd().endsWith(marker)) return i;
  }
  throw new Error(`${file}:${start + 1}: no ${marker} after this line`);
}

function dedent(lines: string[]): string[] {
  const indent = Math.min(
    ...lines.filter((line) => line.trim()).map((line) => /^\s*/.exec(line)![0].length),
  );
  return lines.map((line) => line.slice(Number.isFinite(indent) ? indent : 0));
}

/**
 * The literal props of a self-closing JSX element: `do={[…]}`, `keys={[[…]]}`.
 * Read with the TypeScript parser, never evaluated; only string and array
 * literals are accepted.
 */
function jsxProps(jsx: string, file: string): Record<string, unknown[]> {
  const sourceFile = ts.createSourceFile(
    "props.tsx",
    jsx,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const props: Record<string, unknown[]> = {};
  const literal = (node: ts.Expression): unknown => {
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isArrayLiteralExpression(node)) return node.elements.map((element) => literal(element));
    throw new Error(
      `${file}: only string and array literals are supported in props, got ${node.getText()}`,
    );
  };
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && node.initializer && ts.isJsxExpression(node.initializer)) {
      const expression = node.initializer.expression;
      if (expression) props[node.name.getText()] = literal(expression) as unknown[];
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return props;
}

// ---------------------------------------------------------------------------

const invokedDirectly =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  const files = buildAgentDocs();
  const root = path.join(REPO, AGENT_DOCS_DIR);
  const componentsDir = path.join(root, "components");
  if (process.argv.includes("--check")) {
    const stale: string[] = [];
    for (const [relative, text] of files) {
      const target = path.join(root, relative);
      if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== text) stale.push(relative);
    }
    const onDisk = fs.existsSync(componentsDir) ? fs.readdirSync(componentsDir) : [];
    for (const file of onDisk)
      if (!files.has(`components/${file}`)) stale.push(`components/${file} (orphan)`);
    if (stale.length > 0) {
      console.error(
        `Agent docs are stale: ${stale.join(", ")}. Run \`pnpm --filter @robomous/ui-core-docs agents\` and commit.`,
      );
      process.exit(1);
    }
    console.log(`Agent docs are current (${files.size} files).`);
  } else {
    fs.rmSync(componentsDir, { recursive: true, force: true });
    fs.mkdirSync(componentsDir, { recursive: true });
    for (const [relative, text] of files) fs.writeFileSync(path.join(root, relative), text);
    console.log(`Agent docs: ${files.size} files → ${AGENT_DOCS_DIR}`);
  }
}
