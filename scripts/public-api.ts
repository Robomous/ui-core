/**
 * The package's public surface, read from its entry points by the TypeScript
 * checker rather than typed by hand.
 *
 * `.` is listed name by name, each export with whether it is a value or only a
 * type and the module it comes from. `./icons` is all of lucide-react
 * (`src/icons.ts`), so it is recorded as the lucide version and the number of
 * names it re-exports, not as six thousand rows.
 *
 * The output is a snapshot to diff against: `docs/architecture/public-api-0.6.json`
 * is the 0.6 baseline, and a later release compares its own snapshot with it to
 * prove no export was removed.
 *
 *     node scripts/public-api.ts                 # print the snapshot
 *     node scripts/public-api.ts --out <file>    # write it
 *
 * Runs under Node's type stripping, so only erasable syntax is used here.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

export interface PublicExport {
  name: string;
  kind: "value" | "type";
  /** The module the name is declared in, relative to the repository, or the package it re-exports. */
  from: string;
}

export interface PublicApi {
  package: string;
  version: string;
  entries: {
    ".": PublicExport[];
    "./icons": { reexports: string; version: string; exportCount: number };
    "./styles.css": string;
  };
}

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function readPublicApi(repo: string = REPO): PublicApi {
  const manifest = JSON.parse(fs.readFileSync(path.join(repo, "package.json"), "utf8")) as {
    name: string;
    version: string;
    exports: Record<string, string | Record<string, string>>;
  };
  const lucide = JSON.parse(
    fs.readFileSync(path.join(repo, "node_modules", "lucide-react", "package.json"), "utf8"),
  ) as { version: string };

  const index = path.join(repo, "src", "index.ts");
  const icons = path.join(repo, "src", "icons.ts");
  const parsed = ts.getParsedCommandLineOfConfigFile(
    path.join(repo, "tsconfig.json"),
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic(diagnostic) {
        throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
      },
    },
  );
  if (!parsed) throw new Error("Could not read tsconfig.json");
  const program = ts.createProgram([index, icons], { ...parsed.options, noEmit: true });
  const checker = program.getTypeChecker();

  const exportsOf = (file: string): ts.Symbol[] => {
    const source = program.getSourceFile(file);
    const moduleSymbol = source && checker.getSymbolAtLocation(source);
    if (!moduleSymbol) throw new Error(`No module symbol for ${file}`);
    return checker.getExportsOfModule(moduleSymbol);
  };

  const main: PublicExport[] = exportsOf(index).map((symbol) => {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const declaration = target.declarations?.[0];
    const file = declaration?.getSourceFile().fileName ?? "";
    return {
      name: symbol.name,
      kind: target.flags & ts.SymbolFlags.Value ? "value" : "type",
      from: moduleLabel(file, repo),
    };
  });
  main.sort((a, b) => a.name.localeCompare(b.name, "en"));

  return {
    package: manifest.name,
    version: manifest.version,
    entries: {
      ".": main,
      "./icons": {
        reexports: "lucide-react",
        version: lucide.version,
        exportCount: exportsOf(icons).length,
      },
      "./styles.css": String(manifest.exports["./styles.css"]),
    },
  };
}

/** `src/components/button.tsx` for our own files; the package name for a dependency's. */
function moduleLabel(file: string, repo: string): string {
  const parts = file.split("/node_modules/");
  if (parts.length > 1) {
    const rest = parts[parts.length - 1]!.split("/");
    return rest[0]!.startsWith("@") ? `${rest[0]}/${rest[1]}` : rest[0]!;
  }
  return path.relative(repo, file).split(path.sep).join("/");
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  const json = JSON.stringify(readPublicApi(), null, 2) + "\n";
  const outFlag = process.argv.indexOf("--out");
  const out = outFlag === -1 ? undefined : process.argv[outFlag + 1];
  if (out) fs.writeFileSync(out, json);
  else process.stdout.write(json);
}
