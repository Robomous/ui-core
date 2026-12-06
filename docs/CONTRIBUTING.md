# Contributing

## Setup

Node 24 (`.nvmrc`) and the pnpm named in `package.json#packageManager`.

```
pnpm install
```

The repository is a pnpm workspace: the package at the root, and the documentation site (Astro) at
`examples/catalog` as a second member that depends on it as `workspace:*`.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm test` | The behaviour tests and the token contract, under jsdom (vitest project `unit`). |
| `pnpm test:package` | Builds, packs, installs the tarball into a temporary consumer, compiles it with a real Tailwind, imports it under Node and bundles it. It also holds the packed package to the 0.6 baseline (every export still there, Button-only bundle size) and builds and renders a Vite + React Router app from the tarball. Slow; touches the registry. |
| `pnpm test:visual` | Screenshot comparisons of representative components and states, light and dark, inside the pinned Playwright container (Docker required). Builds the site on the host first; `--no-build` skips that. |
| `pnpm test:visual:update` | Rewrites the visual baselines from the current build, in the same container. Review the image diff before committing. |
| `pnpm test:browser` | Playwright in Chromium against the docs site's fixture pages: focus, portals, positioning, overflow, responsive layout and reduced motion. Builds the package and the site first, and reuses a server already on port 4329. |
| `pnpm lint` | ESLint (including the colour-literal rule) and `tsc --noEmit` over `src` and `tests`. |
| `pnpm format` / `pnpm format:check` | Prettier. Markdown is hand-formatted at 100 columns and excluded. |
| `pnpm build` | Cleans `dist/`, compiles `src/` with declarations, and rewrites the `@/` alias to relative paths (`tsc-alias`). |
| `pnpm docs:dev` | Stops any running dev server, drops Vite's dependency cache, builds the package and serves the docs site on <http://localhost:4321>. Named with the colon because plain `docs` is a pnpm built-in. |
| `pnpm docs:check` | Generates the API tables, checks the committed manifest and agent docs are current, runs `astro check` and builds the docs site, as CI does. |
| `pnpm docs:agents` | Regenerates `docs/generated/`: the component manifest, `llms.txt` and the per-component Markdown references. Commit the result. |
| `pnpm skills:sync` | Links the `ui-sdk` agent skill shipped inside the installed `@ui-sdk/core` into `.agents/skills/` and `.claude/skills/`, and records its version in `skills-lock.json`. See *Agent skills*. |
| `pnpm verify` | Everything above in CI order: format, lint, test, build, docs site, package test. |
| `pnpm verify:full` | `verify`, then `test:browser` and `test:visual` (Docker). What CI and the release workflow run, as one local command. |

## Adding or changing a component

A new component usually comes from the shadcn registry:

```
pnpm dlx shadcn@latest add <name>
```

`components.json` tells the CLI to write into `src/components/` and `src/hooks/` with `@/`
imports, which the build resolves. Read the diff, then adapt: the checklist is in
[DESIGN.md](DESIGN.md), *Adding a component*. In short: colour only through the roles, geometry in
the component, `type="button"`, no exit animation on a surface whose trigger can be pressed again on
the next frame, export by name from `src/index.ts`, a behaviour test in `tests/components/`, a
page with demos in the docs site, a row in `docs/components/README.md`. Never reinstall an existing
component.

The CLI pulls in an item's registry dependencies, which for most of the newer components include
`button`, `input`, `dialog` and `input-group` — all of them already here and edited. It asks about
each one, and the prompt is interactive: under `CI=1` or a non-terminal stdin it hangs and the
batch stops half-written. Answer it from stdin and the run finishes:

```
yes n | pnpm dlx shadcn@latest add <names> --yes
```

Then check that the files it offered to overwrite are unchanged before reading the diff.

State styles are written in shadcn's variants — `data-open:`, `data-closed:`, `data-active:`,
`data-disabled:`, `data-horizontal:`, `data-vertical:` — never in the attribute a behaviour library
happens to emit (`data-[state=open]:`, `data-[orientation=vertical]:`). A `data-[…]` bracket is for
the values the layer declares no variant for, and for attributes that are not states; see
DESIGN.md, *State attributes*.

## The docs site

`examples/catalog` is an Astro app that imports the package through the workspace link, so
`pnpm build` runs first. A component page is `src/content/components/<name>.mdx`; its demos are
`src/demos/<name>/<story>.tsx`, one story per file, and the file is the code sample the page shows.
The API tables are generated into `src/generated/api/` (gitignored) by `scripts/extract-api.ts`
from the component sources: `astro dev` and `pnpm docs:check` run it, and
`tests/docs/api-extractor.test.ts` holds its shape and fails once a component has no page.
Beside the tables, each JSON also records what agents read: each part's JSDoc, its `cva` variants
as lists, the `data-slot` values it renders, its controlled/uncontrolled props and whether it takes
`asChild`, plus the file's behaviour libraries (`foundation`), the Robomous components it composes
and its exported types. All of it comes from the source, so write a part's purpose as JSDoc on the
part. The output is deterministic: the same source gives the same bytes.

`docs/generated/components.manifest.json` is the same information for every component in one file,
for agents. Each entry has an `extracted` half, from the extractor and the demo files, and an
`authored` half: the page's frontmatter (`title`, `description` as the summary, `related`,
`builtOn`, and `whenToUse` / `whenNotToUse` once someone writes them) plus the sidebar group in
`examples/catalog/src/lib/groups.ts` as the category. `scripts/build-manifest.ts` writes it, and
the file is committed. After changing a component, its page's frontmatter or the groups, run
`pnpm --filter @robomous/ui-core-docs manifest` and commit the result. `pnpm docs:check` and
`tests/docs/manifest.test.ts` fail while it is stale. Its shape is
`docs/generated/components.manifest.schema.json`.

`docs/generated/llms.txt` and `docs/generated/components/<slug>.md` are the agent-readable docs
(<https://llmstxt.org>), written by `scripts/build-agent-docs.ts` from the manifest and the pages.
Each reference has the summary, import line, anatomy, props, variants, state props and
composition, followed by the page's prose turned into Markdown. A live demo becomes its file's
source, `Callout` a quote, `Guidelines` a do/don't list, and `Keyboard` a table. Any other JSX
outside a code fence fails the build, so a new documentation component needs a rule there first.
The site serves the same files at `/llms.txt`, `/components/<slug>.md` and
`/components.manifest.json`. `pnpm docs:agents` regenerates the manifest and these files in one
go; commit them. `pnpm docs:check` and `tests/docs/agent-docs.test.ts` fail while they are stale.

`docs/generated/` also ships in the npm package (`package.json#files`), at the same path, so a
consumer's agent reads the docs of the version it installed. The relative links in `llms.txt` work
there unchanged, and `./llms.txt` and `./components.manifest.json` are in the exports map. The cost
is measured: the tarball grows from about 125 KB to 369 KB (563 KB to 1.86 MB unpacked), mostly
the demo sources inside the references and the manifest's prop tables. `pnpm test:package` checks
that every reference ships, that every `llms.txt` link resolves inside the package, that the
packed manifest's version matches, and that nothing else under `docs/` is packed.
`.astro` files are formatted by Prettier but not linted; the colour-literal rule covers the `.tsx`
demos and islands.

## Agent skills

Project skills for coding agents live in `.agents/skills/<name>/`, where Codex reads them.
`.claude/skills/<name>` is a link to the same directory, for Claude Code.

**Skills of this repository** (`robomous-component-development`, `robomous-component-review`) are
directories under `.agents/skills/`, written and reviewed like any other file. Each gets a relative
link for Claude Code, `ln -s ../../.agents/skills/<name> .claude/skills/<name>`.
`tests/docs/skills.test.ts` checks that every skill has its link, a `name` matching its directory,
a description, and links that resolve. `pnpm skills:sync` leaves them alone; it only manages
skills that come from packages.

**UI SDK's `ui-sdk` skill** is not copied into this repository. `@ui-sdk/core` ships a copy that
matches its version, and the [`skills`](https://www.npmjs.com/package/skills) CLI links agents to
it:

```
pnpm skills:sync     # pnpm dlx skills@1.10.1 sync -a claude-code -a codex -y --include @ui-sdk/core
```

That writes `.agents/skills/ui-sdk` → `node_modules/@ui-sdk/core/skills/ui-sdk`,
`.claude/skills/ui-sdk` → `.agents/skills/ui-sdk`, and records the package version and content
hash in `skills-lock.json`. All three are committed. The links resolve once `pnpm install` has run.
On Windows, clone with `core.symlinks=true`. The CLI sends anonymous usage telemetry unless
`DO_NOT_TRACK=1` or `DISABLE_TELEMETRY=1` is set.

- **Update.** Upgrading `@ui-sdk/core` (an exact pin, per ADR 0001) is followed by
  `pnpm skills:sync` in the same change. `tests/docs/skills.test.ts` fails while the lock names
  another version, or while either link points anywhere but the installed package.
- **Verify discovery.** Ask each agent, in this repository, which skills it has. Claude Code lists
  `ui-sdk`, and Codex names `.agents/skills/ui-sdk/SKILL.md`.
- **Read it with AGENTS.md.** The skill is written for applications. Where it disagrees with this
  repository (`web.css`, `layer.css`, installing adapters, JSDoc), `AGENTS.md`, *Agent skills*,
  lists which rule wins.

**Evaluating the instructions.** [`docs/agents/evaluation.md`](agents/evaluation.md) holds five
reproducible scenarios (a variant, a composed component, a keyboard fix, a seeded accessibility bug,
and a review of a seeded flawed component), each with its prompt, its seed and what a good
result looks like, plus the last results for Claude Code and Codex. Rerun it after changing
AGENTS.md, a skill or the docs pipeline, and fold any new failure back into the instructions.

The official install, `npx skills add vercel-labs/ui --skill ui-sdk`, copies the skill from
GitHub's `main` branch and pins a commit, which can be ahead of the installed package. It is not
used here.

## Updating the shadcn layer

`src/theme/shadcn.css` is a byte-for-byte copy of `shadcn/dist/tailwind.css`, and
`tests/theme/shadcn.test.ts` fails when the two differ. To take a new version:

```
pnpm up shadcn
cp node_modules/shadcn/dist/tailwind.css src/theme/shadcn.css
git diff src/theme/shadcn.css
```

Read that diff as a change to every consumer's CSS, because it is one. Nothing of ours goes in
that file; a utility we need lives in `styles.css` after the import.

## Adding a token

A token is a role. Declare it in `:root` and `.dark` in `src/theme/styles.css`, expose it in
`@theme inline` as `--color-<role>: var(--<role>)`, add it to `ROLE_NAMES` in
`tests/theme/tokens.test.ts`, and give it a swatch in
`examples/catalog/src/components/Swatches.astro`. If it is not a role — if the name describes a
pigment rather than a purpose — it does not belong here.

## Tests

Assert what a screen would lose: roles, focus, `aria-*`, what a click or a keypress does. Do not
pin class strings unless the class *is* the documented contract (a menu's `min-w-32` floor is one;
a shade is not). `tests/setup.ts` holds exactly the harness pieces a current test needs, each with
the test that needs it named.


**Pattern checks** (`tests/components/patterns.test.tsx`) run UI SDK's `checkPattern` against each
composite's WAI-ARIA APG pattern in jsdom: roles, names, states, id references, and the pattern's
keys. A new composite gets a case there. A component that cannot pass lists each known problem
with its reason (a deviation of the primitive, covered by a named behaviour test) or with the issue
that fixes it. Any other problem fails, and so does a known one that stops occurring, so the list
cannot go stale. The table at the top of the file is the status of every component. A behaviour
test for a confirmed, unfixed bug is written as `it.fails` with the issue named beside it.

**Browser tests** (`tests/browser/*.spec.ts`, `pnpm test:browser`) cover what jsdom cannot:
focus moving into a surface and back to its trigger, focus traps, portals and their position in
the viewport, overflow and scrolling, the Sidebar's switch to a Sheet below 768px, and
`prefers-reduced-motion`. Each test opens one demo alone on a fixture page,
`/test/<component>/<story>/` (`examples/catalog/src/pages/test/`), and `openDemo` in
`tests/browser/fixture.ts` waits until React has hydrated it. Query by role and accessible name,
use `data-slot` only where there is no role, and wait for a state (`toBeFocused`, `toBeVisible`),
never for time. A test for a confirmed bug that is not fixed yet stays in the suite, marked
`test.fail()` with the issue's URL, so it turns red the day the bug is fixed and the marker has to
go. The first browser run needs `pnpm exec playwright install chromium`.

**Visual regression** (`tests/visual/components.spec.ts`, `pnpm test:visual`) screenshots 31
representative states (variants, sizes, disabled, invalid, checked, open overlays, the Sidebar
and Table at a phone width) in both themes, 62 images in `tests/visual/__screenshots__/`.
Rendering depends on platform, fonts and browser build, so shots are only taken and compared in
`mcr.microsoft.com/playwright:v1.65.2-noble` as `linux/amd64`. `scripts/visual.ts` builds the site
on the host and runs the tests in that image through Docker, and `playwright.visual.config.ts`
refuses to run anywhere else. On Apple Silicon the image runs under emulation, which is slower but
gives the same pixels CI gets. Animations are disabled, motion is reduced, fonts are awaited and
the caret is hidden, and a test runs only after the page has stopped animating.

A failing shot leaves `-expected`, `-actual` and `-diff` images in `test-results/`. If the change
is intended, run `pnpm test:visual:update`, look at every changed PNG in the PR diff, and say in
the PR which design change each one shows. Nothing updates baselines automatically: the config
sets `updateSnapshots: "none"`, so a missing baseline fails too. The images total about 1.3 MB.
If that grows past a few tens of MB, move them to Git LFS.

**The accessibility audit** (`tests/browser/a11y.spec.ts`) runs axe-core over every demo, in the
light and the dark theme, and over each overlay open, once its animations have settled. A
violation fails with its rule, impact, element and help link. Fix it in the component, or in the
demo if the demo is what breaks the rule. When that is not possible in the same change, add one
entry to `EXCEPTIONS`, matching one rule and specific elements (never a whole rule), with the
issue that will remove it. A false positive gets its evidence instead, ideally a test that keeps
the evidence true. A new demo is audited automatically.
## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and every push to `main`, as four parallel
jobs, each failing on its own:

| Job | Runs |
| --- | --- |
| `checks` | `format:check`, `lint` (ESLint and typecheck), `test` (behaviour, ARIA-pattern and docs tests), `build`, `docs:check` (API tables, generated docs current, `astro check`, site build) |
| `package` | `test:package`: pack, install into a fresh consumer, real Tailwind, Node import, bundle |
| `browser (1/4)` … `(4/4)` | `test:browser` in Chromium, in four shards: focus, overlays, layout, reduced motion, and the axe audit of every demo in both themes. A failure uploads that shard's Playwright report and traces (`browser-report-<n>`) |
| `visual` | The screenshot comparisons, inside `mcr.microsoft.com/playwright:v1.65.2-noble`, the image the baselines come from. A failure uploads `expected`/`actual`/`diff` images (`visual-diff`) |

Recommended branch protection for `main` (a maintainer sets it in the repository settings):
require the `checks`, `package`, `browser (1/4)` to `browser (4/4)` and `visual` checks to pass, and require branches to be
up to date before merging.

The browser suite runs in Chromium only. Firefox and WebKit are not part of the gate yet. Add them
as further Playwright projects when a cross-engine bug makes them worth the time.

## Releasing

Bump `version` in `package.json`, run `pnpm docs:agents` (the generated docs record the version
and ship in the package), run `pnpm verify`, commit, tag `vX.Y.Z` and push the tag.
`.github/workflows/release.yml` runs the four CI jobs above on the tagged commit. Only when all
pass does it build, refuse a tag that does not match `package.json`, and publish to npm through
trusted publishing (OIDC) with provenance. The publish job alone holds `id-token: write`. No
tokens. Running the release workflow by hand (*Run workflow* in the Actions tab) is a rehearsal:
it runs every check and `npm publish --dry-run`, and never publishes.

A change that removes or renames a public export gets a `docs/MIGRATION-<version>.md`
naming every consumer site found and the edit each one needs.

Two baselines make that automatic. `docs/architecture/public-api-0.6.json` lists every 0.6 export;
`tests/docs/public-api.test.ts` checks the source against it and `pnpm test:package` checks the
packed package. `docs/architecture/props-0.6.json` lists what every part declares (props, variants,
what it extends, its `data-slot`s); `tests/docs/props-compat.test.ts` fails on a removed or
narrowed prop, a prop that became required, a removed variant value, or a changed default or
dropped `data-slot` that the migration guide does not name as `` `Part.member` ``.
`node scripts/props-compat.ts --against <ref>` prints the diff of the working tree against a tag,
including inherited props, and `--ref <tag> --out <file>` writes a new baseline.
