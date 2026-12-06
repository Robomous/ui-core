/**
 * The files of the router fixture in `consumer.test.ts`: a Vite + React Router
 * Data Mode app that consumes the packed tarball and keeps a `FilterParamsBar`
 * in the router's search params.
 *
 * They are strings, not files under `tests/`, because they import
 * `react-router`, which is installed only in the fixture and must never be a
 * dependency of this repository. The files stay plain JavaScript where they can
 * (the scripts) and TSX only where the app is, built by Vite the way an app is.
 */

/** The app: one route, a bar bound to `useSearchParams`, and the two ways it is rendered. */
export function spaSource(pkg: string): string {
  return [
    'import { createRoot } from "react-dom/client";',
    'import { renderToString } from "react-dom/server";',
    "import {",
    "  RouterProvider,",
    "  StaticRouterProvider,",
    "  createBrowserRouter,",
    "  createStaticHandler,",
    "  createStaticRouter,",
    "  useSearchParams,",
    "  type RouteObject,",
    '} from "react-router";',
    `import { FilterParamsBar, readFilterParams, writeFilterParams } from "${pkg}";`,
    "",
    "const filters = [",
    "  {",
    '    id: "status",',
    '    label: "Status",',
    '    options: [{ value: "running", label: "Running" }, { value: "done", label: "Done" }],',
    "  },",
    "  {",
    '    id: "site",',
    '    label: "Site",',
    '    options: [{ value: "berlin", label: "Berlin" }],',
    '    suggestion: "berlin",',
    "  },",
    "];",
    "const ids = filters.map((filter) => filter.id);",
    "",
    "function Jobs() {",
    "  const [searchParams, setSearchParams] = useSearchParams();",
    "  return (",
    "    <main>",
    "      <FilterParamsBar",
    "        filters={filters}",
    "        values={readFilterParams(searchParams, ids)}",
    "        onValuesChange={(next) =>",
    "          setSearchParams((prev) => writeFilterParams(prev, next, ids), { replace: true })",
    "        }",
    "      />",
    '      <output data-testid="query">{searchParams.toString()}</output>',
    "    </main>",
    "  );",
    "}",
    "",
    'export const routes: RouteObject[] = [{ path: "/", element: <Jobs /> }];',
    "",
    "export function mount(container: HTMLElement) {",
    "  const router = createBrowserRouter(routes);",
    "  const root = createRoot(container);",
    "  return { router, render: () => root.render(<RouterProvider router={router} />) };",
    "}",
    "",
    "export async function renderOnServer(url: string) {",
    "  const handler = createStaticHandler(routes);",
    "  const context = await handler.query(new Request(url));",
    '  if (context instanceof Response) throw new Error("unexpected redirect");',
    "  const router = createStaticRouter(handler.dataRoutes, context);",
    "  return renderToString(<StaticRouterProvider router={router} context={context} />);",
    "}",
    "",
  ].join("\n");
}

/** The browser entry `vite build` bundles. */
export const MAIN_SOURCE = [
  'import { mount } from "./src/spa";',
  'mount(document.getElementById("root")!).render();',
  "",
].join("\n");

export const INDEX_HTML = [
  "<!doctype html>",
  '<html lang="en"><body><div id="root"></div>',
  '<script type="module" src="/main.tsx"></script></body></html>',
  "",
].join("\n");

/** A client build: the whole app, the router and the tarball, bundled for a browser. */
export const CLIENT_BUILD_SCRIPT = [
  'import { build } from "vite";',
  "const result = await build({",
  "  root: process.cwd(),",
  "  configFile: false,",
  '  logLevel: "silent",',
  '  oxc: { jsx: { runtime: "automatic" } },',
  "  build: { write: false },",
  "});",
  "const outputs = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output);",
  'const chunks = outputs.filter((o) => o.type === "chunk");',
  "console.log(JSON.stringify({",
  "  chunks: chunks.length,",
  '  hasBar: chunks.some((c) => c.code.includes("filter-params-bar")),',
  '  hasRouter: chunks.some((c) => c.code.includes("createBrowserRouter") || c.code.includes("popstate")),',
  "}));",
  "",
].join("\n");

/** A server build of the app, for Node to import. Separate process: Vite sets NODE_ENV. */
export const SERVER_BUILD_SCRIPT = [
  'import { build } from "vite";',
  "await build({",
  "  root: process.cwd(),",
  "  configFile: false,",
  '  logLevel: "silent",',
  '  oxc: { jsx: { runtime: "automatic" } },',
  '  build: { ssr: "src/spa.tsx", outDir: "dist-ssr", target: "node24" },',
  "});",
  "",
].join("\n");

/**
 * Renders the server build, then mounts the app in jsdom at a URL with a filter
 * and an unrelated parameter, and drives it: remove the filter, apply a
 * suggestion, follow a router navigation. Prints what it saw as JSON.
 */
export const RUN_SCRIPT = [
  'import { JSDOM } from "jsdom";',
  'import { act } from "react";',
  "",
  "const dom = new JSDOM('<!doctype html><div id=\"root\"></div>', {",
  '  url: "http://localhost/?status=running&q=keep",',
  "  pretendToBeVisual: true,",
  "});",
  'for (const key of ["window", "document", "HTMLElement", "Element", "Node", "MutationObserver", "getComputedStyle", "Event", "KeyboardEvent", "MouseEvent"]) {',
  "  Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });",
  "}",
  'Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });',
  "globalThis.IS_REACT_ACT_ENVIRONMENT = true;",
  "",
  'const spa = await import("./dist-ssr/spa.js");',
  'const html = await spa.renderOnServer("http://localhost/?status=running&q=keep");',
  'const app = spa.mount(document.getElementById("root"));',
  "await act(async () => app.render());",
  'const text = () => document.getElementById("root").textContent;',
  "const seen = {",
  '  server: { pill: html.includes("Running"), unrelatedKept: html.includes("q=keep") },',
  "  initial: { text: text(), search: window.location.search, entries: window.history.length },",
  "};",
  "await act(async () =>",
  "  document.querySelector('[aria-label=\"Remove Status filter\"]').click(),",
  ");",
  "seen.afterRemove = {",
  "  text: text(),",
  "  window: window.location.search,",
  "  router: app.router.state.location.search,",
  "  entries: window.history.length,",
  "};",
  "await act(async () =>",
  '  [...document.querySelectorAll("button")].find((b) => b.textContent.includes("Berlin")).click(),',
  ");",
  "seen.afterSuggestion = {",
  "  window: window.location.search,",
  "  router: app.router.state.location.search,",
  '  query: document.querySelector("[data-testid=query]").textContent,',
  "};",
  'await act(async () => app.router.navigate("/?status=done&q=keep"));',
  "seen.afterNavigate = text();",
  "console.log(JSON.stringify(seen));",
  "process.exit(0);",
  "",
].join("\n");
