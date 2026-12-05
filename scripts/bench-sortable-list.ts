/**
 * How fast a 200-item SortableList responds in a real browser: mount time,
 * frames over 50 ms (long animation frames) and the time from each pointer move
 * or key press to the next frame while an item travels the whole list. Chromium
 * dispatches pointer moves just before a frame, so for the drag the slow-frame
 * count is the telling number. ADR 0001, *Proof-of-concept evaluation* (#34),
 * quotes its output.
 *
 *   pnpm build && node scripts/bench-sortable-list.ts [items]
 *
 * It bundles a page from `dist/` with the esbuild the baseline uses (React
 * included, production mode), opens it in Playwright's Chromium, and prints
 * JSON. Numbers depend on the machine; compare runs on one machine.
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
const COUNT = Number(process.argv[2] ?? 200);
const ROW = 40;

const entry = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { SortableList, SortableListItem } from "./dist/index.js";
const items = Array.from({ length: ${COUNT} }, (_, i) => "item-" + i);
const start = performance.now();
createRoot(document.getElementById("root")).render(
  h(SortableList, { "aria-label": "Bench", style: { display: "block", margin: 0, padding: 0 } },
    items.map((id) => h(SortableListItem, { key: id, value: id,
      style: { display: "block", height: "${ROW}px", boxSizing: "border-box", listStyle: "none" } }, id))));
requestAnimationFrame(() => requestAnimationFrame(() => { window.mounted = performance.now() - start; }));
// Frames that took over 50 ms (Chromium's long animation frames), per phase.
window.slowFrames = [];
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) window.slowFrames.push(entry.duration);
}).observe({ type: "long-animation-frame" });
// Input-to-frame latency: from an event to the frame after it is handled.
window.latency = { pointermove: [], keydown: [] };
for (const type of ["pointermove", "keydown"]) {
  document.addEventListener(type, () => {
    const at = performance.now();
    requestAnimationFrame(() => window.latency[type].push(performance.now() - at));
  }, true);
}
`;

const bundled = spawnSync(
  ESBUILD,
  [
    "--bundle",
    "--minify",
    "--format=esm",
    "--loader=js",
    '--define:process.env.NODE_ENV="production"',
  ],
  { cwd: REPO, input: entry, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
);
if (bundled.status !== 0) throw new Error(bundled.stderr);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: COUNT * ROW + 200 } });
await page.setContent(
  `<!doctype html><body style="margin:0"><div id="root"></div><script type="module">${bundled.stdout.replaceAll("</script", "<\\/script")}</script></body>`,
);
await page.waitForFunction(
  () => typeof (window as unknown as { mounted?: number }).mounted === "number",
);
const mounted = await page.evaluate(() => (window as unknown as { mounted: number }).mounted);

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
const slow = () =>
  page.evaluate(() => {
    const w = window as unknown as { slowFrames: number[] };
    const values = w.slowFrames;
    w.slowFrames = [];
    return { count: values.length, maxMs: values.length ? +Math.max(...values).toFixed(1) : 0 };
  });
const mountSlow = await slow();
const take = (type: "pointermove" | "keydown") =>
  page.evaluate((t) => {
    const w = window as unknown as { latency: Record<string, number[]> };
    const values = w.latency[t]!;
    w.latency[t] = [];
    return values;
  }, type);

// Pointer: drag the first item to the last place, one row per move.
const x = 100;
await page.mouse.move(x, ROW / 2);
await page.mouse.down();
await page.mouse.move(x, ROW / 2 + 6);
for (let row = 1; row < COUNT; row++) await page.mouse.move(x, row * ROW + ROW / 2);
// Past the last item's middle, so the drop lands after it.
await page.mouse.move(x, COUNT * ROW - 4);
await page.mouse.up();
const pointer = stats(await take("pointermove"));
const pointerSlow = await slow();
// The drop commits on pointerup; wait for it rather than read a stale order.
const lastIs = (text: string) =>
  page
    .waitForFunction(
      (t) => [...document.querySelectorAll("[role=option]")].at(-1)?.textContent === t,
      text,
      { timeout: 5000 },
    )
    .then(
      () => true,
      () => false,
    );
const dropped = await lastIs("item-0");

// Keyboard: pick the first item up and move it down the whole list.
await page.getByRole("option").first().focus();
await take("keydown");
await page.keyboard.press("Space");
for (let row = 1; row < COUNT; row++) await page.keyboard.press("ArrowDown");
await page.keyboard.press("Space");
const keyboard = stats(await take("keydown"));
const keyboardSlow = await slow();

await browser.close();
console.log(
  JSON.stringify(
    {
      items: COUNT,
      chromium: browser.version(),
      mountMs: +mounted.toFixed(1),
      framesOver50ms: { mount: mountSlow, drag: pointerSlow, keyboard: keyboardSlow },
      dropped,
      pointerMoveToFrameMs: pointer,
      keyToFrameMs: keyboard,
    },
    null,
    2,
  ),
);
