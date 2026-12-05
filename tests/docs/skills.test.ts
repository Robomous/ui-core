// @vitest-environment node
/**
 * The official `ui-sdk` agent skill reaches Codex (`.agents/skills/`) and Claude
 * Code (`.claude/skills/`) through `skills sync`, which links both to the copy
 * that ships inside the installed `@ui-sdk/core`, and records that version in
 * `skills-lock.json`. There is no copy of the skill in this repository to drift.
 * These tests hold the links and the lock to the installed package, so
 * upgrading `@ui-sdk/core` without re-syncing (`pnpm skills:sync`) fails here.
 */
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const packaged = path.join(REPO, "node_modules", "@ui-sdk", "core", "skills", "ui-sdk");

function json<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(REPO, file), "utf8")) as T;
}

describe("the ui-sdk agent skill", () => {
  it("is linked for Codex and for Claude Code, both to the installed package's copy", () => {
    const target = fs.realpathSync(packaged);
    for (const dir of [".agents/skills/ui-sdk", ".claude/skills/ui-sdk"]) {
      const link = path.join(REPO, dir);
      expect(fs.lstatSync(link).isSymbolicLink(), `${dir} is a link, not a copy`).toBe(true);
      expect(fs.realpathSync(link), dir).toBe(target);
    }
    const skill = fs.readFileSync(path.join(REPO, ".claude/skills/ui-sdk/SKILL.md"), "utf8");
    expect(skill).toMatch(/^---\nname: ui-sdk\n/);
  });

  it("is locked to the @ui-sdk/core version that is pinned and installed", () => {
    const lock = json<{ skills: Record<string, { source: string; version: string }> }>(
      "skills-lock.json",
    );
    const pinned = json<{ devDependencies: Record<string, string> }>("package.json")
      .devDependencies["@ui-sdk/core"];
    const installed = json<{ version: string }>("node_modules/@ui-sdk/core/package.json").version;
    expect(pinned, "pin @ui-sdk/core exactly, per ADR 0001").toMatch(/^\d+\.\d+\.\d+(-[\w.]+)?$/);
    expect(installed).toBe(pinned);
    expect(lock.skills["ui-sdk"]).toMatchObject({ source: "@ui-sdk/core", version: installed });
  });
});
