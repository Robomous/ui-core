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
 *
 * Chromium is the default and the gate. `PW_ENGINES=webkit` (or `firefox`, or a comma list) runs
 * the same specs in those engines instead; CI does it for WebKit and Firefox. They are opt-in
 * because they do not run everywhere: Playwright's Firefox does not launch on every macOS (nor does
 * it run reliably under amd64 emulation), and WebKit on macOS does not Tab onto buttons the way it
 * does on Linux. The axe audit (a11y.spec.ts) is Chromium's:
 * it reads the DOM, not the engine, and visits ~700 pages. See CONTRIBUTING, *Continuous
 * integration*, for what each engine does with the suite.
 */
import { defineConfig, devices } from "@playwright/test";

const PORT = 4329;
const DOCS = "pnpm --filter @robomous/ui-core-docs";

const ENGINES = {
  chromium: devices["Desktop Chrome"],
  firefox: devices["Desktop Firefox"],
  webkit: devices["Desktop Safari"],
} as const;
type Engine = keyof typeof ENGINES;

const requested = (process.env.PW_ENGINES ?? "chromium").split(",").map((name) => name.trim());
const unknown = requested.filter((name) => !(name in ENGINES));
if (unknown.length > 0) {
  throw new Error(
    `PW_ENGINES: unknown engine ${unknown.join(", ")}; use chromium, firefox, webkit.`,
  );
}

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
  projects: (requested as Engine[]).map((name) => ({
    name,
    use: { ...ENGINES[name] },
    ...(name === "chromium" ? {} : { testIgnore: /a11y\.spec\.ts/ }),
  })),
  webServer: {
    command: `pnpm build && ${DOCS} api && ${DOCS} build && ${DOCS} preview --port ${PORT} --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/test/button/overview/`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: { ASTRO_TELEMETRY_DISABLED: "1" },
  },
});
