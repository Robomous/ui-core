/**
 * Visual regression tests. Screenshots differ by platform, fonts and browser
 * build, so they are taken in one place only: the pinned Playwright container
 * (`mcr.microsoft.com/playwright:v1.65.2-noble`, linux/amd64), which
 * `pnpm test:visual` runs (scripts/visual.ts). Run anywhere else, this config
 * stops with an error instead of comparing against baselines it cannot match.
 *
 * Baselines live in tests/visual/__screenshots__/ and change only through
 * `pnpm test:visual:update`, then a reviewed diff of the images.
 */
import { defineConfig, devices } from "@playwright/test";

export const VISUAL_IMAGE = "mcr.microsoft.com/playwright:v1.65.2-noble";

if (process.env.VISUAL_CONTAINER !== VISUAL_IMAGE) {
  throw new Error(
    `Visual tests run only inside ${VISUAL_IMAGE}. Use \`pnpm test:visual\` (Docker), ` +
      "or run this config in that image with VISUAL_CONTAINER set to its name.",
  );
}

const PORT = 4330;

export default defineConfig({
  testDir: "tests/visual",
  snapshotPathTemplate: "tests/visual/__screenshots__/{testFileName}/{arg}{ext}",
  fullyParallel: true,
  // On an Apple Silicon host the amd64 image runs under emulation; fewer
  // workers keep each test inside its timeouts there. CI runs amd64 natively.
  workers: process.env.CI ? undefined : 4,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  // Never write a baseline that does not exist yet unless asked to.
  updateSnapshots: "none",
  expect: {
    timeout: 15_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      scale: "css",
      // Anti-aliasing can move a few edge pixels between runs of the same
      // build; anything that changes a colour, a size or a position moves far
      // more than 0.2% of a component's pixels.
      maxDiffPixelRatio: 0.002,
    },
  },
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [{ name: "visual" }],
  webServer: {
    command: `node tests/visual/serve.ts`,
    url: `http://127.0.0.1:${PORT}/test/button/overview/`,
    reuseExistingServer: false,
    env: { PORT: String(PORT) },
  },
});
