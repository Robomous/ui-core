/**
 * Real-browser tests for what jsdom cannot see: focus moving between layers,
 * portals and their positioning, overflow and scrolling, responsive layout and
 * reduced motion. They drive the docs site's fixture pages
 * (`examples/catalog/src/pages/test/<component>/<story>`), one demo per page,
 * built from the real package exactly as the docs are.
 *
 * `pnpm test:browser` builds the package and the site and serves it with
 * `astro preview`. Outside CI, a server already listening on the port is reused,
 * so `pnpm --filter @robomous/ui-core-docs preview --port 4329` in another shell
 * makes reruns fast.
 */
import { defineConfig, devices } from "@playwright/test";

const PORT = 4329;
const DOCS = "pnpm --filter @robomous/ui-core-docs";

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm build && ${DOCS} api && ${DOCS} build && ${DOCS} preview --port ${PORT} --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/test/button/overview/`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: { ASTRO_TELEMETRY_DISABLED: "1" },
  },
});
