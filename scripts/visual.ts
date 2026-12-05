/**
 * `pnpm test:visual` and `pnpm test:visual:update`.
 *
 * Builds the package and the docs site on the host (the built site is static
 * and platform-independent), then runs the visual tests inside the pinned
 * Playwright container, where fonts, browser build and rendering match the
 * baselines. Extra arguments go to `playwright test`, so
 * `pnpm test:visual -- --update-snapshots` writes new baselines, and
 * `pnpm test:visual -- button` runs one file.
 *
 * `--no-build` skips the build when the site is already current.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IMAGE = "mcr.microsoft.com/playwright:v1.65.2-noble";
const args = process.argv.slice(2);
const build = !args.includes("--no-build");
const passThrough = args.filter((arg) => arg !== "--no-build" && arg !== "--");

function run(command: string, commandArgs: string[]): void {
  const result = spawnSync(command, commandArgs, { cwd: REPO, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (build) {
  run("pnpm", ["build"]);
  run("pnpm", ["--filter", "@robomous/ui-core-docs", "api"]);
  run("pnpm", ["--filter", "@robomous/ui-core-docs", "build"]);
}

run("docker", [
  "run",
  "--rm",
  "--platform",
  "linux/amd64",
  "--ipc=host",
  "-v",
  `${REPO}:/work`,
  "-w",
  "/work",
  "-e",
  `VISUAL_CONTAINER=${IMAGE}`,
  "-e",
  "CI",
  IMAGE,
  "node_modules/.bin/playwright",
  "test",
  "--config",
  "playwright.visual.config.ts",
  ...passThrough,
]);
