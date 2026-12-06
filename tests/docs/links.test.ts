// @vitest-environment node
/**
 * Every repository-relative link in the Markdown a person or an agent reads
 * resolves: the file or directory exists, and a `#section` names a heading
 * that is in it. External links (`http:`, `https:`, `mailto:`) are not
 * fetched, so the test is fast and offline.
 *
 * Checked: the root Markdown files, everything under `docs/`, and the skills
 * of this repository. Not checked: `docs/superpowers/` (historical plans, kept
 * as written), `docs/generated/` (the pages' links are routes of the docs site;
 * `agent-docs.test.ts` holds the links of `llms.txt`), the `ui-sdk` skill
 * (linked into `node_modules`, owned by UI SDK), and the docs site's MDX pages,
 * whose links are routes of the site, not paths.
 */
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const REPO = path.resolve(import.meta.dirname, "..", "..");

const SKIPPED_DIRECTORIES = new Set(["superpowers", "generated"]);

function markdownIn(directory: string): string[] {
  const found: string[] = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRECTORIES.has(entry.name)) found.push(...markdownIn(file));
    } else if (entry.name.endsWith(".md")) {
      found.push(file);
    }
  }
  return found;
}

const FILES = [
  ...fs
    .readdirSync(REPO)
    .filter((name) => name.endsWith(".md"))
    .map((name) => path.join(REPO, name)),
  ...markdownIn(path.join(REPO, "docs")),
  ...markdownIn(path.join(REPO, ".agents", "skills", "robomous-component-development")),
  ...markdownIn(path.join(REPO, ".agents", "skills", "robomous-component-review")),
].sort();

/** The text without fenced code blocks, where a link or a heading is a sample. */
function withoutFences(markdown: string): string {
  return markdown.replace(/^( {0,3})(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n\1\2[`~]*[ \t]*$/gm, "");
}

/** The same, and without inline code, where a link is a sample too. */
function prose(markdown: string): string {
  return withoutFences(markdown).replace(/(`+)[^`\n]*?\1/g, "");
}

/** The targets of `[text](target)` links, `[ref]: target` definitions and `href`/`src` attributes. */
function targetsIn(markdown: string): string[] {
  const text = prose(markdown);
  const targets: string[] = [];
  for (const [, target] of text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    targets.push(target!);
  }
  for (const [, target] of text.matchAll(/^ {0,3}\[[^\]]+\]:\s*<?(\S+?)>?(?:\s+.*)?$/gm)) {
    targets.push(target!);
  }
  for (const [, target] of text.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)) {
    targets.push(target!);
  }
  return targets;
}

/** GitHub's anchors for the headings of a Markdown file, repeated headings suffixed `-1`, `-2`. */
function anchorsIn(markdown: string): Set<string> {
  const seen = new Map<string, number>();
  const anchors = new Set<string>();
  for (const [, heading] of withoutFences(markdown).matchAll(
    /^ {0,3}#{1,6}[ \t]+(.+?)[ \t#]*$/gm,
  )) {
    const base = heading!
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, "")
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, "")
      .replace(/\s/g, "-");
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    anchors.add(count === 0 ? base : `${base}-${count}`);
  }
  return anchors;
}

/** The problem with one link, or undefined when it resolves. */
function problem(from: string, target: string): string | undefined {
  if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) return undefined;
  const [pathPart = "", rawHash] = target.split("#");
  const hash = rawHash === undefined ? undefined : decodeURIComponent(rawHash);
  const resolved = pathPart ? path.resolve(path.dirname(from), decodeURIComponent(pathPart)) : from;
  if (!fs.existsSync(resolved)) return "no such file";
  if (hash === undefined || hash === "" || !fs.statSync(resolved).isFile()) return undefined;
  if (!resolved.endsWith(".md")) {
    // GitHub line anchors into source, such as `#L10-L20`.
    return /^L\d+(-L\d+)?$/.test(hash) ? undefined : `no such anchor #${hash}`;
  }
  return anchorsIn(fs.readFileSync(resolved, "utf8")).has(hash)
    ? undefined
    : `no heading for #${hash}`;
}

describe("links: the checker", () => {
  it("ignores links in code, reads definitions and attributes, and slugs headings like GitHub", () => {
    const sample = [
      "# Title: `code`, *emphasis* and (parens)",
      "",
      "[a](x.md#t) `[b](nope.md)` [c]: not-a-definition",
      "```md",
      "[d](nope.md)",
      "```",
      "[ref]: docs/y.md#z",
      '<img src="logo.svg" alt="">',
      "## Same",
      "## Same",
    ].join("\n");
    expect(targetsIn(sample)).toEqual(["x.md#t", "docs/y.md#z", "logo.svg"]);
    expect([...anchorsIn(sample)]).toEqual(["title-code-emphasis-and-parens", "same", "same-1"]);
  });

  it("finds a missing file and a missing heading", () => {
    const readme = path.join(REPO, "README.md");
    expect(problem(readme, "docs/DESIGN.md#tokens")).toBeUndefined();
    expect(problem(readme, "docs/DESIGN.md#no-such-section")).toMatch(/no heading/);
    expect(problem(readme, "docs/no-such-file.md")).toMatch(/no such file/);
    expect(problem(readme, "https://example.com/no-such-page")).toBeUndefined();
    expect(problem(readme, "#install")).toBeUndefined();
    expect(problem(readme, "#no-such-section")).toMatch(/no heading/);
  });
});

describe("links: every Markdown file", () => {
  it("covers the files that hold instructions", () => {
    const relative = FILES.map((file) => path.relative(REPO, file));
    expect(relative).toEqual(
      expect.arrayContaining([
        "AGENTS.md",
        "README.md",
        "docs/CONTRIBUTING.md",
        "docs/DESIGN.md",
        ".agents/skills/robomous-component-development/SKILL.md",
        ".agents/skills/robomous-component-review/SKILL.md",
      ]),
    );
    expect(relative.some((file) => /^docs\/(superpowers|generated)\//.test(file))).toBe(false);
  });

  it.each(FILES.map((file) => [path.relative(REPO, file), file] as const))(
    "%s links only to files and headings that exist",
    (_name, file) => {
      const broken = targetsIn(fs.readFileSync(file, "utf8"))
        .map((target) => [target, problem(file, target)] as const)
        .filter(([, why]) => why !== undefined)
        .map(([target, why]) => `${target}: ${why}`);
      expect(broken).toEqual([]);
    },
  );
});
