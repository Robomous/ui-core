/**
 * How Combobox (Base UI) and Command (cmdk) behave with a very large collection
 * in a real browser, and how the variants a consumer could reach for compare:
 * mount time, the time to open the list, the time from a key press to the
 * settled DOM and the next frame, and frames over 50 ms (long animation
 * frames). ADR 0001, *Combobox and Command evaluation* (#38), quotes its output.
 *
 *   pnpm build && node scripts/bench-combobox-command.ts [items] [scenario...]
 *
 * `items` is a number or a comma list (default `1000,10000`); the scenarios
 * named after it narrow the run (default: all). `BENCH_RUNS` sets how many
 * times each is repeated, each in a fresh page (default 3); a number in the
 * output is the median of the runs, and a `max` is the largest of them.
 *
 * It bundles one page from `dist/` with the esbuild the baseline uses (React
 * included, production mode), opens it in Playwright's Chromium and prints
 * JSON. Numbers depend on the machine; compare runs on one machine.
 *
 * Scenarios, all with the same collection (`{ value, label }`, "Item 1"…):
 *
 * - `combobox`: our Combobox as it ships, every match rendered.
 * - `combobox-limit`: the same with Base UI's `limit={100}`.
 * - `combobox-virtual`: the same, virtualized with `createVirtualizer` from
 *   `@ui-sdk/core` through Base UI's `virtualized` prop. Only this file does it.
 * - `command`: our Command as it ships, in one group, cmdk's own filter.
 * - `command-limit`: the same with `shouldFilter={false}`, our own `contains`
 *   filter and at most 100 results rendered.
 * - `uisdk-combobox`, `uisdk-combobox-virtual`, `uisdk-command`,
 *   `uisdk-command-virtual`: `@ui-sdk/react`'s Combobox and Command, with
 *   `items` as data, and with the windowing recipe from their docs. For
 *   comparison only: ADR 0001 does not adopt them.
 *
 * What it does in each page: mount (a Combobox is closed, a Command is its own
 * always-open list), open (Combobox only: a click on the input), ten ArrowDown
 * presses, then the text "item 98" typed key by key (the first five keys still
 * match every item, "9" and "8" narrow to about a tenth and a hundredth) and two
 * Backspaces (the second brings every item back). A step's time runs from the
 * key or pointer event to the frame after the last DOM change it caused, so a
 * list that re-renders late is not read as fast. The page has a little
 * hand-written CSS in place of the compiled theme: a bounded, scrolling list
 * with 28 px rows, which is what the theme gives them.
 */
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium, type Page } from "@playwright/test";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ESBUILD = path.join(
  REPO,
  "node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild/bin/esbuild",
);
const SIZES = (process.argv[2] ?? "1000,10000").split(",").map(Number);
const ALL = [
  "combobox",
  "combobox-limit",
  "combobox-virtual",
  "command",
  "command-limit",
  "uisdk-combobox",
  "uisdk-combobox-virtual",
  "uisdk-command",
  "uisdk-command-virtual",
] as const;
const picked = process.argv.slice(3);
const SCENARIOS = picked.length ? picked : [...ALL];
const RUNS = Number(process.env.BENCH_RUNS ?? 3);
const TYPED = "item 98";
const WIDE_KEYS = 5;

for (const size of SIZES) if (!Number.isInteger(size) || size < 1) throw new Error("bad items");
for (const name of SCENARIOS)
  if (!(ALL as readonly string[]).includes(name)) throw new Error(`unknown scenario ${name}`);

const entry = `
import { createElement as h, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import * as Ours from "./dist/index.js";
import { Combobox as Base } from "@base-ui/react";
import { createVirtualizer } from "@ui-sdk/core";
import * as UC from "@ui-sdk/react/combobox";
import * as UK from "@ui-sdk/react/command";

const N = window.__N;
const SCENARIO = window.__SCENARIO;
const ROW = 28;
const ITEMS = Array.from({ length: N }, (_, i) => ({ value: "item-" + (i + 1), label: "Item " + (i + 1) }));

// Our Combobox with Base UI's virtualized mode, rows placed by createVirtualizer.
function VirtualRows({ virtualRef }) {
  const filtered = Base.useFilteredItems();
  const inner = useRef(null);
  const count = useRef(filtered.length);
  count.current = filtered.length;
  const virtual = useMemo(
    () => createVirtualizer({ count: () => count.current, estimate: () => ROW, overscan: 6 }),
    [],
  );
  virtualRef.current = virtual;
  useEffect(() => virtual.connect(inner.current.parentElement), [virtual]);
  useEffect(() => virtual.refresh(), [virtual, filtered.length]);
  const rows = useSyncExternalStore(virtual.subscribe, virtual.items, virtual.items);
  const size = useSyncExternalStore(virtual.subscribe, virtual.size, virtual.size);
  return h("div", { ref: inner, style: { height: size, position: "relative" } },
    rows.map((row) => {
      const item = filtered[row.index];
      if (!item) return null;
      return h(Ours.ComboboxItem, {
        key: item.value, value: item, index: row.index,
        "aria-setsize": filtered.length, "aria-posinset": row.index + 1,
        style: { position: "absolute", top: 0, left: 0, right: 0, height: ROW, transform: "translateY(" + row.start + "px)" },
      }, item.label);
    }));
}

function ComboboxVirtual() {
  const virtualRef = useRef(null);
  return h(Ours.Combobox, {
      items: ITEMS, virtualized: true,
      onItemHighlighted: (item, details) => {
        if (item && details.reason === "keyboard") virtualRef.current?.scrollToIndex(details.index);
      },
    },
    h(Ours.ComboboxInput, { "aria-label": "Item" }),
    h(Ours.ComboboxContent, null,
      h(Ours.ComboboxEmpty, null, "No items"),
      h(Ours.ComboboxList, null, h(VirtualRows, { virtualRef }))));
}

function ComboboxPlain({ limit }) {
  return h(Ours.Combobox, { items: ITEMS, limit },
    h(Ours.ComboboxInput, { "aria-label": "Item" }),
    h(Ours.ComboboxContent, null,
      h(Ours.ComboboxEmpty, null, "No items"),
      h(Ours.ComboboxList, null, (item) =>
        h(Ours.ComboboxItem, { key: item.value, value: item }, item.label))));
}

function CommandPlain() {
  return h(Ours.Command, { label: "Commands" },
    h(Ours.CommandInput, { "aria-label": "Search" }),
    h(Ours.CommandList, null,
      h(Ours.CommandEmpty, null, "No results"),
      h(Ours.CommandGroup, { heading: "Items" },
        ITEMS.map((item) => h(Ours.CommandItem, { key: item.value, value: item.label }, item.label)))));
}

function CommandLimit() {
  const [search, setSearch] = useState("");
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    const out = [];
    for (const item of ITEMS) {
      if (item.label.toLowerCase().includes(q)) out.push(item);
      if (out.length === 100) break;
    }
    return out;
  }, [search]);
  return h(Ours.Command, { label: "Commands", shouldFilter: false },
    h(Ours.CommandInput, { "aria-label": "Search", value: search, onValueChange: setSearch }),
    h(Ours.CommandList, null,
      shown.length === 0 ? h(Ours.CommandEmpty, null, "No results") : null,
      h(Ours.CommandGroup, { heading: "Items" },
        shown.map((item) => h(Ours.CommandItem, { key: item.value, value: item.label }, item.label)))));
}

function UiSdkCombobox() {
  return h(UC.Combobox, { items: ITEMS },
    h(UC.ComboboxInput, { "aria-label": "Item" }),
    h(UC.ComboboxContent, null,
      h(UC.ComboboxEmpty, null, "No items"),
      h(UC.ComboboxList)));
}

// The windowing recipe of @ui-sdk/react's Combobox page ("Virtualized").
function UiSdkComboboxVirtual() {
  const scroller = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const height = 288;
  return h(UC.Combobox, {
      items: ITEMS,
      onHighlight: (value, { index }) => {
        const el = scroller.current;
        if (!el || index < 0) return;
        const top = index * ROW;
        if (top < el.scrollTop) el.scrollTop = top;
        else if (top + ROW > el.scrollTop + el.clientHeight) el.scrollTop = top + ROW - el.clientHeight;
      },
    },
    h(UC.ComboboxInput, { "aria-label": "Item" }),
    h(UC.ComboboxContent, null,
      h(UC.ComboboxEmpty, null, "No items"),
      h("div", { ref: scroller, style: { maxHeight: height, overflow: "auto" }, onScroll: (e) => setScrollTop(e.currentTarget.scrollTop) },
        h(UC.ComboboxList, { style: { maxHeight: "none", overflow: "visible" } }, (state) => {
          const items = state.items;
          const start = Math.max(0, Math.floor(scrollTop / ROW) - 4);
          const end = Math.min(items.length, Math.ceil((scrollTop + height) / ROW) + 4);
          return h("div", { style: { height: items.length * ROW, position: "relative" } },
            items.slice(start, end).map((item, offset) =>
              h(UC.ComboboxItem, { key: item.value, value: item.value, label: item.label, index: start + offset,
                style: { position: "absolute", left: 0, right: 0, top: (start + offset) * ROW, height: ROW } }, item.label)));
        }))));
}

function UiSdkCommand() {
  return h(UK.Command, { items: ITEMS },
    h(UK.CommandInput, { "aria-label": "Search" }),
    h(UK.CommandList));
}

// The windowing recipe of @ui-sdk/react's Command page ("Virtualized").
function UiSdkCommandVirtual() {
  const scroller = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const height = 288;
  return h(UK.Command, {
      items: ITEMS,
      onValueChange: (value, { index }) => {
        const el = scroller.current;
        if (!el || index < 0) return;
        const top = index * ROW;
        if (top < el.scrollTop) el.scrollTop = top;
        else if (top + ROW > el.scrollTop + el.clientHeight) el.scrollTop = top + ROW - el.clientHeight;
      },
    },
    h(UK.CommandInput, { "aria-label": "Search" }),
    h("div", { ref: scroller, style: { maxHeight: height, overflow: "auto" }, onScroll: (e) => setScrollTop(e.currentTarget.scrollTop) },
      h(UK.CommandList, { style: { maxHeight: "none", overflow: "visible" } }, (state) => {
        const start = Math.max(0, Math.floor(scrollTop / ROW) - 4);
        const end = Math.min(state.items.length, Math.ceil((scrollTop + height) / ROW) + 4);
        return h("div", { style: { height: state.items.length * ROW, position: "relative" } },
          state.items.slice(start, end).map((item, offset) =>
            h(UK.CommandItem, { key: item.value, value: item.value, label: item.label, index: start + offset,
              style: { position: "absolute", left: 0, right: 0, top: (start + offset) * ROW, height: ROW } }, item.label)));
      })));
}

const VIEWS = {
  "combobox": () => h(ComboboxPlain, {}),
  "combobox-limit": () => h(ComboboxPlain, { limit: 100 }),
  "combobox-virtual": () => h(ComboboxVirtual),
  "command": () => h(CommandPlain),
  "command-limit": () => h(CommandLimit),
  "uisdk-combobox": () => h(UiSdkCombobox),
  "uisdk-combobox-virtual": () => h(UiSdkComboboxVirtual),
  "uisdk-command": () => h(UiSdkCommand),
  "uisdk-command-virtual": () => h(UiSdkCommandVirtual),
};

// Long animation frames, tagged with the step the page is in.
window.step = "mount";
window.slow = [];
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) window.slow.push({ step: window.step, ms: entry.duration });
}).observe({ type: "long-animation-frame" });

// A step runs from its key or pointer event to the frame after the last DOM change,
// or to the frame after the event when nothing changed.
let armed = false;
let t0 = 0;
let endAt = 0;
let changes = 0;
const note = () => {
  changes++;
  frame();
};
const frame = () => requestAnimationFrame(() => setTimeout(() => { endAt = performance.now(); }, 0));
new MutationObserver(note).observe(document.body, {
  childList: true, subtree: true, characterData: true,
  attributes: true, attributeFilter: ["aria-selected", "aria-activedescendant", "data-selected", "data-highlighted"],
});
for (const type of ["keydown", "pointerdown"]) {
  document.addEventListener(type, (e) => { if (armed) { t0 = e.timeStamp; armed = false; frame(); } }, true);
}
window.arm = (step) => { window.step = step; armed = true; t0 = 0; endAt = 0; changes = 0; };
window.settled = () => new Promise((resolve) => {
  let seen = -1;
  const poll = () => {
    if (endAt === seen && endAt !== 0) resolve({ ms: endAt - t0, changes });
    else if (endAt === 0 && seen === 0) resolve({ ms: null, changes });
    else { seen = endAt; setTimeout(poll, 200); }
  };
  setTimeout(poll, 200);
});

const start = performance.now();
createRoot(document.getElementById("root")).render(VIEWS[SCENARIO]());
requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => {
  window.mounted = performance.now() - start;
}, 0)));
`;

const bundled = spawnSync(
  ESBUILD,
  [
    "--bundle",
    ...(process.env.BENCH_DEBUG ? [] : ["--minify"]),
    "--format=esm",
    "--loader=js",
    '--define:process.env.NODE_ENV="production"',
  ],
  { cwd: REPO, input: entry, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 },
);
if (bundled.status !== 0) throw new Error(bundled.stderr);

const CSS = `
  body { margin: 0; font: 12px/1.5 system-ui, sans-serif; }
  #root { width: 320px; padding: 8px; }
  [data-slot=combobox-list], [data-slot=command-list] { max-height: 288px; overflow-y: auto; position: relative; }
  [data-slot=combobox-item], [data-slot=command-item] { display: flex; align-items: center; min-height: 28px; box-sizing: border-box; padding: 0 8px; }
  [data-slot=combobox-content] { background: #fff; border: 1px solid #ccc; width: 320px; }
`;

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
};
const round = (n: number) => +n.toFixed(1);

type Step = { ms: number | null; changes: number };
interface Run {
  mountMs: number;
  openMs: number | null;
  optionsOpen: number;
  arrowMs: number;
  wideKeyMs: number;
  narrowKeyMs: number;
  widenMs: number;
  maxStepMs: number;
  optionsWide: number;
  highlightedAfter50: string;
  longFrames: number;
  maxLongFrameMs: number;
  longFramesByStep: Record<string, number>;
}

const browser = await chromium.launch();

async function once(scenario: string, size: number): Promise<Run> {
  const page: Page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const failed: string[] = [];
  const crashed = new Promise<never>((_, reject) => page.on("pageerror", reject));
  crashed.catch(() => undefined);
  page.on("console", (message) => {
    if (message.type() === "error") failed.push(message.text());
  });
  await page.setContent(
    `<!doctype html><style>${CSS}</style><body><div id="root"></div><script>window.__N = ${size}; window.__SCENARIO = ${JSON.stringify(scenario)};</script><script type="module">${bundled.stdout.replaceAll("</script", "<\\/script")}</script></body>`,
  );
  await Promise.race([
    page.waitForFunction(
      () => typeof (window as unknown as { mounted?: number }).mounted === "number",
      undefined,
      { timeout: 120_000 },
    ),
    crashed,
  ]);
  const mountMs = await page.evaluate(() => (window as unknown as { mounted: number }).mounted);
  const options = () => page.locator("[role=option]").count();
  const arm = (step: string) =>
    page.evaluate((s) => (window as unknown as { arm(s: string): void }).arm(s), step);
  const settled = (): Promise<Step> =>
    page.evaluate(() => (window as unknown as { settled(): Promise<Step> }).settled());

  const input = page.getByRole("combobox");
  const isCombobox = scenario.includes("combobox");
  let openMs: number | null = null;
  await arm("open");
  if (isCombobox) {
    await input.click();
    openMs = (await settled()).ms;
  } else {
    await input.focus();
  }
  const optionsOpen = await options();
  if (optionsOpen === 0) failed.push("no options after opening");

  const key = async (step: string, name: string) => {
    await arm(step);
    await page.keyboard.press(name);
    return settled();
  };
  const arrow: number[] = [];
  for (let i = 0; i < 10; i++) arrow.push((await key("arrow", "ArrowDown")).ms ?? 0);

  // Keys the benchmark does not time: go well past what is rendered, then check
  // that the highlighted option exists, reads as the 51st item and is on screen.
  for (let i = 0; i < 40; i++) await page.keyboard.press("ArrowDown");
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 300)));
  const reached = await page.evaluate(() => {
    const id = document.querySelector("[role=combobox]")?.getAttribute("aria-activedescendant");
    const option = id ? document.getElementById(id) : null;
    const scroller = option?.closest(
      "[data-slot=combobox-list], [data-slot=command-list], [style*=overflow]",
    );
    const box = option?.getBoundingClientRect();
    const view = scroller?.getBoundingClientRect();
    return {
      text: option?.textContent ?? null,
      onScreen: !!box && !!view && box.top >= view.top - 1 && box.bottom <= view.bottom + 1,
    };
  });
  if (!reached.text || !reached.onScreen)
    failed.push(`highlight lost after 50 ArrowDown: ${JSON.stringify(reached)}`);

  const typed: number[] = [];
  for (const char of TYPED)
    typed.push((await key("filter", char === " " ? "Space" : char)).ms ?? 0);
  const optionsNarrow = await options();
  await key("filter", "Backspace");
  const back = await key("widen", "Backspace");
  const optionsWide = await options();
  if (optionsNarrow === 0) failed.push("no options after typing");

  const slow = await page.evaluate(
    () => (window as unknown as { slow: { step: string; ms: number }[] }).slow,
  );
  await page.close();
  if (failed.length) throw new Error(`${scenario} ${size}: ${failed.join("; ")}`);

  const byStep: Record<string, number> = {};
  for (const entry of slow) byStep[entry.step] = (byStep[entry.step] ?? 0) + 1;
  const all = [...arrow, ...typed, back.ms ?? 0];
  return {
    mountMs,
    openMs,
    optionsOpen,
    arrowMs: median(arrow),
    wideKeyMs: median(typed.slice(0, WIDE_KEYS)),
    narrowKeyMs: median(typed.slice(WIDE_KEYS)),
    widenMs: back.ms ?? 0,
    maxStepMs: Math.max(...all, openMs ?? 0),
    optionsWide,
    highlightedAfter50: reached.text ?? "",
    longFrames: slow.length,
    maxLongFrameMs: slow.length ? Math.max(...slow.map((entry) => entry.ms)) : 0,
    longFramesByStep: byStep,
  };
}

const results = [];
for (const size of SIZES) {
  for (const scenario of SCENARIOS) {
    const runs: Run[] = [];
    for (let i = 0; i < RUNS; i++) runs.push(await once(scenario, size));
    const med = (pick: (run: Run) => number | null) => {
      const values = runs.map(pick).filter((v): v is number => v !== null);
      return values.length ? round(median(values)) : null;
    };
    const steps = new Set(runs.flatMap((run) => Object.keys(run.longFramesByStep)));
    results.push({
      items: size,
      scenario,
      runs: RUNS,
      mountMs: med((r) => r.mountMs),
      openMs: med((r) => r.openMs),
      optionsRenderedOpen: med((r) => r.optionsOpen),
      arrowDownMs: med((r) => r.arrowMs),
      filterWideKeyMs: med((r) => r.wideKeyMs),
      filterNarrowKeyMs: med((r) => r.narrowKeyMs),
      widenToAllMs: med((r) => r.widenMs),
      optionsRenderedWide: med((r) => r.optionsWide),
      highlightedAfter50ArrowDown: runs[0]!.highlightedAfter50,
      slowestStepMs: round(Math.max(...runs.map((r) => r.maxStepMs))),
      framesOver50ms: med((r) => r.longFrames),
      maxFrameMs: round(Math.max(...runs.map((r) => r.maxLongFrameMs))),
      framesOver50msByStep: Object.fromEntries(
        [...steps].map((s) => [s, median(runs.map((r) => r.longFramesByStep[s] ?? 0))]),
      ),
    });
  }
}

const version = browser.version();
await browser.close();
console.log(
  JSON.stringify(
    {
      machine: `${os.cpus()[0]?.model}, ${Math.round(os.totalmem() / 2 ** 30)} GB, ${os.platform()} ${os.arch()}`,
      node: process.version,
      chromium: version,
      typed: TYPED,
      results,
    },
    null,
    2,
  ),
);
