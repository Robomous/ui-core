/**
 * The component manifest: one JSON file an agent reads to find every component
 * and its public contract, without crawling the source or the docs site.
 *
 * Each entry has two halves, kept apart so a reader knows how far to trust it:
 *
 * - `extracted` is read from the code by `extract-api.ts` (parts, props,
 *   variants, `data-slot`s, controlled/uncontrolled props, foundation,
 *   composition, exported types) plus the demo files on disk. It cannot drift
 *   from the source.
 * - `authored` is what people wrote: the page's frontmatter (`title`,
 *   `description` as the summary, `related`, `builtOn`, and `whenToUse` /
 *   `whenNotToUse` once written) and the sidebar group in `src/lib/groups.ts`
 *   as the category. A field nobody has written is empty, never guessed.
 *
 * Output: `docs/generated/components.manifest.json`, committed, with no
 * timestamp, so the same sources give the same bytes. `--check` writes nothing
 * and fails when the committed file is stale; `pnpm docs:check` runs it.
 * `docs/generated/components.manifest.schema.json` describes the shape, and
 * `tests/docs/manifest.test.ts` holds both.
 *
 *     node scripts/build-manifest.ts           # write the manifest
 *     node scripts/build-manifest.ts --check   # fail if it is stale
 *
 * Runs under Node's type stripping, so only erasable syntax is used here.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { parse } from "yaml";

import { GROUPS } from "../src/lib/groups.ts";
import { extractAll, type ApiPart, type ComponentApi } from "./extract-api.ts";

export interface ManifestEntry {
  slug: string;
  import: string;
  source: string;
  docsPage: string;
  extracted: {
    exports: string[];
    parts: ApiPart[];
    helpers: string[];
    types: string[];
    foundation: string[];
    composes: string[];
    demos: string[];
  };
  authored: {
    title: string;
    category: string;
    summary: string;
    related: string[];
    builtOn: string[];
    whenToUse: string;
    whenNotToUse: string;
  };
}

export interface Manifest {
  schemaVersion: 1;
  package: string;
  version: string;
  components: ManifestEntry[];
}

interface Frontmatter {
  title?: string;
  description?: string;
  related?: string[];
  builtOn?: { name: string }[];
  whenToUse?: string;
  whenNotToUse?: string;
}

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..", "..");
export const MANIFEST_PATH = path.join("docs", "generated", "components.manifest.json");

const CATALOG = path.join("examples", "catalog", "src");

/** The manifest for the repository at `repo`. */
export function buildManifest(
  repo: string = REPO,
  apis: ComponentApi[] = extractAll(repo),
): Manifest {
  const pkg = JSON.parse(fs.readFileSync(path.join(repo, "package.json"), "utf8")) as {
    name: string;
    version: string;
    exports: Record<string, unknown>;
  };
  const subpaths = subpathEntries(repo, pkg);
  const categoryOf = new Map(
    Object.entries(GROUPS).flatMap(([label, slugs]) => slugs.map((slug) => [slug, label] as const)),
  );
  const components = apis.map((api): ManifestEntry => {
    const docsPage = path.posix.join(CATALOG, "content", "components", `${api.slug}.mdx`);
    const front = frontmatter(path.join(repo, docsPage));
    const demosDir = path.join(repo, CATALOG, "demos", api.slug);
    const demos = fs.existsSync(demosDir)
      ? fs
          .readdirSync(demosDir)
          .filter((file) => file.endsWith(".tsx"))
          .sort()
          .map((file) => path.posix.join(CATALOG, "demos", api.slug, file))
      : [];
    return {
      slug: api.slug,
      import: subpaths.get(api.slug) ?? pkg.name,
      source: api.source,
      docsPage,
      extracted: {
        exports: [...api.parts.map((part) => part.name), ...api.helpers],
        parts: api.parts,
        helpers: api.helpers,
        types: api.types,
        foundation: api.foundation,
        composes: api.composes,
        demos,
      },
      authored: {
        title: front.title ?? "",
        category: categoryOf.get(api.slug) ?? "",
        summary: front.description ?? "",
        related: front.related ?? [],
        builtOn: (front.builtOn ?? []).map((entry) => entry.name),
        whenToUse: front.whenToUse ?? "",
        whenNotToUse: front.whenNotToUse ?? "",
      },
    };
  });
  return { schemaVersion: 1, package: pkg.name, version: pkg.version, components };
}

/**
 * The components a subpath entry exports rather than the main one, each mapped to the specifier a
 * consumer imports it from: `data-table` → `@robomous/ui-core/data-table`. An entry `./x` whose
 * `import` is `./dist/x.js` is compiled from `src/x.ts`, and a component is the subpath's when that
 * file re-exports from `./components/<slug>.js`. `./icons` re-exports lucide-react and names none.
 */
function subpathEntries(
  repo: string,
  pkg: { name: string; exports: Record<string, unknown> },
): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    if (subpath === "." || typeof target !== "object" || target === null) continue;
    const built = (target as { import?: string }).import;
    const match = built && /^\.\/dist\/(.+)\.js$/.exec(built);
    if (!match) continue;
    const source = path.join(repo, "src", `${match[1]}.ts`);
    if (!fs.existsSync(source)) continue;
    const text = fs.readFileSync(source, "utf8");
    for (const [, slug] of text.matchAll(/from "\.\/components\/([a-z0-9-]+)\.js"/g)) {
      entries.set(slug!, `${pkg.name}${subpath.slice(1)}`);
    }
  }
  return entries;
}

/** The manifest as it is written to disk. */
export function serialize(manifest: Manifest): string {
  return JSON.stringify(manifest, null, 2) + "\n";
}

function frontmatter(file: string): Frontmatter {
  if (!fs.existsSync(file)) return {};
  const match = /^---\n([\s\S]*?)\n---\n/.exec(fs.readFileSync(file, "utf8"));
  return match ? ((parse(match[1]!) as Frontmatter | null) ?? {}) : {};
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  const target = path.join(REPO, MANIFEST_PATH);
  const next = serialize(buildManifest());
  if (process.argv.includes("--check")) {
    const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
    if (current !== next) {
      console.error(
        `${MANIFEST_PATH} is stale. Run \`pnpm --filter @robomous/ui-core-docs manifest\` and commit it.`,
      );
      process.exit(1);
    }
    console.log(`${MANIFEST_PATH} is current.`);
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, next);
    console.log(`Manifest: ${JSON.parse(next).components.length} components → ${MANIFEST_PATH}`);
  }
}
