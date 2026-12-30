# Contributing

## Setup

Node 24 (`.nvmrc`) and the pnpm named in `package.json#packageManager`.

```
pnpm install
pnpm skills:sync
```

`skills:sync` links the `ui-sdk` agent skill into `.agents/skills/` and `.claude/skills/`. Run it
after `pnpm install` on a fresh clone or worktree; `pnpm verify` needs the links.

The repository is a pnpm workspace: the package at the root, and the documentation site (Astro) at
`examples/catalog` as a second member that depends on it as `workspace:*`.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm test` | The unit suite under jsdom (vitest project `unit`): component behaviour, ARIA-pattern checks, the token and shadcn-layer contracts, and the docs tests (the API extractor, the manifest, the agent docs, the 0.6 compatibility baselines, the skills, the Markdown links). Fast. |
| `pnpm test:package` | Builds, packs, installs the tarball into a temporary consumer, compiles it with a real Tailwind, imports it under Node and bundles it. It also holds the packed package to the 0.6 baseline (every export still there, Button-only bundle size) and builds and renders a Vite + React Router app from the tarball. It imports every `dist` module under the `react-server` condition, with `"use client"` modules replaced by client references the way a server bundle does, so a hook-calling module without the directive fails. Slow; touches the registry. |
| `pnpm test:visual` | Screenshot comparisons of representative components and states, light and dark, inside the pinned Playwright container (Docker required). Builds the site on the host first; `--no-build` skips that. |
| `pnpm test:visual:update` | Rewrites the visual baselines from the current build, in the same container. Review the image diff before committing. |
| `pnpm test:browser` | Playwright in Chromium against the docs site's fixture pages: focus, portals, positioning, overflow, responsive layout, reduced motion, and the axe audit of every demo. Builds the package and the site first, and reuses a server already on port 4329. `PW_ENGINES=webkit` (or `firefox`) runs the same specs in that engine instead; see [*Continuous integration*](#continuous-integration). |
| `pnpm lint` | ESLint (including the colour-literal rule), then `pnpm typecheck`. |
| `pnpm typecheck` | `tsc --noEmit` over `src` and `tests`. |
| `pnpm format` / `pnpm format:check` | Prettier. Markdown is hand-formatted at 100 columns and excluded. |
| `pnpm build` | Cleans `dist/`, compiles `src/` with declarations, and rewrites the `@/` alias to relative paths (`tsc-alias`). |
| `pnpm docs:dev` | Stops any running dev server, drops Vite's dependency cache, builds the package and serves the docs site on <http://localhost:4321>. Named with the colon because plain `docs` is a pnpm built-in. |
| `pnpm docs:check` | Generates the API tables, checks the committed manifest and agent docs are current, runs `astro check` and builds the docs site, as CI does. |
| `pnpm docs:agents` | Regenerates `docs/generated/`: the component manifest, `llms.txt` and the per-component Markdown references. Commit the result. See *The docs site*. |
| `pnpm cn:tables` | Recompiles `src/lib/cn-tables.ts`, the merge tables of the package's `cn`, from `scripts/cn-config.ts` (Tailwind's defaults and the role radii). Run it after adding a role radius or upgrading `cn`; `tests/theme/cn.test.ts` fails while the tables are stale. `cn` is pinned to an exact version in `package.json`, because the tables are in its own format and are read by its `cn/engine`: upgrade it only by bumping the pin and running this. |
| `pnpm skills:sync` | Links the `ui-sdk` agent skill shipped inside the installed `@ui-sdk/core` into `.agents/skills/` and `.claude/skills/`, and records its version in `skills-lock.json`. See *Agent skills* and *Upgrading UI SDK*. |
| `pnpm verify` | The fast gate, in CI order: format, lint, test, build, docs site, package test. |
| `pnpm verify:full` | `verify`, then `test:browser` and `test:visual` (Docker). What CI and the release workflow run, as one local command. |

The files in `scripts/` run under Node's type stripping (`node scripts/<name>.ts`):

| Script | What it does |
| --- | --- |
| `scripts/public-api.ts` | Prints, or with `--out <file>` writes, the package's export surface. `docs/architecture/public-api-0.6.json` is its 0.6 output. See *Releasing*. |
| `scripts/props-compat.ts` | The props, variants and `data-slot`s of every part, and their diff against a baseline or a git ref. See *Releasing*. |
| `scripts/bench-sortable-list.ts`, `scripts/bench-combobox-command.ts` | Timings in Chromium of a large `SortableList`, and of Combobox and Command with a very large collection. `pnpm build` first. They produced the numbers in ADR 0001, are not part of any gate, and are compared on one machine. Rerun them for [section 6 of the ADR](adr/0001-ui-sdk-adoption.md#6-how-adoption-is-judged) when a change adds or upgrades UI SDK. |
| `scripts/bench-resize-handle.ts` | Frames over 50 ms while a `ResizeHandle` drags a panel of 1,000 rows, with the width applied through state and through the panel's style. `pnpm build` first. Not part of any gate. |
| `scripts/visual.ts` | The Docker run behind `pnpm test:visual`. See *Tests*. |

## Adding or changing a component

Before writing anything, choose the foundation in the order of
[ADR 0001, section 1](adr/0001-ui-sdk-adoption.md#1-the-order-in-which-a-component-chooses-its-foundation):
a prop on an existing component, composition, native HTML, a primitive, UI SDK, custom. A new
component that the registry has comes from it:

```
pnpm dlx shadcn@latest add <name>
```

`components.json` tells the CLI to write into `src/components/` and `src/hooks/` with `@/`
imports, which the build resolves. Read the diff, then adapt: the checklist is
[DESIGN.md](DESIGN.md), *Adding a component*, and the `robomous-component-development` skill walks
it step by step. Never reinstall an existing component.

The CLI pulls in an item's registry dependencies, which for most of the newer components include
`button`, `input`, `dialog` and `input-group` — all of them already here and edited. It asks about
each one, and the prompt is interactive: under `CI=1` or a non-terminal stdin it hangs and the
batch stops half-written. Answer it from stdin and the run finishes:

```
yes n | pnpm dlx shadcn@latest add <names> --yes
```

Then check that the files it offered to overwrite are unchanged before reading the diff.

**Internal props merge, never overwrite.** A prop a component sets for itself and then also lets
the caller pass (`style`, `className`, `id`, `icons`, a library's `*Options` object) is merged with
the caller's, so passing one of them never removes what the component needs. Merge `style` and
nested option objects key by key, with the caller's key winning; merge class names through `cn`;
and when an `id` is referenced by ARIA (`aria-controls`, `aria-labelledby`), let the part that
owns the reference follow whatever the id ends up as. A prop that is deliberately the caller's to
decide (`type`, `variant`) can still be overridden whole. Each case gets a regression test that
passes the prop and asserts the internal part survived.

**The `size` prop.** A `size` is a name on a scale, not a measurement: `default` plus the steps
around it, `xs`, `sm` and `lg` (`Button` also has the square `icon`, `icon-xs`, `icon-sm` and
`icon-lg` for a part that holds only an icon). A new part takes its names from that list, with
`default` as the default, and declares them as a `cva` axis (or an inline union, where there is
no variant to style) with a JSDoc on the axis, which the docs table shows. A part with no use for
`xs` does not add it, so the scales differ in how many steps they have, and a name means the same
position in every one: `sm` is smaller than `default` wherever it appears. Some parts differ for a
reason, and each is documented where it lives and listed here, so the next one does not copy it
by accident:

| Part | `size` | Why |
| --- | --- | --- |
| `LoadingDots` | a pixel number, default `4` | The dots sit inline after words of any size and must match them. A scale would need a step for every font size, so the caller passes the diameter. |
| `Spinner` | no prop; a `size-*` class, default `size-4` | It is a `lucide-react` icon, and an icon takes its size from the component that holds it ([DESIGN, *Adding a component*](DESIGN.md#adding-a-component)). A `size` prop is an addition a maintainer can approve; it is not made here. |
| `ErrorMessage` | `sm`, `default`, `lg` | A text size, with its icon scaled to match. Three steps, with no `xs`. |
| `InputGroupButton` | `xs`, `sm`, `icon-xs`, `icon-sm` | Its own scale, sized for a 28px-tall group: its `icon-xs` (24px) and `icon-sm` (28px) are one step larger than `Button`'s (20px and 24px) so the target stays easy to hit. |
| `SidebarMenuSubButton` | `sm`, `md` | Inherited from the vendored shadcn sidebar. `md` is its default, the step other parts call `default`. |

Renaming one of these, or adding `size` to `Spinner`, changes a public prop and needs the
maintainer's approval and a migration guide (*Releasing*).

**Words a component draws.** A string the component writes for the reader or for assistive
technology (an accessible name, a tooltip, an `sr-only` title or description, a button's label) is
a prop named for what it says (`copyLabel`, `moreLabel`, `firstPageLabel`, `mobileTitle`), with
the English text as its default and a JSDoc, so another language needs no fork. `Snippet`,
`ShowMore`, `SidebarTrigger`, `SidebarRail`, `Sidebar`, `CommandDialog`,
`DialogContent`, `SheetContent`, `Combobox`, the ellipses of `Pagination` and `Breadcrumb`,
`Spinner`, `SearchInput`, `ErrorMessage`, `CodeBlock`, `FilterParamsBar`, `FilterBar` and the parts of
`DataTable` follow it. A name that
depends on data is a function of it (`lineLabel`, `searchLabel`), and a `sr-only` lead-in carries
its own punctuation (`removedLabel="Removed:"`). A part that adds a literal word is not done until
it has the prop.

A component changes in one of three ways, and each has its own bar. A prop or variant that only
adds is a normal change. A removal, a rename or a narrowed type needs the maintainer's approval and
a migration guide (*Releasing*). A component marked experimental may change in a minor release
(*Experimental components*).

## Experimental components

A component is experimental when its API or behaviour is expected to change on evidence it does
not have yet: it rests on a beta dependency, it has one consumer, or its design is an open
question. The maintainer decides it in the component's issue, before the component is exported.
Experimental is the exception, not a place to put unfinished work: the component still meets every
rule in [DESIGN.md](DESIGN.md), the tests, the accessibility audit and the docs page of any other.

**Marking.** All four, in the change that adds it:

- The JSDoc on the component's root part opens with "Experimental." and carries an `@experimental`
  tag. The extractor keeps a part's prose and not its tags, so the sentence reaches the API table
  and the agent reference, and the tag shows in editors.
- The page's `description` frontmatter begins "Experimental.". It is the manifest summary and the
  line `llms.txt` shows beside the component. The page opens with
  `<Callout title="Experimental" tone="warning">` saying what may change.
- Its row in [`docs/components/README.md`](components/README.md) begins its note with
  "Experimental.".
- The release's migration guide lists it under *New*, as experimental.

The docs site has no badge or `status` field, and the manifest has no stability field. Adding one
is a change to the extractor, the schema and the page layout, and belongs to its own issue when the
first experimental component makes it worth it.

**What it promises.** Less than a stable component, and nothing across minors. It is exported by
name from `src/index.ts` like any other, a patch release only fixes bugs in it, and a minor release
may change or remove any part, prop, variant or `data-slot` of it. Such a change is named in that
release's migration guide, but does not need the consumer-site search that
[*Releasing*](#releasing) asks of a stable one; no compatibility baseline lists it. It never
promises more than its dependencies do: while it stands on a beta, that beta stays an exact pin
([ADR 0001, section 7](adr/0001-ui-sdk-adoption.md#7-versions)).

**Graduating.** The maintainer decides, in the component's issue, and the same change:

- finds no open issue about its API, accessibility or keyboard behaviour;
- has the pattern check, the browser tests and the demos in the axe audit and the visual regression
  that a stable component of its kind has;
- has been through a release with at least two screens using it and no change to its API, unless
  the maintainer waives that in the issue;
- removes the four marks above and moves its note in the migration guide from experimental to
  stable.

From the next release's baseline it is held like any stable component: nothing is removed or
narrowed without a migration guide.

## The docs site

`examples/catalog` is an Astro app that imports the package through the workspace link, so
`pnpm build` runs first. A component page is `src/content/components/<name>.mdx`; its demos are
`src/demos/<name>/<story>.tsx`, one story per file, and the file is the code sample the page shows.
The API tables are generated into `examples/catalog/src/generated/api/` (gitignored) by
`examples/catalog/scripts/extract-api.ts` from the component sources: `astro dev` and
`pnpm docs:check` run it, and `tests/docs/api-extractor.test.ts` holds its shape and fails once a
component has no page.
Beside the tables, each JSON also records what agents read: each part's JSDoc, its `cva` variants
as lists, the `data-slot` values it renders (and, apart, the ones it writes but never renders: a part
tagged `@virtual`), its controlled/uncontrolled props and whether it takes
`asChild`, plus the file's behaviour libraries (`foundation`), the Robomous components it composes
and its exported types. All of it comes from the source, so write a part's purpose as JSDoc on the
part. The output is deterministic: the same source gives the same bytes.

The site's frame is a drafting sheet: dashed rails and rules with ring nodes, numbered keys, mono
captions. Its rules are `examples/catalog/src/styles/sheet.css`, hooked to the layout's parts by
`sheet-*` classes. Inside the frame, a docs page is one 42rem column (`--measure`, `global.css`)
for its text, rules, tables, demos, code and API reference. A demo is one card, the live stage over
its code (`Preview.astro`); code longer than twelve lines, a demo's or a fenced block's, is folded
with the package's `ShowMore` behind one "Show all N lines" control (`CodeFold.tsx`, and
`lib/fold.ts` for the twelve), which is never sticky: open, it follows the last line, and a close
keeps the folded card in view. The page's outline (`Toc.astro`) marks its current section the way
the sidebar marks the current page. The home is `examples/catalog/src/components/home/`: the
hero, and six cells whose pictures are the live components, driven by the reader (`drive.ts` holds
each cell's state, `scenes/` draws it), each with one note in `notes.ts` that follows the state. A
note says how a part is built, so it has to stay true to `src/`: change it with the part it
describes.

The Components index (`src/pages/components/index.astro`) draws every component as a card: a
vector scene of ONE basic example of it, in `src/components/cards/scenes/<group>.tsx`, drawn with
the card kit (`src/components/cards/kit.tsx`). At rest the card shows the state its interaction
ends in; hovering or focusing it plays that interaction the way the component does: one pointer
walks the scene's targets (`<Press>`, in `step` order) and each change keeps the component's own
property, duration and curve, read from its source and *Motion* in DESIGN.md (`cards.css` holds the
values; under reduced motion nothing plays). Corners are square, colour is the palette's roles, and
text is a bar with its real words (`text`), shown as words only where a person acts on it. Feedback
appears where it does in a product: after a button's promise or a navigation. A new component
needs its scene; `tests/docs/component-cards.test.ts` fails until every slug in `groups.ts` has
one.

`docs/generated/components.manifest.json` is the same information for every component in one file,
for agents. Each entry has an `extracted` half, from the extractor and the demo files, and an
`authored` half: the page's frontmatter (`title`, `description` as the summary, `related`,
`builtOn`, and `whenToUse` / `whenNotToUse` once someone writes them) plus the sidebar group in
`examples/catalog/src/lib/groups.ts` as the category.
`examples/catalog/scripts/build-manifest.ts` writes it, and the file is committed. `pnpm docs:check`
and `tests/docs/manifest.test.ts` fail while it is stale. Its shape is
`docs/generated/components.manifest.schema.json`.

`docs/generated/llms.txt` and `docs/generated/components/<slug>.md` are the agent-readable docs
(<https://llmstxt.org>), written by `examples/catalog/scripts/build-agent-docs.ts` from the manifest
and the pages.
Each reference has the summary, import line, anatomy, props, variants, state props and
composition, followed by the page's prose turned into Markdown. A live demo becomes its file's
source, `Callout` a quote, `Guidelines` a do/don't list, and `Keyboard` a table. Any other JSX
outside a code fence fails the build, so a new documentation component needs a rule there first.
The site serves the same files at `/llms.txt`, `/components/<slug>.md` and
`/components.manifest.json`.

**After changing a component's API or JSDoc, a docs page or its frontmatter, a demo or the sidebar
groups, run `pnpm docs:agents` and commit `docs/generated/`.** It regenerates the manifest and
these files in one go. `pnpm docs:check` and the tests in `tests/docs/` fail while they are stale,
so run it before `pnpm test`. A release also runs it, because the files record the package version.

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
hash in `skills-lock.json`. Only the lock is committed; the two links are git-ignored. After
`pnpm install` on a fresh clone, run `pnpm skills:sync` to create them.
On Windows, clone with `core.symlinks=true`. The CLI sends anonymous usage telemetry unless
`DO_NOT_TRACK=1` or `DISABLE_TELEMETRY=1` is set.

- **Update.** Upgrading `@ui-sdk/core` is followed by `pnpm skills:sync` in the same change
  (*Upgrading UI SDK*). `tests/docs/skills.test.ts` fails while the lock names another version, or
  while either link is missing or points anywhere but the installed package.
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

## Upgrading UI SDK

The policy (exact pins, core and react together, an upgrade as a change of its own) is
[ADR 0001, section 7](adr/0001-ui-sdk-adoption.md#7-versions). The steps:

1. Set `@ui-sdk/core` and `@ui-sdk/react` to the same exact version in `package.json`, with no
   caret, and run `pnpm install`. Read the release notes of every version in between; UI SDK is a
   beta.
2. Run `pnpm skills:sync`, which re-links the version-matched `ui-sdk` skill (the links are
   git-ignored) and rewrites `skills-lock.json`. Commit the lock.
3. Run `pnpm verify:full`. `checkPattern` runs in `pnpm test`, the `SortableList` behaviour and
   browser tests move with the version, and `pnpm test:package` checks that both packages are
   dependencies with one exact pin and that a Button-only bundle still carries no UI SDK.
4. Rerun `scripts/bench-sortable-list.ts` (*Scripts*) and report the bundle and the interaction
   numbers against the ones in the ADR. Name any breaking change you met, and any UI SDK type that
   now reaches an exported type, which must be none.
5. Keep it one change. Do not upgrade `@ui-sdk/*` in a PR that does something else.

## Upgrading Radix

`vaul` and `cmdk` bring `@radix-ui/react-dialog` themselves, so upgrading `radix-ui` alone leaves two
copies in the lockfile, and Escape can close the lower of two layers from different copies. Run
`pnpm update radix-ui`, then `pnpm update --depth 20 "@radix-ui/*"`.
`tests/components/escape-layers.test.tsx` fails while the copies differ.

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

**A caveat we patch: the scroll fades.** shadcn's `scroll-fade*` utilities write `animation` and
then `animation-timeline: scroll(self …)`. A minifier that targets Chrome 115 or later (lightningcss
under Vite's and Astro's default targets, so every production build here and in most apps) folds
the timeline into the `animation` shorthand. Chromium does not accept a timeline there
(`CSS.supports("animation", "1ms a scroll(self inline)")` is `false`), drops the whole
declaration, and no edge fade runs. `styles.css` restates each of those utilities' animation as
longhands, with the timeline behind an unset `var()` that no minifier can fold; the values are
shadcn's. After taking a new shadcn version, check that the names, durations and timelines in that
block still match `shadcn.css`. `tests/package/consumer.test.ts` minifies the packed consumer's CSS
the way an app's bundler does and fails if a fade loses its longhands, and
`tests/browser/scroll-fade.spec.ts` reads the fades on the built docs site.

## Adding a token

A token is a role. Declare it in `:root` and `.dark` in `src/theme/styles.css`, expose it in
`@theme inline` as `--color-<role>: var(--<role>)`, add it to `ROLE_NAMES` in
`tests/theme/tokens.test.ts`, and give it a swatch in
`examples/catalog/src/components/ColorRoles.astro`. If it is not a role — if the name describes a
pigment rather than a purpose — it does not belong here.

A corner is a role too (DESIGN, *Radius*). A new role radius is declared in the role `@theme` block
of `styles.css` as a fraction of `--radius`, added to `RADIUS_ROLES` in `scripts/cn-config.ts`
(then `pnpm cn:tables`, so a caller's `className` still replaces it) and to the role test in
`tests/theme/tokens.test.ts`, and given a row in `examples/catalog/src/components/RadiusRows.astro`.

## Tests

Assert what a screen would lose: roles, focus, `aria-*`, what a click or a keypress does. Query by
role and accessible name. Do not pin class strings unless the class *is* the documented contract (a
menu's `min-w-32` floor is one; a shade is not). A behaviour test goes in `tests/components/`, and a
confirmed bug fix ships with a regression test. Never delete, skip or weaken a valid test to make a
change pass. `tests/setup.ts` holds exactly the harness pieces a current test needs, each with the
test that needs it named.

**Pattern checks** (`tests/components/patterns.test.tsx`) run UI SDK's `checkPattern` against each
composite's WAI-ARIA APG pattern in jsdom: roles, names, states, id references, and the pattern's
keys. A new composite gets a case there. A component that cannot pass lists each known problem
with its reason (a deviation of the primitive, covered by a named behaviour test) or with the issue
that fixes it. Any other problem fails, and so does a known one that stops occurring, so the list
cannot go stale. The table at the top of the file is the status of every component. A behaviour
test for a confirmed, unfixed bug is written as `it.fails` with the issue named beside it.

**Browser tests** (`tests/browser/*.spec.ts`, `pnpm test:browser`) cover what jsdom cannot: focus
moving into a surface and back to its trigger, focus traps, portals and their position in the
viewport, overflow and scrolling, the Sidebar's switch to a Sheet below 768px, and
`prefers-reduced-motion`. Each test opens one demo alone on a fixture page,
`/test/<component>/<story>/` (`examples/catalog/src/pages/test/`), and `openDemo` in
`tests/browser/fixture.ts` waits until React has hydrated it. Query by role and accessible name, use
`data-slot` only where there is no role, and wait for a state (`toBeFocused`, `toBeVisible`), never
for time. `page.waitForTimeout` is an ESLint error in `tests/browser/`. What to use instead: a
web-first `expect` or `expect.poll` on the state the wait was for; `settled(page)` from `fixture.ts`
before reading a computed style a transition drives (it awaits the frame after the interaction and
every finite animation's `finished`); `page.clock` when the page's own timer is the thing under test
(a held button's repeat, a request faked with `setTimeout`), so the test decides how much page time
passes instead of racing it. A test for a confirmed bug that is not fixed yet stays in the suite,
marked `test.fail()` with the issue's URL, so it turns red the day the bug is fixed and the marker
has to go. The first browser run needs `pnpm exec playwright install chromium`.

**Visual regression** (`tests/visual/components.spec.ts`, `pnpm test:visual`) screenshots
representative states (variants, sizes, disabled, invalid, checked, open overlays, SortableList
mid-drag, the Sidebar and DataTable at a phone width) in both themes, one image per state and theme in
`tests/visual/__screenshots__/`.
Rendering depends on platform, fonts and browser build, so shots are only taken and compared in
`mcr.microsoft.com/playwright:v1.65.2-noble` as `linux/amd64`. `scripts/visual.ts` builds the site
on the host and runs the tests in that image through Docker, and `playwright.visual.config.ts`
refuses to run anywhere else. On Apple Silicon the image runs under emulation, which is slower but
gives the same pixels CI gets. Animations are disabled, motion is reduced, fonts are awaited and
the caret is hidden, and a test runs only after the page has stopped animating.

A failing shot leaves `-expected`, `-actual` and `-diff` images in `test-results/`. If the change
is intended, run `pnpm test:visual:update`, look at every changed PNG in the PR diff, and say in
the PR which design change each one shows. Nothing updates baselines automatically: the config
sets `updateSnapshots: "none"`, so a missing baseline fails too. The images total under 2 MB.
If that grows past a few tens of MB, move them to Git LFS.

**The accessibility audit** (`tests/browser/a11y.spec.ts`) runs axe-core over every demo, in the
light and the dark theme, and over each overlay open, once its animations have settled. A
violation fails with its rule, impact, element and help link. Fix it in the component, or in the
demo if the demo is what breaks the rule. When that is not possible in the same change, add one
entry to `EXCEPTIONS`, matching one rule and specific elements (never a whole rule), with the
issue that will remove it. A false positive gets its evidence instead, ideally a test that keeps
the evidence true. A new demo is audited automatically.

**Documentation tests** (`tests/docs/`) hold the docs pipeline and the documents themselves:
`links.test.ts` fails on a repository-relative Markdown link, or a `#section` anchor, that does not
resolve (external links are not fetched; `docs/generated/` is skipped);
`counts.test.ts` fails when the number of components written in prose is not the number of files
in `src/components/`. Both are fast and run in `pnpm test`.

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and every push to `main`, as parallel
jobs, each failing on its own:

| Job | Runs |
| --- | --- |
| `checks` | `format:check`, `lint` (ESLint and typecheck), `test` (behaviour, ARIA-pattern and docs tests), `build`, `docs:check` (API tables, generated docs current, `astro check`, site build) |
| `package` | `test:package`: pack, install into a fresh consumer, real Tailwind, Node import, bundle |
| `browser (1/4)` … `(4/4)` | `test:browser` in Chromium, in four shards: focus, overlays, layout, reduced motion, and the axe audit of every demo in both themes. A failure uploads that shard's Playwright report and traces (`browser-report-<n>`) |
| `browser (webkit)` | The browser specs in WebKit on Linux (`PW_ENGINES=webkit`), without the axe audit. A failure uploads `browser-webkit-report` |
| `browser (firefox)` | The browser specs in Firefox on Linux (`PW_ENGINES=firefox`), without the axe audit. A failure uploads `browser-firefox-report` |
| `visual` | The screenshot comparisons, inside `mcr.microsoft.com/playwright:v1.65.2-noble`, the image the baselines come from. A failure uploads `expected`/`actual`/`diff` images (`visual-diff`) |

Recommended branch protection for `main` (a maintainer sets it in the repository settings):
require the `checks`, `package`, `browser (1/4)` to `browser (4/4)`, `browser (webkit)`, `browser (firefox)` and `visual` checks to pass, and require branches to be
up to date before merging.

**Engines.** Chromium is the gate and the default. The other two engines were run on the whole
suite (#134), and what they said decides what CI does:

| Engine | Where it runs | Result |
| --- | --- | --- |
| WebKit | Linux, `mcr.microsoft.com/playwright:v1.65.2-noble` | Every spec but the axe audit passes (146 of 146, and the four files it surfaced races in, repeated four times: 164 of 164). The run found two test races, fixed in the same change: a key pressed while a smooth scroll was still going, and a stepper test that advanced page time in one step. **In CI.** |
| WebKit | macOS | 37 failures, nearly all `Tab` not landing on a button: macOS WebKit only tabs to buttons with the system keyboard-navigation setting on. Not a component bug, so macOS is not a place to run it. |
| Firefox | macOS (Playwright `firefox-1572`) | Does not launch: `Could not find profile folder`, exit 1, on every test. Not a place to run it. |
| Firefox | the Linux image, amd64 under emulation on an Apple Silicon host | Launches. 6 `SortableList` specs end in `Page crashed`, and a `ScrollArea`'s `scrollTop` reads `28.72` for `29`: the emulated Firefox, not the page. On the native arm64 image the same specs pass. Not a place to run it. |
| Firefox | Linux, native (`mcr.microsoft.com/playwright:v1.65.2-noble`, arm64 here, amd64 on the CI runner) | Every spec but the axe audit passes, three times over (198 specs, 594 runs), after two differences, both in specs and recorded below. **In CI.** |

The two Firefox differences, neither a component bug:

- **Tab after a click.** `focus-ring.spec.ts` clicked the page's corner and pressed Tab until the
  part under test had focus. Firefox starts Tab from the caret that click leaves in the nearest
  text, and starts from it again after the end of the page, so a part drawn before that text (the
  first `TabsTrigger`) was never reached. The helper now clears the selection after the click, which
  changes nothing in Chromium or WebKit.
- **A scroll container is a Tab stop.** Firefox makes every scrollable region keyboard-focusable,
  even one that holds focusable content, where Chromium and WebKit skip it. The `ScrollArea` markup
  is the same in every engine (no `tabindex`, asserted by the same spec), so `scroll-regions.spec.ts`
  accepts the extra stop in Firefox only and checks that the next Tab reaches the first handle.

WebKit and Firefox run on every pull request and push to `main`, one job each with no shards. The
axe audit stays in Chromium: it reads the DOM, not the engine, and visits about 700 pages.
Run `PW_ENGINES=firefox pnpm test:browser` where Playwright's Firefox launches (Linux, not macOS).

To reproduce a Linux run from macOS, serve the built site on an address the container can reach
(`pnpm --filter @robomous/ui-core-docs preview --host 0.0.0.0 --port 4341`), then run the
Playwright image with the repository mounted and a config whose `baseURL` is the host's address
(`host.docker.internal` is refused by the preview server's host check: use its IP).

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
