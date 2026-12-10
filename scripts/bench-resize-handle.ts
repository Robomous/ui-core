/**
 * How a ResizeHandle drag behaves beside a heavy panel in a real browser: frames over 50 ms (long
 * animation frames) and the time from each pointer move to the next frame while the edge travels
 * 400 px, for a panel of N rows (1,000 by default). Two ways of applying the width are measured:
 *
 * - `state`: controlled, `onValueChange={setWidth}`, so the panel and its rows re-render on every
 *   frame the handle reports;
 * - `style`: uncontrolled, `onValueChange` writes the panel's `style.width` directly, so nothing
 *   re-renders but the handle.
 *
 *   pnpm build && node scripts/bench-resize-handle.ts [rows]
 *
 * It bundles a page from `dist/` with the esbuild the baseline uses (React included, production
 * mode), opens it in Playwright's Chromium, and prints JSON. Numbers depend on the machine;
 * compare runs on one machine. Not part of any gate.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "@playwright/test";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ESBUILD = path.join(
  REPO,
  "node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild/bin/esbuild",
);
const ROWS = Number(process.argv[2] ?? 1000);
const TRAVEL = 400;

const entry = (mode: "state" | "style") => `
import { createElement as h, memo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ResizeHandle } from "./dist/index.js";
const rows = Array.from({ length: ${ROWS} }, (_, i) => "row " + i);
function Rows({ width }) {
  return h("ul", { style: { margin: 0, padding: 0 } },
    rows.map((row) => h("li", { key: row, style: { display: "flex", gap: 8, height: 24 } },
      h("span", null, row), h("span", null, String(width ?? "")))));
}
function App() {
  const panel = useRef(null);
  const [width, setWidth] = useState(300);
  const state = ${mode === "state"};
  return h("div", { style: { display: "flex", height: "100vh" } },
    h("main", { style: { flex: 1, minWidth: 0 } }, "main"),
    h(ResizeHandle, {
      controls: "panel", "aria-label": "Resize panel", side: "start", min: 200, max: 1000,
      // The page has no stylesheet: the box the package's classes give the handle, inline.
      style: { position: "relative", zIndex: 10, width: 24, margin: "0 -20px 0 -4px", touchAction: "none" },
      ...(state
        ? { value: width, onValueChange: setWidth }
        : { defaultValue: 300, onValueChange: (w) => { panel.current.style.width = w + "px"; } }),
    }),
    h("aside", { id: "panel", ref: panel, style: { width: state ? width : 300, overflow: "hidden", flexShrink: 0 } },
      h(Rows, { width: state ? width : undefined })));
}
createRoot(document.getElementById("root")).render(h(App));
window.slowFrames = [];
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) window.slowFrames.push(entry.duration);
}).observe({ type: "long-animation-frame" });
window.latency = [];
document.addEventListener("pointermove", () => {
  const at = performance.now();
  requestAnimationFrame(() => window.latency.push(performance.now() - at));
}, true);
`;

const stats = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
  return {
    n: sorted.length,
    p50: +at(0.5).toFixed(2),
    p95: +at(0.95).toFixed(2),
    max: +sorted.at(-1)!.toFixed(2),
  };
};

const browser = await chromium.launch();
const results: Record<string, unknown> = {};
for (const mode of ["state", "style"] as const) {
  const bundled = spawnSync(
    ESBUILD,
    [
      "--bundle",
      "--minify",
      "--format=esm",
      "--loader=js",
      '--define:process.env.NODE_ENV="production"',
    ],
    { cwd: REPO, input: entry(mode), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  if (bundled.status !== 0) throw new Error(bundled.stderr);

  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.setContent(
    `<!doctype html><body style="margin:0"><div id="root"></div><script type="module">${bundled.stdout.replaceAll("</script", "<\\/script")}</script></body>`,
  );
  const handle = page.getByRole("separator", { name: "Resize panel" });
  await handle.waitFor();
  // Mounting the rows is not what is measured.
  await page.evaluate(() => ((window as unknown as { slowFrames: number[] }).slowFrames = []));

  const box = (await handle.boundingBox())!;
  const y = box.y + box.height / 2;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let step = 1; step <= TRAVEL / 4; step++) await page.mouse.move(x - step * 4, y);
  await page.mouse.up();
  const width = await page.locator("#panel").evaluate((el) => el.getBoundingClientRect().width);

  const { slow, latency } = await page.evaluate(() => {
    const w = window as unknown as { slowFrames: number[]; latency: number[] };
    return { slow: w.slowFrames, latency: w.latency };
  });
  results[mode] = {
    finalWidth: width,
    framesOver50ms: { count: slow.length, maxMs: slow.length ? +Math.max(...slow).toFixed(1) : 0 },
    pointerMoveToFrameMs: stats(latency),
  };
  await page.close();
}
await browser.close();

console.log(
  JSON.stringify(
    { rows: ROWS, travelPx: TRAVEL, chromium: browser.version(), ...results },
    null,
    2,
  ),
);
