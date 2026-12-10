// @vitest-environment node
/**
 * The official `ui-sdk` agent skill reaches Codex (`.agents/skills/`) and Claude
 * Code (`.claude/skills/`) through `skills sync`, which links both to the copy
 * that ships inside the installed `@ui-sdk/core`, and records that version in
 * `skills-lock.json`. There is no copy of the skill in this repository to drift.
 * The links are git-ignored and created by `pnpm skills:sync` after `pnpm install`.
 * These tests hold the links and the lock to the installed package, so
 * upgrading `@ui-sdk/core` without re-syncing (`pnpm skills:sync`) fails here.
 *
 * Skills written in this repository are directories in `.agents/skills/` with
 * a link in `.claude/skills/`; they are held to the shape agents discover them
 * by, and to links that resolve.
 */
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const packaged = path.join(REPO, "node_modules", "@ui-sdk", "core", "skills", "ui-sdk");
const OWN_SKILLS = fs
  .readdirSync(path.join(REPO, ".agents", "skills"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.isSymbolicLink())
  .map((entry) => entry.name)
  .sort();

/** GitHub's heading anchor for a Markdown heading. */
function anchor(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

function json<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(REPO, file), "utf8")) as T;
}

const linked = fs.existsSync(path.join(REPO, ".agents", "skills", "ui-sdk"));
if (!linked) {
  console.warn("ui-sdk skill links are missing: run `pnpm skills:sync`; skipping the link check");
}

describe("the ui-sdk agent skill", () => {
  it.skipIf(!linked)(
    "is linked for Codex and for Claude Code, both to the installed package's copy",
    () => {
      const target = fs.realpathSync(packaged);
      for (const dir of [".agents/skills/ui-sdk", ".claude/skills/ui-sdk"]) {
        const link = path.join(REPO, dir);
        expect(fs.lstatSync(link).isSymbolicLink(), `${dir} is a link, not a copy`).toBe(true);
        expect(fs.realpathSync(link), dir).toBe(target);
      }
      const skill = fs.readFileSync(path.join(REPO, ".claude/skills/ui-sdk/SKILL.md"), "utf8");
      expect(skill).toMatch(/^---\nname: ui-sdk\n/);
    },
  );

  it("is locked to the @ui-sdk/core version that is pinned and installed", () => {
    const lock = json<{ skills: Record<string, { source: string; version: string }> }>(
      "skills-lock.json",
    );
    const pkg = json<{
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    }>("package.json");
    // A runtime dependency since the SortableList behaviour (#31); a dev one before.
    const pinned = pkg.dependencies["@ui-sdk/core"] ?? pkg.devDependencies["@ui-sdk/core"];
    const installed = json<{ version: string }>("node_modules/@ui-sdk/core/package.json").version;
    expect(pinned, "pin @ui-sdk/core exactly, per ADR 0001").toMatch(/^\d+\.\d+\.\d+(-[\w.]+)?$/);
    expect(installed).toBe(pinned);
    expect(lock.skills["ui-sdk"]).toMatchObject({ source: "@ui-sdk/core", version: installed });
  });
});

describe("the skills of this repository", () => {
  it("include the component development skill", () => {
    expect(OWN_SKILLS).toContain("robomous-component-development");
  });

  it.each(OWN_SKILLS)("%s is discoverable by Codex and by Claude Code", (name) => {
    const dir = path.join(REPO, ".agents", "skills", name);
    const link = path.join(REPO, ".claude", "skills", name);
    expect(fs.lstatSync(link).isSymbolicLink(), `.claude/skills/${name} is a link`).toBe(true);
    expect(fs.realpathSync(link)).toBe(fs.realpathSync(dir));

    const skill = fs.readFileSync(path.join(dir, "SKILL.md"), "utf8");
    const front = /^---\n([\s\S]*?)\n---\n/.exec(skill)?.[1] ?? "";
    expect(front).toMatch(new RegExp(`^name: ${name}$`, "m"));
    expect(front).toMatch(/^description: .{80,}$/m);
  });

  it.each(OWN_SKILLS)("%s links only to files and headings that exist", (name) => {
    const dir = path.join(REPO, ".agents", "skills", name);
    const files = fs
      .readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => path.join(entry.parentPath, entry.name));
    const broken: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      for (const [, target] of text.matchAll(/\]\(([^)]+)\)/g)) {
        if (/^(https?:|<|mailto:)/.test(target!)) continue;
        const [relative, hash] = target!.split("#");
        const resolved = relative ? path.resolve(path.dirname(file), relative) : file;
        if (!fs.existsSync(resolved)) {
          broken.push(`${path.relative(REPO, file)} → ${target}`);
          continue;
        }
        if (hash && fs.statSync(resolved).isFile()) {
          const headings = [...fs.readFileSync(resolved, "utf8").matchAll(/^#+ (.*)$/gm)];
          if (!headings.some(([, heading]) => anchor(heading!) === hash)) {
            broken.push(`${path.relative(REPO, file)} → ${target}`);
          }
        }
      }
    }
    expect(broken).toEqual([]);
  });
});
