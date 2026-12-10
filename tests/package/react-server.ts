/**
 * The files of the React Server Components fixture in `consumer.test.ts`: what
 * it takes to import the packed package the way a server bundle does.
 *
 * Node cannot do that alone. Under `--conditions=react-server`, `react` resolves
 * to its server build, which has no `createContext` and no hooks, which is the
 * point: a module that calls one at import time throws. But Node also ignores the
 * `"use client"` directive, and a bundler does not: it replaces a module that
 * starts with it by client references and never evaluates its body on the server.
 * `react-server-dom-webpack/node-loader` is React's own implementation of that
 * replacement as a Node loader, so the fixture installs it (in the consumer only,
 * never in this repository) and registers it.
 *
 * They are strings, not files under `tests/`, for the same reason as the router
 * fixture: they import packages that only the fixture installs.
 */

/**
 * The loader hooks. React's loader is two small wrappers away from running on
 * current Node: it throws when a module's source is a `Buffer` (Node 24 hands
 * modules over as one), and it tries to load a `sourceMappingURL` comment as a
 * module, which a loader hook cannot do. Both are fixed here, in the fixture,
 * without touching what the loader decides about `"use client"`.
 */
export const RSC_HOOKS = [
  'import * as rsdw from "react-server-dom-webpack/node-loader";',
  "export const resolve = rsdw.resolve;",
  "export function load(url, context, nextLoad) {",
  "  return rsdw.load(url, context, async (nextUrl, nextContext) => {",
  "    const loaded = await nextLoad(nextUrl, nextContext);",
  '    if (loaded.format !== "module") return loaded;',
  '    const source = Buffer.from(loaded.source).toString("utf8");',
  '    return { ...loaded, source: source.replace(/^\\/\\/# sourceMappingURL=.*$/gm, "") };',
  "  });",
  "}",
  "",
].join("\n");

/** Registers `RSC_HOOKS`; passed to node with `--import`. */
export const RSC_REGISTER = [
  'import { register } from "node:module";',
  'register("./rsc-hooks.mjs", import.meta.url);',
  "",
].join("\n");

/**
 * The probe. Imports every `.js` file under the directory in `argv[2]`, then each
 * bare specifier after it, and prints one line, `RSC_RESULT <json>`: for each
 * target, whether each of its exports is a client reference.
 *
 * A module that throws on import ends the process with its stack, naming the file
 * and the error, and prints no result. That is the failure the test is after, and
 * it is reported as it comes: there is no per-module `try`, because under a module
 * loader hook a rejected `import()` is not reliably catchable in a loop.
 */
export const RSC_PROBE = [
  'import { readdirSync } from "node:fs";',
  'import path from "node:path";',
  'import { pathToFileURL } from "node:url";',
  "",
  'const CLIENT_REFERENCE = Symbol.for("react.client.reference");',
  "const [, , dir, ...specifiers] = process.argv;",
  "const files = readdirSync(dir, { recursive: true })",
  '  .map((file) => String(file).replaceAll("\\\\", "/"))',
  '  .filter((file) => file.endsWith(".js"))',
  "  .sort();",
  "const targets = [",
  "  ...files.map((file) => [file, pathToFileURL(path.join(dir, file)).href]),",
  "  ...specifiers.map((specifier) => [specifier, specifier]),",
  "];",
  "const result = {};",
  "for (const [name, target] of targets) {",
  "  const namespace = await import(target);",
  "  result[name] = Object.fromEntries(",
  "    Object.keys(namespace).map((key) => {",
  "      const value = namespace[key];",
  '      const isObject = (typeof value === "object" || typeof value === "function") && value !== null;',
  "      return [key, isObject && value.$$typeof === CLIENT_REFERENCE];",
  "    }),",
  "  );",
  "}",
  'console.log("RSC_RESULT " + JSON.stringify(result));',
  "",
].join("\n");

/** What the probe reports: for each target, each export and whether it is a client reference. */
export type RscProbe = Record<string, Record<string, boolean>>;

/** Parse the probe's output. */
export function parseRscProbe(stdout: string): RscProbe {
  const line = stdout.split("\n").find((candidate) => candidate.startsWith("RSC_RESULT "));
  if (!line) throw new Error(`the probe printed no result:\n${stdout}`);
  return JSON.parse(line.slice("RSC_RESULT ".length)) as RscProbe;
}
