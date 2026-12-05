// @vitest-environment node
/**
 * `examples/catalog/scripts/build-agent-docs.ts` turns the component manifest
 * and the docs pages into `docs/generated/llms.txt` and one Markdown reference
 * per component. These tests hold that every component has a reference that an
 * agent can read without meeting JSX, that demos arrive verbatim, that
 * `llms.txt` links resolve, and that the committed copies are current.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  AGENT_DOCS_DIR,
  buildAgentDocs,
  mdxToMarkdown,
} from "../../examples/catalog/scripts/build-agent-docs";
import { buildManifest } from "../../examples/catalog/scripts/build-manifest";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const manifest = buildManifest(REPO);
const files = buildAgentDocs(REPO, manifest);

function reference(slug: string): string {
  const text = files.get(`components/${slug}.md`);
  if (!text) throw new Error(`No reference for ${slug}`);
  return text;
}

/** The lines of a Markdown document that sit outside its code fences. */
function prose(markdown: string): string[] {
  const lines: string[] = [];
  let fence: string | null = null;
  for (const line of markdown.split("\n")) {
    const match = /^(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (match && match[1]!.startsWith(fence) && line.trim() === match[1]) fence = null;
      continue;
    }
    if (match) {
      fence = match[1]!;
      continue;
    }
    lines.push(line);
  }
  return lines;
}

describe("agent docs: coverage", () => {
  it("writes llms.txt and one reference per component", () => {
    expect(files.has("llms.txt")).toBe(true);
    for (const entry of manifest.components) {
      expect(files.has(`components/${entry.slug}.md`), entry.slug).toBe(true);
    }
    expect(files.size).toBe(manifest.components.length + 1);
  });

  it("lists every reference in llms.txt, and every link there resolves", () => {
    const llms = files.get("llms.txt")!;
    const links = [...llms.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]!);
    for (const entry of manifest.components) {
      expect(links, entry.slug).toContain(`components/${entry.slug}.md`);
    }
    for (const link of links.filter((target) => !/^https?:/.test(target))) {
      const exists = files.has(link) || fs.existsSync(path.join(REPO, AGENT_DOCS_DIR, link));
      expect(exists, link).toBe(true);
    }
  });

  it("links related components to references that exist", () => {
    for (const [name, text] of files) {
      if (!name.startsWith("components/")) continue;
      const related = text.slice(text.indexOf("\n## Related"));
      for (const match of related.matchAll(/\]\(([a-z-]+\.md)\)/g)) {
        expect(files.has(`components/${match[1]}`), `${name} → ${match[1]}`).toBe(true);
      }
    }
  });
});

describe("agent docs: content", () => {
  it("leaves no JSX outside code fences in any reference", () => {
    for (const [name, text] of files) {
      const residue = prose(text).filter((line) => /<[A-Z]/.test(line.replace(/`[^`]*`/g, "")));
      expect(residue, name).toEqual([]);
    }
  });

  it("includes every demo of a component verbatim", () => {
    for (const slug of ["tabs", "code-block", "filter-params"]) {
      const entry = manifest.components.find((candidate) => candidate.slug === slug)!;
      const text = reference(slug);
      for (const demo of entry.extracted.demos) {
        const code = fs.readFileSync(path.join(REPO, demo), "utf8").trimEnd();
        expect(text.includes(code), demo).toBe(true);
      }
    }
  });

  it("carries the extracted contract: import line, anatomy, props, variants, state", () => {
    const tabs = reference("tabs");
    expect(tabs).toMatch(/^import \{ Tabs, TabsList, TabsTrigger, TabsContent/m);
    expect(tabs).toContain("| `TabsList` | `tabs-list` |");
    expect(tabs).toContain("- `TabsList` `variant`: `default` (default), `line`");
    expect(tabs).toContain(
      "- `Tabs`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.",
    );
    expect(reference("code-block")).toMatch(/^import type \{ CodeBlockVariant \}/m);
  });

  it("turns Callout, Guidelines and Keyboard into plain Markdown", () => {
    const tabs = reference("tabs");
    expect(tabs).toContain("> **Note: Name the list, match the values**");
    expect(tabs).toContain("**Do**");
    expect(tabs).toContain("**Don't**");
    expect(tabs).toContain("| Key | Action |");
    expect(tabs).toContain("| Home / End | Moves focus to the first or last trigger. |");
  });

  it("says guidance nobody has written is not documented, rather than inventing it", () => {
    for (const entry of manifest.components) {
      const text = reference(entry.slug);
      if (!entry.authored.whenToUse) {
        expect(text).toContain("## When to use\n\nNot documented yet.");
      }
    }
  });

  it("names the missing page when a component file has none", () => {
    const orphan = structuredClone(manifest);
    orphan.components[0]!.docsPage = "examples/catalog/src/content/components/no-such-page.mdx";
    expect(() => buildAgentDocs(REPO, orphan)).toThrow(
      /has no docs page\. Add .*no-such-page\.mdx/,
    );
  });

  it("refuses JSX it does not know how to render", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mdx-"));
    try {
      const file = path.join(dir, "page.mdx");
      fs.writeFileSync(file, "---\ntitle: X\n---\n\nSome prose.\n\n<Mystery />\n");
      expect(() => mdxToMarkdown(REPO, file)).toThrow(/unhandled JSX/);
      fs.writeFileSync(file, "Inline `<Mystery />` code is prose.\n\n```tsx\n<Mystery />\n```\n");
      expect(mdxToMarkdown(REPO, file)).toContain("<Mystery />");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("agent docs: determinism and freshness", () => {
  it("gives the same bytes for the same sources", () => {
    expect([...buildAgentDocs(REPO)]).toEqual([...files]);
  });

  it("is committed and current: run `pnpm docs:agents`", () => {
    const stale = [...files].filter(([name, text]) => {
      const target = path.join(REPO, AGENT_DOCS_DIR, name);
      return !fs.existsSync(target) || fs.readFileSync(target, "utf8") !== text;
    });
    expect(stale.map(([name]) => name)).toEqual([]);
    const onDisk = fs.readdirSync(path.join(REPO, AGENT_DOCS_DIR, "components"));
    expect(onDisk.filter((file) => !files.has(`components/${file}`))).toEqual([]);
  });
});
