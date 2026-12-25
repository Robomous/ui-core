/**
 * @vitest-environment node
 *
 * The class merger knows the role radii (#290). Every part merges its `className` last through
 * `cn`, and a caller's corner has to replace the part's: `cn` out of the box knows only Tailwind's
 * t-shirt steps, so it would keep `rounded-control` beside a caller's `rounded-full` and the
 * stylesheet's alphabetical order would pick the part's. `src/lib/utils.ts` merges with tables
 * compiled from `scripts/cn-config.ts`; this holds the tables to a fresh build and the roles to
 * the stylesheet.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { cn as upstream } from "cn";
import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";
import { RADIUS_ROLES } from "../../scripts/cn-config";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

describe("cn", () => {
  it("lets a caller's corner replace a part's role radius", () => {
    expect(cn("rounded-control", "rounded-full")).toBe("rounded-full");
    expect(cn("rounded-mark", "rounded-none")).toBe("rounded-none");
    expect(cn("rounded-surface", "rounded-lg")).toBe("rounded-lg");
    expect(cn("rounded-lg", "rounded-overlay")).toBe("rounded-overlay");
    expect(cn("rounded-control", "rounded-[max(0px,var(--radius-control)-2px)]")).toBe(
      "rounded-[max(0px,var(--radius-control)-2px)]",
    );
    expect(cn("data-[side=right]:rounded-l-overlay", "data-[side=right]:rounded-l-none")).toBe(
      "data-[side=right]:rounded-l-none",
    );
    // A side refines the corner rather than replacing it, as for every other step.
    expect(cn("rounded-surface", "rounded-t-none")).toBe("rounded-surface rounded-t-none");
  });

  it("knows every role radius on every side", () => {
    for (const role of RADIUS_ROLES) {
      expect(cn(`rounded-${role}`, "rounded-full"), role).toBe("rounded-full");
      expect(cn(`rounded-t-${role}`, "rounded-t-none"), role).toBe("rounded-t-none");
      expect(cn(`rounded-s-${role}`, "rounded-s-lg"), role).toBe("rounded-s-lg");
    }
  });

  it("merges everything else as the upstream cn does", () => {
    for (const input of [
      ["px-2 py-1 bg-primary text-xs", "px-3 text-sm"],
      ["rounded-md", "rounded-full"],
      ["hover:bg-muted focus-visible:focus-ring", "hover:bg-accent"],
      ["h-7 w-full", { "h-8": true, "w-1/2": false }],
    ]) {
      expect(cn(...input)).toBe(upstream(...input));
    }
  });

  it("knows every role radius the stylesheet declares, and no other", () => {
    const css = readFileSync(path.join(ROOT, "src/theme/styles.css"), "utf8");
    const declared = [...css.matchAll(/--radius-([a-z]+):/g)]
      .map((m) => m[1])
      .filter((name) => !/^(xs|sm|md|lg|xl)$/.test(name));
    expect([...new Set(declared)].sort()).toEqual([...RADIUS_ROLES].sort());
  });

  it("merges with the tables a fresh `pnpm cn:tables` writes", () => {
    const out = mkdtempSync(path.join(tmpdir(), "cn-tables-"));
    try {
      const file = path.join(out, "cn-tables.ts");
      execFileSync(
        process.execPath,
        [
          path.join(ROOT, "node_modules/cn/bin/cn.mjs"),
          "build",
          "--full",
          "--config",
          path.join(ROOT, "scripts/cn-config.ts"),
          "-o",
          file,
          "--quiet",
        ],
        { cwd: out },
      );
      // The header names the file it was written to; the tables are the rest.
      const body = (source: string) => source.split("\n").slice(5).join("\n");
      expect(
        body(readFileSync(path.join(ROOT, "src/lib/cn-tables.ts"), "utf8")),
        "src/lib/cn-tables.ts is stale: run `pnpm cn:tables`",
      ).toBe(body(readFileSync(file, "utf8")));
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
});
