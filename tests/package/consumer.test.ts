// @vitest-environment node
/**
 * The package as a consumer meets it.
 *
 * Everything else in this repository reads source files. This test builds the
 * package, packs it the way `npm publish` would, installs the tarball into a
 * throwaway consumer and asks the tools a consumer actually runs: does a real
 * Tailwind CSS 4 compile the stylesheet and emit the components' utilities; does
 * Node import the entry; does a bundler keep a Button-only import small. It is
 * the check that would have caught 0.2.0, whose `@source` pointed one directory
 * too shallow while every source-level check stayed green.
 *
 * It is also where 0.7.0 is held to 0.6.0: every export of
 * `docs/architecture/public-api-0.6.json` must still be there in the packed
 * entry, at runtime and in its declarations; the Button-only bundle is measured
 * against the number in `docs/architecture/baseline-0.6.md`; and a Vite + React
 * Router app, with the router installed only in that fixture, consumes the
 * tarball and keeps a FilterParamsBar in its search params.
 *
 * DataTable is exported from the main entry, on TanStack Table, a dependency
 * of the package (0.7, #290). The consumer renders a DataTable from the main
 * entry; the built graph is walked to prove only DataTable's module reaches a
 * `@tanstack` module, a Button-only bundle is held to carry none of it, and a
 * DataTable bundle reports what TanStack Table costs.
 *
 * Slow and network-bound (the consumer installs from the registry), so it runs
 * as its own vitest project: `pnpm test:package`.
 */

import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  APPROVED_REMOVALS,
  missingExports,
  readExportKinds,
  readPublicApi,
  type PublicApi,
} from "../../scripts/public-api";
import { RSC_HOOKS, RSC_PROBE, RSC_REGISTER, parseRscProbe, type RscProbe } from "./react-server";
import {
  CLIENT_BUILD_SCRIPT,
  INDEX_HTML,
  MAIN_SOURCE,
  RUN_SCRIPT,
  SERVER_BUILD_SCRIPT,
  spaSource,
} from "./router-spa";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const manifest = JSON.parse(readFileSync(path.join(REPO, "package.json"), "utf8")) as {
  name: string;
  dependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};

const catalog = Object.fromEntries(
  [
    ...readFileSync(path.join(REPO, "pnpm-workspace.yaml"), "utf8")
      .match(/^catalog:\n((?: {2}.*\n)+)/m)![1]!
      .matchAll(/^ {2}"?([^":]+)"?: (.+)$/gm),
  ].map(([, name, range]) => [name, range]),
) as Record<string, string>;
for (const [name, range] of Object.entries(manifest.devDependencies)) {
  if (range === "catalog:") manifest.devDependencies[name] = catalog[name]!;
}
const baseline = JSON.parse(
  readFileSync(path.join(REPO, "docs", "architecture", "public-api-0.6.json"), "utf8"),
) as PublicApi;

/**
 * The 0.6.0 Button-only bundle, from `docs/architecture/baseline-0.6.md`
 * (*Consumer bundle cost*): esbuild 0.28.2, `--bundle --minify --format=esm`,
 * React external, then gzip -9. The consumer pins the same esbuild so the two
 * numbers are measured the same way.
 */
const ESBUILD = "0.28.2";
const BUTTON_0_6 = { minified: 53_831, gzip: 17_609 };
/** What a Button-only bundle may grow by before it is a regression to look at. */
const BUNDLE_HEADROOM = 1.05;

/** The first `node_modules/<name>/package.json` found walking up from `from`, as Node would. */
function resolvePackage(
  from: string,
  name: string,
): {
  dir: string;
  json: { version: string; type?: string; exports?: unknown };
} {
  for (let dir = from; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, "node_modules", ...name.split("/"), "package.json");
    try {
      return { dir: path.dirname(candidate), json: JSON.parse(readFileSync(candidate, "utf8")) };
    } catch {
      if (path.dirname(dir) === dir) throw new Error(`${name} does not resolve from ${from}`);
    }
  }
}

/** Run a command, failing the test with its full output if it exits non-zero. */
function run(command: string, args: string[], cwd: string): string {
  // On Windows `pnpm` is a .cmd shim, which Node refuses to spawn without a shell.
  const shell = process.platform === "win32";
  const quoted = shell ? args.map((arg) => (/\s/.test(arg) ? `"${arg}"` : arg)) : args;
  const result = spawnSync(command, quoted, {
    cwd,
    encoding: "utf8",
    shell,
    env: { ...process.env, CI: "1", NO_COLOR: "1" },
    maxBuffer: 64 * 1024 * 1024,
  });
  expect(
    result.status,
    `${command} ${args.join(" ")} (in ${cwd}) exited ${result.status}\n${result.stdout}\n${result.stderr}`,
  ).toBe(0);
  return result.stdout;
}

/** Every file under `dir`, as paths relative to it with forward slashes. */
function filesUnder(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(dir, path.join(entry.parentPath, entry.name)).replaceAll("\\", "/"),
    );
}

function parseModule(file: string, source: string): ts.SourceFile {
  return ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
}

/** Whether a module's first statement is the `"use client"` directive, read from the AST. */
function startsWithUseClient(sourceFile: ts.SourceFile): boolean {
  const first = sourceFile.statements[0];
  return (
    first !== undefined &&
    ts.isExpressionStatement(first) &&
    ts.isStringLiteral(first.expression) &&
    first.expression.text === "use client"
  );
}

/**
 * The modules reachable from `entry` through relative imports and re-exports (static and
 * dynamic), and every bare specifier they import: the graph a bundler or Node would load from it.
 */
function importGraph(entry: string): { modules: string[]; bare: string[] } {
  const modules = new Set<string>();
  const bare = new Set<string>();
  const visit = (file: string) => {
    if (modules.has(file)) return;
    modules.add(file);
    const sourceFile = parseModule(file, readFileSync(file, "utf8"));
    const follow = (specifier: string) => {
      if (specifier.startsWith(".")) visit(path.resolve(path.dirname(file), specifier));
      else bare.add(specifier);
    };
    const walk = (node: ts.Node) => {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier)
      ) {
        follow(node.moduleSpecifier.text);
      } else if (
        ts.isCallExpression(node) &&
        node.expression.kind === ts.SyntaxKind.ImportKeyword &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0])
      ) {
        follow(node.arguments[0].text);
      }
      ts.forEachChild(node, walk);
    };
    walk(sourceFile);
  };
  visit(entry);
  return { modules: [...modules], bare: [...bare] };
}

const consumer = mkdtempSync(path.join(os.tmpdir(), "ui-core-consumer-"));
const routerApp = mkdtempSync(path.join(os.tmpdir(), "ui-core-router-app-"));
let css = "";
/** `css` after a production lightningcss minify (`minify.mjs` in the consumer). */
let minified = "";
let installed = "";

beforeAll(() => {
  run("pnpm", ["build"], REPO);
  run("pnpm", ["pack", "--pack-destination", consumer], REPO);
  const tarball = readdirSync(consumer).find((name) => name.endsWith(".tgz"));
  expect(tarball, "pnpm pack produced no tarball").toBeTruthy();
  copyFileSync(path.join(consumer, tarball!), path.join(consumer, "ui-core.tgz"));

  const dev = manifest.devDependencies;
  writeFileSync(
    path.join(consumer, "package.json"),
    JSON.stringify(
      {
        name: "ui-core-consumer",
        private: true,
        type: "module",
        dependencies: {
          [manifest.name]: "file:./ui-core.tgz",
          react: dev.react,
          "react-dom": dev["react-dom"],
          // The fixture's stand-in for a server bundle (see ./react-server); never a dependency of the package.
          "react-server-dom-webpack": dev.react,
        },
        devDependencies: {
          tailwindcss: dev.tailwindcss,
          "@tailwindcss/cli": dev.tailwindcss,
          "@types/react": dev["@types/react"],
          esbuild: ESBUILD,
          vite: "^8.0.0",
        },
      },
      null,
      2,
    ),
  );

  mkdirSync(path.join(consumer, "src"));
  // The consumer's stylesheet: import ours, scan its own sources. Nothing else.
  writeFileSync(
    path.join(consumer, "src", "app.css"),
    `@import "${manifest.name}/styles.css";\n@source "./";\n`,
  );
  // Its one screen. The wrapper names utilities the design system does not
  // have — a closed grey scale, bare white and the brand — which the compiled
  // CSS must not contain; two from the kept Tailwind scales, which it must; and
  // `font-mono`, which has to compile to the bundled Geist Mono.
  writeFileSync(
    path.join(consumer, "src", "App.tsx"),
    [
      `import { Badge, Button } from "${manifest.name}";`,
      "export function App() {",
      "  return (",
      '    <div className="bg-slate-500 border-gray-200 bg-white bg-brand bg-red-500 text-emerald-700 p-4 font-mono">',
      "      <Button>Go</Button>",
      '      <Badge variant="success">ok</Badge>',
      "    </div>",
      "  );",
      "}",
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(consumer, "src", "entry.ts"),
    `export { Button } from "${manifest.name}";\n`,
  );
  writeFileSync(
    path.join(consumer, "src", "icon-entry.ts"),
    `export { CheckIcon } from "${manifest.name}/icons";\n`,
  );
  // Everything the main entry exports, for a bundle of the whole of it.
  writeFileSync(path.join(consumer, "src", "main-entry.ts"), `export * from "${manifest.name}";\n`);
  // A DataTable rendered on the server from the main entry: sorted, selectable and paged.
  writeFileSync(
    path.join(consumer, "data-table.mjs"),
    [
      'import { createElement as h } from "react";',
      'import { renderToStaticMarkup } from "react-dom/server";',
      "import {",
      "  DataTable, DataTableContent, DataTableFilter, DataTablePagination, DataTableToolbar,",
      "  DataTableViewOptions, createDataTableColumnHelper,",
      `} from "${manifest.name}";`,
      "const column = createDataTableColumnHelper();",
      "const columns = column.columns([",
      '  column.accessor("name", { header: "Name" }),',
      '  column.accessor("score", { header: "Score", meta: { align: "end" } }),',
      "]);",
      "const data = Array.from({ length: 12 }, (_, i) => ({ name: `Item ${i + 1}`, score: i }));",
      "console.log(renderToStaticMarkup(h(DataTable, {",
      '  columns, data, selectable: true, defaultSorting: [{ id: "score", desc: true }],',
      "},",
      "  h(DataTableToolbar, null, h(DataTableFilter, null), h(DataTableViewOptions, null)),",
      '  h(DataTableContent, { "aria-label": "Items" }, h(DataTablePagination, null)),',
      ")));",
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(consumer, "render.mjs"),
    [
      'import { createElement } from "react";',
      'import { renderToStaticMarkup } from "react-dom/server";',
      "import {",
      "  Badge, Button, NumberStepper, NumberStepperDecrement, NumberStepperIncrement,",
      "  NumberStepperInput, Sidebar, SidebarProvider, SortableList, SortableListItem,",
      `} from "${manifest.name}";`,
      'console.log(renderToStaticMarkup(createElement(Button, null, "Go")));',
      'console.log(renderToStaticMarkup(createElement(Badge, { variant: "success" }, "ok")));',
      // The Sidebar is written with `@/` imports; if the build left one in dist
      // this import chain breaks under Node.
      "console.log(renderToStaticMarkup(createElement(SidebarProvider, null,",
      '  createElement(Sidebar, { collapsible: "none" }, "nav"))));',
      // SortableList is the one component on UI SDK: its core and React adapter
      // must resolve from the tarball's dependencies and render on the server.
      'console.log(renderToStaticMarkup(createElement(SortableList, { "aria-label": "Steps" },',
      '  createElement(SortableListItem, { value: "a" }, "Alpha"),',
      '  createElement(SortableListItem, { value: "b" }, "Bravo"))));',
      // NumberStepper is Base UI's NumberField: it must resolve and render from the tarball.
      "console.log(renderToStaticMarkup(createElement(NumberStepper, { defaultValue: 25 },",
      "  createElement(NumberStepperDecrement),",
      '  createElement(NumberStepperInput, { "aria-label": "Count" }),',
      "  createElement(NumberStepperIncrement))));",
      `const { CheckIcon } = await import("${manifest.name}/icons");`,
      "console.log(renderToStaticMarkup(createElement(CheckIcon)));",
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(consumer, "bundle.mjs"),
    [
      'import { build } from "vite";',
      "const result = await build({",
      "  root: process.cwd(),",
      "  configFile: false,",
      '  logLevel: "silent",',
      "  build: {",
      "    write: false,",
      "    minify: false,",
      // The entry to bundle is the first argument: the Button-only one by default.
      '    lib: { entry: process.argv[2] ?? "src/entry.ts", formats: ["es"], fileName: "entry" },',
      "    rollupOptions: { external: [/^react(\\/|$)/, /^react-dom(\\/|$)/] },",
      "  },",
      "});",
      "const outputs = Array.isArray(result) ? result : [result];",
      "const ids = outputs.flatMap((o) => o.output.flatMap((c) => c.moduleIds ?? []));",
      "console.log(JSON.stringify(ids));",
      "",
    ].join("\n"),
  );

  // The React Server Components probe and the loader hooks it runs under.
  writeFileSync(path.join(consumer, "rsc-hooks.mjs"), RSC_HOOKS);
  writeFileSync(path.join(consumer, "rsc-register.mjs"), RSC_REGISTER);
  writeFileSync(path.join(consumer, "rsc-probe.mjs"), RSC_PROBE);

  // What the packed entry exports at runtime.
  writeFileSync(
    path.join(consumer, "exports.mjs"),
    [
      `import * as ui from "${manifest.name}";`,
      `import * as icons from "${manifest.name}/icons";`,
      "console.log(JSON.stringify({ main: Object.keys(ui), icons: Object.keys(icons).length }));",
      "",
    ].join("\n"),
  );
  // The bundle cost, measured with esbuild: the bundler 0.6's number was taken
  // with. Reports the modules that put code in the output; esbuild also parses
  // modules it then drops, and those are not bundled.
  writeFileSync(
    path.join(consumer, "measure.mjs"),
    [
      'import { build } from "esbuild";',
      'import { gzipSync } from "node:zlib";',
      'import { writeFileSync } from "node:fs";',
      // `--no-tanstack` leaves TanStack Table out of the bundle, so a second build measures it.
      "const args = process.argv.slice(2);",
      "const names = args.filter((arg) => !arg.startsWith('--')).join(', ');",
      "const external = ['react', 'react-dom', 'react/jsx-runtime'];",
      "if (args.includes('--no-tanstack')) external.push('@tanstack/*');",
      `writeFileSync("probe.mjs", "export { " + names + " } from \\"${manifest.name}\\";\\n");`,
      "const result = await build({",
      '  entryPoints: ["probe.mjs"], bundle: true, minify: true, format: "esm", write: false,',
      '  metafile: true, outfile: "out.js", external,',
      "});",
      "const code = result.outputFiles[0].contents;",
      'const bundled = Object.entries(result.metafile.outputs["out.js"].inputs)',
      "  .filter(([, input]) => input.bytesInOutput > 0).map(([id]) => id);",
      "console.log(JSON.stringify({",
      "  minified: code.length, gzip: gzipSync(code, { level: 9 }).length, bundled,",
      "}));",
      "",
    ].join("\n"),
  );

  run("pnpm", ["install", "--ignore-scripts"], consumer);
  run("pnpm", ["exec", "tailwindcss", "-i", "src/app.css", "-o", "dist/app.css"], consumer);
  css = readFileSync(path.join(consumer, "dist", "app.css"), "utf8");
  // A production minify as an app's bundler runs it: lightningcss, the one Vite resolves, with
  // targets at Chrome 120, where it folds `animation-timeline` into the `animation` shorthand.
  writeFileSync(
    path.join(consumer, "minify.mjs"),
    [
      'import { createRequire } from "node:module";',
      'import { readFileSync, writeFileSync } from "node:fs";',
      'const fromVite = createRequire(createRequire(import.meta.url).resolve("vite/package.json"));',
      'const { transform } = fromVite("lightningcss");',
      "const out = transform({",
      '  filename: "app.css", code: readFileSync("dist/app.css"), minify: true,',
      "  targets: { chrome: 120 << 16, safari: 17 << 16, firefox: 120 << 16 },",
      "});",
      'writeFileSync("dist/app.min.css", out.code);',
      "",
    ].join("\n"),
  );
  run("node", ["minify.mjs"], consumer);
  minified = readFileSync(path.join(consumer, "dist", "app.min.css"), "utf8");
  installed = realpathSync(path.join(consumer, "node_modules", ...manifest.name.split("/")));
});

afterAll(() => {
  try {
    rmSync(consumer, { recursive: true, force: true, maxRetries: 3 });
    rmSync(routerApp, { recursive: true, force: true, maxRetries: 3 });
  } catch {
    // A Windows handle can outlive the process that held it; a leftover temp
    // directory is not a failure of the package.
  }
});

describe("the published files", () => {
  it("ship the entry, the stylesheet, the component sources and the agent docs, and nothing repository-only", () => {
    const files = filesUnder(installed);
    expect(files).toContain("dist/index.js");
    expect(files).toContain("dist/index.d.ts");
    expect(files).toContain("dist/icons.js");
    expect(files).toContain("dist/icons.d.ts");
    // DataTable is in the main entry since 0.7 (#290): no subpath of its own.
    expect(files).not.toContain("dist/data-table.js");
    expect(files).toContain("src/theme/styles.css");
    // The vendored shadcn layer travels with the stylesheet that imports it.
    expect(files).toContain("src/theme/shadcn.css");
    expect(files).toContain("src/components/button.tsx");
    // Of docs/, only the generated agent docs ship; the rest is for contributors.
    const stray = files.filter((file) =>
      /\.test\.|^tests\/|\/gates\/|^docs\/(?!generated\/)|^examples\//.test(file),
    );
    expect(stray).toEqual([]);
  });

  it("ship version-matched agent docs: llms.txt, a reference per component, the manifest", () => {
    const docs = path.join(installed, "docs", "generated");
    const components = readdirSync(path.join(REPO, "src", "components"))
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => file.replace(/\.tsx$/, ""));
    const shipped = filesUnder(docs);
    expect(shipped).toContain("llms.txt");
    expect(shipped).toContain("components.manifest.json");
    expect(shipped).toContain("components.manifest.schema.json");
    for (const slug of components) expect(shipped).toContain(`components/${slug}.md`);

    const packed = JSON.parse(readFileSync(path.join(docs, "components.manifest.json"), "utf8"));
    const pkg = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    expect(packed.package).toBe(pkg.name);
    expect(packed.version, "regenerate with `pnpm docs:agents`").toBe(pkg.version);

    // Every relative link in llms.txt lands on a file inside the installed package.
    const llms = readFileSync(path.join(docs, "llms.txt"), "utf8");
    const local = [...llms.matchAll(/\]\(([^)]+)\)/g)]
      .map((match) => match[1]!)
      .filter((target) => !/^https?:/.test(target));
    expect(local.length).toBeGreaterThan(components.length);
    for (const target of local) expect(shipped, target).toContain(target);
  });

  it("resolve the agent docs through the exports map", () => {
    const resolved = run(
      "node",
      [
        "--input-type=module",
        "-e",
        [
          `console.log(import.meta.resolve("${manifest.name}/llms.txt"));`,
          `console.log(import.meta.resolve("${manifest.name}/components.manifest.json"));`,
        ].join(""),
      ],
      consumer,
    )
      .trim()
      .split("\n")
      .map((url) => realpathSync(fileURLToPath(url)));
    expect(resolved).toEqual([
      path.join(installed, "docs", "generated", "llms.txt"),
      path.join(installed, "docs", "generated", "components.manifest.json"),
    ]);
  });

  it("mark only CSS as a side effect, so a JavaScript import tree-shakes", () => {
    const shipped = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    expect(shipped.sideEffects).toEqual(["**/*.css"]);
    expect(shipped.exports["./styles.css"]).toBe("./src/theme/styles.css");
    expect(shipped.exports["./icons"]).toEqual({
      types: "./dist/icons.d.ts",
      import: "./dist/icons.js",
    });
    // DataTable is in the main entry: tree-shaking, not a subpath, keeps it out of other bundles.
    expect(Object.keys(shipped.exports)).not.toContain("./data-table");
  });

  it("carry no shadcn at runtime: the layer is vendored, the CLI stays a dev tool", () => {
    const shipped = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    expect(Object.keys(shipped.dependencies ?? {})).not.toContain("shadcn");
  });

  it("resolve every internal import in dist without the @/ alias", () => {
    const dist = path.join(installed, "dist");
    const aliased = filesUnder(dist).filter((file) =>
      /from\s+"@\//.test(readFileSync(path.join(dist, file), "utf8")),
    );
    expect(aliased, "tsc-alias left an @/ import a consumer cannot resolve").toEqual([]);
  });

  it('keep "use client" in dist on every module that calls a hook or creates a context', () => {
    const dist = path.join(installed, "dist");
    // Both facts are read from the shipped JavaScript, not from src: a build step
    // that drops a directive fails here, and so does a source module that gains a
    // hook without one. Comments and strings cannot match, because this reads the AST.
    const missing: string[] = [];
    const checked: string[] = [];
    for (const file of filesUnder(dist).filter((name) => name.endsWith(".js"))) {
      const sourceFile = parseModule(file, readFileSync(path.join(dist, file), "utf8"));
      const hasDirective = startsWithUseClient(sourceFile);

      let needsDirective = false;
      const visit = (node: ts.Node) => {
        if (ts.isCallExpression(node)) {
          const callee = node.expression;
          const name = ts.isPropertyAccessExpression(callee)
            ? callee.name.text
            : ts.isIdentifier(callee)
              ? callee.text
              : "";
          if (/^use[A-Z]/.test(name) || name === "createContext") needsDirective = true;
        }
        ts.forEachChild(node, visit);
      };
      visit(sourceFile);

      if (needsDirective) {
        checked.push(file);
        if (!hasDirective) missing.push(file);
      }
    }
    // Guard the guard: the scan has to see the modules it is about.
    expect(checked, "the scan found no hook-calling module in dist").toEqual(
      expect.arrayContaining([
        "components/item.js",
        "components/show-more.js",
        "components/dialog.js",
        "hooks/use-mobile.js",
        "lib/clipboard.js",
        "components/data-table.js",
      ]),
    );
    expect(
      missing,
      'these dist modules call a hook or createContext without a "use client" directive, so a server component that imports them fails',
    ).toEqual([]);

    // The one deliberate exception: the pure URL helpers run in a loader or an action.
    const urlHelpers = readFileSync(path.join(dist, "lib", "filter-params-url.js"), "utf8");
    expect(urlHelpers).not.toMatch(/^\s*["']use client["']/m);
  });
});

describe("a real Tailwind compile of the consumer's stylesheet", () => {
  it("emits the components' own utilities, which only @source can have found", () => {
    // Dropdown's floor, Table's caption, Textarea's sizing, Button's height:
    // none appear in the consumer's sources, so each one proves the components
    // were scanned.
    expect(css).toContain(".min-w-32");
    expect(css).toContain(".caption-bottom");
    expect(css).toContain(".field-sizing-content");
    expect(css).toContain(".h-8");
    expect(css).toContain("line-clamp-1");
    // One state spelling for both libraries: Dialog is Radix and Combobox is
    // Base UI, they carry the same class, and shadcn's variant compiles it to a
    // rule that matches either attribute.
    expect(css).toMatch(/\.data-open\\:animate-in/);
    expect(css).toContain('.data-open\\:animate-in:where([data-state="open"])');
    expect(css, "a state is spelled through the layer, never as a data-[…] bracket").not.toMatch(
      /\.data-\\\[state\\=(open|closed|active)\\\]/,
    );
    // And the consumer's own class still compiles.
    expect(css).toContain(".p-4");
  });

  it("carries shadcn's utility and variant layer, and our utility on top of it", () => {
    // `no-scrollbar` is shadcn's; the Sidebar's content names it.
    expect(css).toContain(".no-scrollbar");
    // And its companion, which the Combobox list wears over the bar it hides,
    // gated on scroll-driven animation support.
    expect(css).toContain("supports-\\[animation-timeline\\:scroll\\(\\)\\]\\:scroll-fade-y");
    // shadcn's `data-active` variant is the reason the layer is load-bearing: it
    // excludes `"false"`, which Tailwind's own presence check would match.
    expect(css).toContain('[data-active]:not([data-active="false"])');
    // Ours, declared in styles.css after the layer.
    expect(css).toContain(".cn-rtl-flip");
  });

  // shadcn's scroll-fade writes `animation` and then `animation-timeline`; a minifier that folds
  // the timeline into the shorthand makes Chromium drop the whole declaration, and the edge fades
  // never run. styles.css restates the animation as longhands with the timeline behind a `var()`,
  // which no minifier can fold (CONTRIBUTING, *Updating the shadcn layer*).
  it("keeps the scroll fades' timelines out of the animation shorthand after a production minify", () => {
    const rules = [...minified.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
      selector: m[1].trim(),
      body: m[2],
    }));
    const fades = rules.filter((rule) => /scroll-fade-reveal-[tbse]/.test(rule.body));
    expect(fades.length, "no scroll-fade rule reached the minified CSS").toBeGreaterThan(0);
    for (const selector of new Set(fades.map((rule) => rule.selector))) {
      const own = fades.filter((rule) => rule.selector === selector);
      const restated = own.find(
        (rule) =>
          /animation-name:[^;}]*scroll-fade-reveal/.test(rule.body) &&
          /animation-timeline:var\(--_scroll-fade-timeline,\s*scroll\(self/.test(rule.body),
      );
      expect(restated, `${selector}: no animation longhands with a var() timeline`).toBeDefined();
      // Its own declarations stay longhands: nothing folds a timeline into a shorthand there.
      expect(restated?.body, selector).not.toMatch(/(^|;)animation:[^;]*scroll\(/);
    }
  });

  it("names every corner by role, through a variable the consumer can set (#290)", () => {
    // `@theme`, not `@theme inline`: the utility reads the variable, and the variable is emitted.
    expect(css).toMatch(/\.rounded-control\s*\{\s*border-radius:\s*var\(--radius-control\)/);
    expect(css).toMatch(/\.rounded-surface\s*\{\s*border-radius:\s*var\(--radius-surface\)/);
    expect(css).toMatch(/--radius-control:\s*calc\(var\(--radius\) \* 1\.25\)/);
    // A concentric corner is the role less the inset, never below 0.
    expect(css).toContain("max(0px, var(--radius-surface) - 4px)");
    // `cn`'s compiled tables sit in the scanned `lib` but are kept out of the scan: they name
    // every utility Tailwind has, and none of them is ours.
    expect(css).not.toContain(".table-column-group");
    expect(css).not.toContain(".break-before-avoid-page");
  });

  it("carries the semantic roles, in light and dark, and resolves utilities through them", () => {
    // `@theme inline` writes the role straight into the utility rather than
    // emitting a --color-* variable, so what to look for is the role variable in
    // both theme blocks and a utility that reads it.
    // A role spelled with `color-mix()` (`--focus-edge`, `--focus-halo`) is compiled with an
    // `@supports` fallback nested in the block, so the block is read by brace depth.
    const blockOf = (header: RegExp): string => {
      const start = css.search(header);
      if (start < 0) return "";
      let depth = 0;
      for (let i = css.indexOf("{", start); i < css.length; i++) {
        if (css[i] === "{") depth++;
        else if (css[i] === "}" && --depth === 0) return css.slice(start, i + 1);
      }
      return "";
    };
    const root = blockOf(/:root\s*\{/);
    const dark = blockOf(/\.dark\s*\{/);
    for (const role of ["success", "success-surface", "warning", "info", "overlay"]) {
      expect(root, `:root lacks --${role}`).toContain(`--${role}:`);
      expect(dark, `.dark lacks --${role}`).toContain(`--${role}:`);
    }
    // A status is ink over its surface, each a Tailwind step: the Badge the
    // consumer renders reaches both, and the steps are emitted through them.
    expect(css).toMatch(/\.bg-success-surface\s*\{[^}]*var\(--success-surface\)/);
    expect(root).toMatch(/--success:\s*var\(--color-green-700\)/);
    expect(dark).toMatch(/--success-surface:\s*var\(--color-green-950\)/);
    expect(css).toMatch(/--color-green-50:\s*oklch\(/);
    expect(css).toMatch(/\.text-success\s*\{[^}]*var\(--success\)/);
    expect(css).toMatch(/\.bg-overlay\s*\{[^}]*var\(--overlay\)/);
    // The field focus (#270): the edge and the ring are roles with a dark override, and the ring
    // utility reads the themed width.
    for (const role of ["focus-edge", "focus-halo", "focus-halo-width", "field-hover"]) {
      expect(root, `:root lacks --${role}`).toContain(`--${role}:`);
      expect(dark, `.dark lacks --${role}`).toContain(`--${role}:`);
    }
    expect(css).toMatch(/\.focus-visible\\:border-focus-edge[^{]*\{[^}]*var\(--focus-edge\)/);
    expect(css).toMatch(/\.focus-visible\\:focus-ring-field[^{]*\{[^}]*var\(--focus-halo-width\)/);
    // The field hover (#272): the veil role is themed and one utility paints it as a layer.
    expect(css).toMatch(/\.field-hover\s*\{[^}]*linear-gradient\(var\(--field-hover\)/);
  });

  it("carries Tailwind's kept scales, and none of the closed ones or a brand utility", () => {
    // The kept scales compile at Tailwind's own values.
    expect(css).toMatch(/\.bg-red-500\s*\{[^}]*var\(--color-red-500\)/);
    expect(css).toContain(".text-emerald-700");
    expect(css).toContain("--color-red-500:");
    // The closed ones produce nothing.
    expect(css).not.toContain(".bg-slate-500");
    expect(css).not.toContain("--color-slate-500");
    expect(css).not.toContain(".border-gray-200");
    expect(css).not.toContain(".bg-white");
    expect(css).not.toContain(".bg-brand");
    expect(css).not.toContain("--color-brand");
    // The variable itself is there for identity UI to read.
    expect(css).toContain("--brand:");
    // The grey roles resolve through Tailwind's neutral scale, which is emitted
    // because they reference it.
    expect(css).toMatch(/--color-neutral-500:\s*oklch\(55\.6% 0/);
    expect(css).toMatch(/--color-neutral-600:\s*oklch\(43\.9% 0/);
    expect(css).toMatch(/--muted-foreground:\s*var\(--color-neutral-600\)/);
    expect(css).not.toMatch(/--neutral-500:/);
  });

  it("bundles Inter and Geist Mono, and resolves font-mono through the mono one", () => {
    expect(css).toContain("Inter Variable");
    expect(css).toContain("Geist Mono Variable");
    // `@theme inline` writes the family into the utility, so this is the whole
    // chain: the token, the import, and the consumer class that reaches them.
    const at = css.indexOf(".font-mono");
    expect(at, "no .font-mono utility was compiled").toBeGreaterThan(-1);
    expect(css.slice(at, at + 200)).toContain("Geist Mono Variable");
  });
});

describe("the JavaScript entry", () => {
  it("imports under Node and renders a Button that cannot submit by accident", () => {
    const out = run("node", ["render.mjs"], consumer);
    expect(out).toContain('type="button"');
    expect(out).toContain('data-slot="button"');
    expect(out).toContain('data-variant="success"');
  });

  it("renders SortableList on the server, with UI SDK installed as a dependency", () => {
    const out = run("node", ["render.mjs"], consumer);
    expect(out).toMatch(/<ul[^>]*role="listbox"[^>]*>/);
    expect(out).toContain('aria-roledescription="sortable list"');
    expect(out).toMatch(/Alpha<\/li><li[^>]*>Bravo/);
  });

  it("renders NumberStepper on the server: a named field and two named buttons", () => {
    const out = run("node", ["render.mjs"], consumer);
    expect(out).toContain('data-slot="number-stepper"');
    expect(out).toContain('aria-roledescription="Number field"');
    expect(out).toContain('aria-label="Decrease"');
    expect(out).toContain('aria-label="Increase"');
    expect(out).toContain('value="25"');
  });

  it("tree-shakes: a Button-only import pulls in neither sonner, Base UI nor UI SDK", () => {
    const ids = JSON.parse(
      run("node", ["bundle.mjs"], consumer).trim().split("\n").at(-1)!,
    ) as string[];
    expect(ids.length).toBeGreaterThan(0);
    const heavy = ids.filter((id) => /[\\/](sonner|@base-ui|@ui-sdk|lucide-react)[\\/]/.test(id));
    expect(heavy, `a Button-only bundle carried:\n${heavy.join("\n")}`).toEqual([]);
    const sortable = ids.filter((id) => /sortable-list/.test(id));
    expect(sortable, `a Button-only bundle carried SortableList:\n${sortable.join("\n")}`).toEqual(
      [],
    );
  });

  it("re-exports the icon set under ./icons, and one icon bundles as one icon", () => {
    const out = run("node", ["render.mjs"], consumer);
    expect(out).toMatch(/<svg[^>]*class="lucide lucide-check/);

    const ids = JSON.parse(
      run("node", ["bundle.mjs", "src/icon-entry.ts"], consumer).trim().split("\n").at(-1)!,
    ) as string[];
    const icons = ids.filter((id) => /[\\/]lucide-react[\\/].*[\\/]icons[\\/]/.test(id));
    expect(icons.length, `an icon-only bundle carried:\n${icons.join("\n")}`).toBe(1);
    expect(icons[0]).toMatch(/[\\/]check\.m?js$/);
  });
});

/**
 * Import the packed `dist` the way a React Server Components bundle does: under
 * the `react-server` condition, with `"use client"` modules replaced by client
 * references. `module` is there because bundlers resolve it and Node does not:
 * without it Node's own `node` condition picks lucide-react's single CommonJS
 * file, which no server bundle would load and which no loader can split by
 * directive. See ./react-server for the loader.
 */
function rscArgs(dir: string, ...specifiers: string[]): string[] {
  return [
    "--conditions=react-server",
    "--conditions=module",
    "--import",
    "./rsc-register.mjs",
    "rsc-probe.mjs",
    dir,
    ...specifiers,
  ];
}

describe("a React Server Components import of the packed package", () => {
  const specifiers = [manifest.name, `${manifest.name}/icons`];
  let probe: RscProbe = {};
  const clientModules: string[] = [];
  const otherModules: string[] = [];

  beforeAll(() => {
    const dist = path.join(installed, "dist");
    for (const file of filesUnder(dist).filter((name) => name.endsWith(".js"))) {
      const sourceFile = parseModule(file, readFileSync(path.join(dist, file), "utf8"));
      (startsWithUseClient(sourceFile) ? clientModules : otherModules).push(file);
    }
    // A module that throws on import ends the probe with its stack, and `run` fails with it.
    probe = parseRscProbe(run("node", rscArgs(dist, ...specifiers), consumer));
  });

  it("imports every module of dist, and every entry, without throwing", () => {
    // Guard the guard: every file and every entry was probed.
    expect(Object.keys(probe)).toEqual(
      expect.arrayContaining([...clientModules, ...otherModules, ...specifiers]),
    );
  });

  it("turns every export of a module that starts with the directive into a client reference", () => {
    expect(clientModules, "the scan found no client module in dist").toEqual(
      expect.arrayContaining([
        "components/item.js",
        "components/show-more.js",
        "components/dialog.js",
        "hooks/use-mobile.js",
        "lib/clipboard.js",
      ]),
    );
    const notReferences: string[] = [];
    for (const file of clientModules) {
      const exported = probe[file] ?? {};
      const names = Object.keys(exported);
      if (names.length === 0) notReferences.push(`${file} exports nothing`);
      for (const name of names) {
        if (!exported[name]) notReferences.push(`${file}: ${name}`);
      }
    }
    expect(notReferences).toEqual([]);
  });

  it("resolves a client component from the entry to a client reference, and the URL helpers to real functions", () => {
    const exported = probe[manifest.name] ?? {};
    // Hook-calling components are client references a server component can render.
    for (const name of ["Dialog", "Sheet", "ShowMore", "FilterParamsBar", "useFilterParams"]) {
      expect(exported[name], `${name} is not a client reference`).toBe(true);
    }
    // filter-params-url has no directive on purpose: a loader or an action calls it.
    for (const name of ["readFilterParams", "writeFilterParams"]) {
      expect(exported[name], `${name} must stay a plain function`).toBe(false);
    }
  });

  it("fails when a client module loses its directive: the probe can tell", () => {
    // A copy of dist, next to it so its imports resolve the same way, with the
    // directive removed from one module that needs it.
    const control = path.join(installed, "rsc-control");
    cpSync(path.join(installed, "dist"), control, { recursive: true });
    const target = path.join(control, "components", "show-more.js");
    const source = readFileSync(target, "utf8");
    const stripped = source.replace(/^\s*["']use client["'];?\s*/, "");
    expect(stripped, "the directive was not at the top of the copy").not.toBe(source);
    writeFileSync(target, stripped);

    const result = spawnSync("node", rscArgs(control), {
      cwd: consumer,
      encoding: "utf8",
      env: { ...process.env, CI: "1", NO_COLOR: "1" },
    });
    rmSync(control, { recursive: true, force: true });
    expect(result.status, "the directive-less copy imported cleanly under react-server").not.toBe(
      0,
    );
    expect(result.stderr).toMatch(/show-more\.js/);
    expect(result.stderr).toMatch(/createContext is not a function/);
  });
});

describe("0.7.0 against the 0.6.0 baseline", () => {
  const declarations: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    types: [],
  };

  it("exports every name 0.6 exported, as a value at runtime and as the same kind in the types", () => {
    const runtime = JSON.parse(run("node", ["exports.mjs"], consumer).trim()) as {
      main: string[];
      icons: number;
    };
    // Table's twelve parts are the approved removal (#290); every other 0.6 name stays.
    const kept = baseline.entries["."].filter((entry) => !APPROVED_REMOVALS.includes(entry.name));
    const values = kept.filter((entry) => entry.kind === "value");
    const absent = values.filter((entry) => !runtime.main.includes(entry.name));
    expect(
      absent.map((entry) => entry.name),
      "the packed entry no longer exports these at runtime",
    ).toEqual([]);

    const kinds = readExportKinds(path.join(installed, "dist", "index.d.ts"), declarations);
    expect(
      missingExports(kept, kinds),
      "the packed declarations lost or changed these 0.6 exports",
    ).toEqual([]);
    // And the removal is real in the pack too.
    expect(kinds.filter((entry) => APPROVED_REMOVALS.includes(entry.name))).toEqual([]);

    // What is new is only additive, and the source snapshot agrees with the pack.
    const names = new Set(baseline.entries["."].map((entry) => entry.name));
    const added = kinds.map((entry) => entry.name).filter((name) => !names.has(name));
    expect(added).toEqual(
      readPublicApi(REPO)
        .entries["."].map((entry) => entry.name)
        .filter((name) => !names.has(name)),
    );
    expect(added).toEqual(
      expect.arrayContaining([
        "NumberStepper",
        "NumberStepperDecrement",
        "NumberStepperIncrement",
        "NumberStepperInput",
        "ResizeHandle",
        "SortableList",
        "SortableListHandle",
        "SortableListItem",
        "readFilterParams",
        "writeFilterParams",
        "DataTable",
        "createDataTableColumnHelper",
      ]),
    );
  });

  it("keeps ./icons as it was: the same two files, and every lucide name 0.6 re-exported", () => {
    const shipped = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    expect(shipped.exports["./icons"]).toEqual({
      types: "./dist/icons.d.ts",
      import: "./dist/icons.js",
    });
    const icons = readExportKinds(path.join(installed, "dist", "icons.d.ts"), declarations);
    expect(icons.length).toBeGreaterThanOrEqual(baseline.entries["./icons"].exportCount);
    expect(icons.map((entry) => entry.name)).toEqual(
      expect.arrayContaining(["CheckIcon", "ChevronDownIcon", "XIcon"]),
    );
    const runtime = JSON.parse(run("node", ["exports.mjs"], consumer).trim()) as { icons: number };
    expect(runtime.icons).toBeGreaterThan(1000);
  });

  it("reports the Button-only bundle against 0.6, and keeps SortableList and UI SDK out of it", () => {
    const button = JSON.parse(run("node", ["measure.mjs", "Button"], consumer).trim()) as {
      minified: number;
      gzip: number;
      bundled: string[];
    };
    const delta = (now: number, was: number) =>
      `${now.toLocaleString("en")} B (${now >= was ? "+" : ""}${(((now - was) / was) * 100).toFixed(1)}%)`;
    console.info(
      `Button-only bundle, esbuild ${ESBUILD}: minified ${delta(button.minified, BUTTON_0_6.minified)}` +
        ` vs 0.6.0's ${BUTTON_0_6.minified.toLocaleString("en")} B; gzip ${delta(button.gzip, BUTTON_0_6.gzip)}` +
        ` vs ${BUTTON_0_6.gzip.toLocaleString("en")} B`,
    );
    expect(button.minified).toBeLessThanOrEqual(BUTTON_0_6.minified * BUNDLE_HEADROOM);
    expect(button.gzip).toBeLessThanOrEqual(BUTTON_0_6.gzip * BUNDLE_HEADROOM);

    const carried = button.bundled.filter((id) =>
      /[\\/](@ui-sdk|@base-ui|lucide-react)[\\/]|sortable-list/.test(id),
    );
    expect(carried, `a Button-only esbuild bundle carried:\n${carried.join("\n")}`).toEqual([]);

    // The converse, so the check above cannot pass by measuring nothing: asking
    // for SortableList does bring its behaviour in.
    const sortable = JSON.parse(run("node", ["measure.mjs", "SortableList"], consumer).trim()) as {
      minified: number;
      bundled: string[];
    };
    expect(sortable.bundled.some((id) => /[\\/]@ui-sdk[\\/]core[\\/]/.test(id))).toBe(true);
    expect(sortable.minified).toBeGreaterThan(button.minified);
  });

  it("keeps UI SDK out of a Combobox bundle, and reports what ComboboxVirtualList adds to it", () => {
    const parts = ["Combobox", "ComboboxInput", "ComboboxContent", "ComboboxList", "ComboboxItem"];
    const plain = JSON.parse(run("node", ["measure.mjs", ...parts], consumer).trim()) as {
      minified: number;
      gzip: number;
      bundled: string[];
    };
    const carried = plain.bundled.filter((id) => /[\\/]@ui-sdk[\\/]/.test(id));
    expect(carried, `a Combobox bundle carried UI SDK:\n${carried.join("\n")}`).toEqual([]);

    const virtual = JSON.parse(
      run("node", ["measure.mjs", ...parts, "ComboboxVirtualList"], consumer).trim(),
    ) as { minified: number; gzip: number; bundled: string[] };
    console.info(
      `Combobox bundle, esbuild ${ESBUILD}: minified ${plain.minified.toLocaleString("en")} B,` +
        ` gzip ${plain.gzip.toLocaleString("en")} B; with ComboboxVirtualList` +
        ` +${(virtual.minified - plain.minified).toLocaleString("en")} B minified,` +
        ` +${(virtual.gzip - plain.gzip).toLocaleString("en")} B gzip`,
    );
    const sdk = virtual.bundled.filter((id) => /[\\/]@ui-sdk[\\/]/.test(id));
    expect(sdk.some((id) => /virtualizer/.test(id))).toBe(true);
    // The virtualizer and what it loads for find in page (`lists/findable-rows`, `motion/panel`),
    // inlined by a bundler that does not split; not the React adapter, and no UI SDK component.
    const beyond = sdk.filter((id) =>
      /[\\/]@ui-sdk[\\/]react[\\/]|[\\/]@ui-sdk[\\/]core[\\/]dist[\\/]components[\\/]/.test(id),
    );
    expect(beyond, `ComboboxVirtualList carried:\n${beyond.join("\n")}`).toEqual([]);
  });

  it("reports what NumberStepper adds to a Button import, and carries Base UI's NumberField but not UI SDK", () => {
    const button = JSON.parse(run("node", ["measure.mjs", "Button"], consumer).trim()) as {
      minified: number;
      gzip: number;
    };
    const both = JSON.parse(
      run("node", ["measure.mjs", "Button", "NumberStepper"], consumer).trim(),
    ) as { minified: number; gzip: number; bundled: string[] };
    console.info(
      `Button + NumberStepper bundle, esbuild ${ESBUILD}: minified ${both.minified.toLocaleString("en")} B` +
        ` (+${(both.minified - button.minified).toLocaleString("en")} B over Button alone),` +
        ` gzip ${both.gzip.toLocaleString("en")} B (+${(both.gzip - button.gzip).toLocaleString("en")} B)`,
    );
    expect(both.bundled.some((id) => /[\\/]@base-ui[\\/].*number-field/.test(id))).toBe(true);
    const carried = both.bundled.filter((id) => /[\\/]@ui-sdk[\\/]|sortable-list/.test(id));
    expect(carried, `NumberStepper carried:\n${carried.join("\n")}`).toEqual([]);
  });
});

describe("DataTable, from the main entry on TanStack Table", () => {
  const declarations: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    types: [],
  };

  it("names TanStack Table a dependency, not a peer, at the range the repository builds with", () => {
    const shipped = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    expect(shipped.dependencies["@tanstack/react-table"]).toMatch(/^\^9\./);
    expect(shipped.dependencies["@tanstack/react-table"]).toBe(
      manifest.dependencies["@tanstack/react-table"],
    );
    expect(shipped.peerDependencies?.["@tanstack/react-table"]).toBeUndefined();
    expect(shipped.peerDependenciesMeta?.["@tanstack/react-table"]).toBeUndefined();
    expect(shipped.exports["./data-table"]).toBeUndefined();
    // It installs with the package: a consumer adds nothing.
    expect(resolvePackage(installed, "@tanstack/react-table").json.version).toMatch(/^9\./);
  });

  it("reaches TanStack Table from DataTable's module alone in the built graph", () => {
    const dist = path.join(installed, "dist");
    const main = importGraph(path.join(dist, "index.js"));
    // Guard the guard: the walk reached the components, DataTable among them.
    expect(main.modules).toContain(path.join(dist, "components", "data-table.js"));
    expect(main.modules.length).toBeGreaterThan(60);
    expect(main.bare).toContain("@tanstack/react-table");
    const importers = main.modules.filter((file) =>
      importGraph(file).bare.some((specifier) => specifier.startsWith("@tanstack/")),
    );
    // Every module whose graph reaches TanStack does so through data-table.js.
    for (const file of importers) {
      expect(importGraph(file).modules, file).toContain(
        path.join(dist, "components", "data-table.js"),
      );
    }
  });

  it("tree-shakes: a Button-only bundle carries no TanStack Table, and a DataTable one does", () => {
    const ids = JSON.parse(
      run("node", ["bundle.mjs"], consumer).trim().split("\n").at(-1)!,
    ) as string[];
    expect(ids.length).toBeGreaterThan(0);
    expect(
      ids.filter((id) => /[\\/]@tanstack[\\/]|data-table/.test(id)),
      "a Button-only Vite bundle carried TanStack Table or DataTable",
    ).toEqual([]);
    const button = JSON.parse(run("node", ["measure.mjs", "Button"], consumer).trim()) as {
      bundled: string[];
    };
    expect(button.bundled.filter((id) => /[\\/]@tanstack[\\/]|data-table/.test(id))).toEqual([]);
  });

  it("reports what a DataTable bundle costs, and TanStack Table's share of it", () => {
    const parts = [
      "DataTable",
      "DataTableContent",
      "DataTablePagination",
      "createDataTableColumnHelper",
    ];
    const whole = JSON.parse(run("node", ["measure.mjs", ...parts], consumer).trim()) as {
      minified: number;
      gzip: number;
      bundled: string[];
    };
    const without = JSON.parse(
      run("node", ["measure.mjs", ...parts, "--no-tanstack"], consumer).trim(),
    ) as { minified: number; gzip: number; bundled: string[] };
    expect(whole.bundled.some((id) => /[\\/]@tanstack[\\/]table-core[\\/]/.test(id))).toBe(true);
    expect(without.bundled.some((id) => /[\\/]@tanstack[\\/]/.test(id))).toBe(false);
    console.info(
      `DataTable bundle, esbuild ${ESBUILD}: minified ${whole.minified.toLocaleString("en")} B,` +
        ` gzip ${whole.gzip.toLocaleString("en")} B; TanStack Table's share` +
        ` ${(whole.minified - without.minified).toLocaleString("en")} B minified,` +
        ` ${(whole.gzip - without.gzip).toLocaleString("en")} B gzip`,
    );
    expect(whole.gzip).toBeGreaterThan(without.gzip);
  });

  it("renders a sorted, selectable, paged DataTable on the server from the main entry", () => {
    const out = run("node", ["data-table.mjs"], consumer);
    expect(out).toContain('data-slot="data-table"');
    expect(out).toMatch(/<table[^>]*aria-label="Items"/);
    // Sorted by score, descending: the th says so, and the highest scores come first.
    expect(out).toMatch(/<th[^>]*aria-sort="descending"/);
    expect(out.indexOf("Item 12")).toBeLessThan(out.indexOf("Item 11"));
    // Ten rows on the first page: Item 2 and Item 1 are on the second.
    expect(out).not.toMatch(/>Item [12]</);
    expect(out).toContain('aria-label="Select all rows on this page"');
    expect(out).toContain('aria-label="Select Item 12"');
    expect(out).toContain('aria-label="Filter rows"');
    expect(out).toContain('data-slot="data-table-pagination"');
  });

  it("declares the parts, the column helper and the column and state types in the main entry", () => {
    const kinds = readExportKinds(path.join(installed, "dist", "index.d.ts"), declarations);
    expect(kinds).toEqual(
      expect.arrayContaining([
        { name: "DataTable", kind: "value" },
        { name: "DataTableContent", kind: "value" },
        { name: "DataTableFrame", kind: "value" },
        { name: "createDataTableColumnHelper", kind: "value" },
        { name: "useDataTable", kind: "value" },
        { name: "DataTableColumnDef", kind: "type" },
        { name: "DataTableSortingState", kind: "type" },
      ]),
    );
  });
});

describe("UI SDK as a consumer receives it", () => {
  it("is a dependency with an exact pin, the same for core and the React adapter", () => {
    const shipped = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    const exact = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
    for (const name of ["@ui-sdk/core", "@ui-sdk/react"]) {
      expect(shipped.dependencies[name], `${name} is not an exact version`).toMatch(exact);
      expect(shipped.peerDependencies?.[name]).toBeUndefined();
    }
    expect(shipped.dependencies["@ui-sdk/react"]).toBe(shipped.dependencies["@ui-sdk/core"]);
    expect(shipped.dependencies["@ui-sdk/core"]).toBe(manifest.dependencies["@ui-sdk/core"]);
  });

  it("resolves from the installed package, at the pinned version, as ESM only", () => {
    for (const name of ["@ui-sdk/core", "@ui-sdk/react"]) {
      const { json } = resolvePackage(installed, name);
      expect(json.version).toBe(manifest.dependencies[name]);
      expect(json.type).toBe("module");
      expect(
        JSON.stringify(json.exports),
        `${name} must not offer a CommonJS entry to a consumer`,
      ).not.toMatch(/"require"|\.cjs/);
    }
  });

  it("brings no router, and no UI SDK adapter beyond React, into the package's manifest", () => {
    const shipped = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    const forbidden =
      /^(react-router(-dom)?|@remix-run\/.+|@tanstack\/(react-)?router|wouter|next|@ui-sdk\/(?!core$|react$).+)$/;
    const fields = ["dependencies", "peerDependencies", "devDependencies", "optionalDependencies"];
    for (const source of [manifest, shipped]) {
      for (const field of fields) {
        const names = Object.keys(source[field] ?? {});
        expect(
          names.filter((name) => forbidden.test(name)),
          `package.json ${field} names a router or an extra adapter`,
        ).toEqual([]);
      }
    }
  });
});

describe("a Vite + React Router app consuming the tarball", () => {
  /** What the jsdom run observed; filled by the test that runs it. */
  let seen: {
    server: { pill: boolean; unrelatedKept: boolean };
    initial: { text: string; search: string; entries: number };
    afterRemove: { text: string; window: string; router: string; entries: number };
    afterSuggestion: { window: string; router: string; query: string };
    afterNavigate: string;
  };

  beforeAll(() => {
    const dev = manifest.devDependencies;
    writeFileSync(
      path.join(routerApp, "package.json"),
      JSON.stringify(
        {
          name: "ui-core-router-app",
          private: true,
          type: "module",
          dependencies: {
            [manifest.name]: `file:${path.join(consumer, "ui-core.tgz").replaceAll("\\", "/")}`,
            react: dev.react,
            "react-dom": dev["react-dom"],
            // The router lives here and only here: Data Mode, from the registry.
            "react-router": "^7.0.0",
          },
          devDependencies: { jsdom: dev.jsdom, vite: "^8.0.0" },
        },
        null,
        2,
      ),
    );
    mkdirSync(path.join(routerApp, "src"));
    writeFileSync(path.join(routerApp, "src", "spa.tsx"), spaSource(manifest.name));
    writeFileSync(path.join(routerApp, "main.tsx"), MAIN_SOURCE);
    writeFileSync(path.join(routerApp, "index.html"), INDEX_HTML);
    writeFileSync(path.join(routerApp, "client.mjs"), CLIENT_BUILD_SCRIPT);
    writeFileSync(path.join(routerApp, "server.mjs"), SERVER_BUILD_SCRIPT);
    writeFileSync(path.join(routerApp, "run.mjs"), RUN_SCRIPT);
    run("pnpm", ["install", "--ignore-scripts"], routerApp);
  });

  it("builds for the browser: the app, the router and the tarball in one Vite build", () => {
    const built = JSON.parse(run("node", ["client.mjs"], routerApp).trim().split("\n").at(-1)!);
    expect(built.chunks).toBeGreaterThan(0);
    expect(built.hasBar).toBe(true);
    expect(built.hasRouter).toBe(true);
  });

  it("builds for the server and renders the filter from the URL, on the server and in a browser DOM", () => {
    run("node", ["server.mjs"], routerApp);
    // Development React: `act` is not in the production build, and Vite sets
    // NODE_ENV in the process that builds, which is why this is a second one.
    const out = spawnSync("node", ["run.mjs"], {
      cwd: routerApp,
      encoding: "utf8",
      env: { ...process.env, NODE_ENV: "development", CI: "1", NO_COLOR: "1" },
      maxBuffer: 64 * 1024 * 1024,
    });
    expect(out.status, `run.mjs exited ${out.status}\n${out.stdout}\n${out.stderr}`).toBe(0);
    seen = JSON.parse(out.stdout.trim().split("\n").at(-1)!);

    // Server render through the static router: the pill is in the HTML.
    expect(seen.server).toEqual({ pill: true, unrelatedKept: true });
    // Client mount: the bar reads `?status=running` from the router's params.
    expect(seen.initial.text).toContain("StatusRunning");
    expect(seen.initial.search).toBe("?status=running&q=keep");
  });

  it("writes through setSearchParams with replace: the router sees it, history grows by nothing, other params stay", () => {
    expect(seen.afterRemove.text).not.toContain("StatusRunning");
    expect(seen.afterRemove.window).toBe("?q=keep");
    expect(seen.afterRemove.router).toBe("?q=keep");
    expect(seen.afterRemove.entries).toBe(seen.initial.entries);

    expect(seen.afterSuggestion.window).toBe("?q=keep&site=berlin");
    expect(seen.afterSuggestion.router).toBe("?q=keep&site=berlin");
    expect(seen.afterSuggestion.query).toBe("q=keep&site=berlin");
  });

  it("follows the router when something else navigates", () => {
    // This is what useFilterParams could not do: it wrote history behind the
    // router's back, and read it back only on popstate.
    expect(seen.afterNavigate).toContain("StatusDone");
  });
});
