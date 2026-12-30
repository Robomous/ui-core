<img src="https://cdn.robomous.ai/public-images/robomous-banner.svg" alt="Robomous.ai" width=300 />

-----

# @robomous/ui-core

The Robomous design system, built on top of [shadcn/ui](https://ui.shadcn.com): sixty React
components this package owns outright, over Radix UI and Base UI behaviour — plus cmdk under
`Command`, vaul under `Drawer`, sonner under `Toaster`, UI SDK under `SortableList` and
`ComboboxVirtualList` and TanStack Table under `DataTable` — and the one stylesheet they resolve
through. Extracted from
[Robomous/VisionSet](https://github.com/Robomous/VisionSet), where it grew up.

## Install

```
pnpm add @robomous/ui-core
```

Peer dependencies: `react` ≥ 19, `react-dom` ≥ 19, `tailwindcss` ≥ 4. The behaviour libraries are
ordinary dependencies, so there is nothing else to install. `@ui-sdk/core` and `@ui-sdk/react` are
pinned to one exact beta version. Only `SortableList` imports them, and `ComboboxVirtualList`
imports `@ui-sdk/core`'s `createVirtualizer`: a bundle without those two carries no UI SDK, the rest
of `Combobox` included. `@tanstack/react-table` (TanStack Table v9) is imported by `DataTable` alone,
and a bundle that imports no DataTable part carries none of it. The package depends on no router,
data-fetching or state library.

Keep one copy of each `@radix-ui/*` package. `Drawer` reaches Radix through `vaul`, and the other
overlays through `radix-ui`; with two versions of `@radix-ui/react-dismissable-layer` they cannot see
each other, and Escape can close the layer under a Drawer instead of the Drawer. A pnpm lockfile can
keep the old copy when this package is upgraded: `pnpm why @radix-ui/react-dismissable-layer`
shows it and `pnpm dedupe` removes it.

The package is consumed from client components only. React Server Components are not supported
in 0.7.0: import it from a module marked `"use client"`, not from a server component. Components
render with `renderToString`, and `readFilterBarParams`, `writeFilterBarParams`,
`resolveFilterBarDateRange`, `readFilterParams` and `writeFilterParams` are safe on the server, but
nothing else has been designed or tested for a server boundary.

## Usage

```ts
import "@robomous/ui-core/styles.css";   // once, in the app's entry
import { Button, Card } from "@robomous/ui-core";
import { CheckIcon } from "@robomous/ui-core/icons"; // lucide-react, the set the components use
```

`@robomous/ui-core/icons` re-exports all of lucide-react at the version the components are built
against, so an app draws its own icons from the same set without declaring a second copy. It is a
subpath because four lucide names (`Badge`, `Command`, `Sheet`, `Sidebar`) are also
components; prefer the `…Icon` spelling. One imported icon bundles as one icon.

`DataTable` is the package's table: rows from `columns` and `data`, which it sorts, filters, pages
and selects, or shows as they are with `sortable={false}` and `paginated={false}`. It is imported
from the main entry like every other component.

```ts
import { DataTable, DataTableContent, createDataTableColumnHelper } from "@robomous/ui-core";
```

The stylesheet is the contract. Tailwind v4 reads its `@theme` block, so `bg-primary` in a
component here and `bg-primary` in a consuming app are the same colour by construction. Components
paint with roles (`primary`, `muted`, `success`, `warning`, `info`, `destructive`, `overlay`, …).
Underneath, Tailwind's palette is trimmed to eighteen scales — `neutral`, which the grey roles are
spelled from, and seventeen hues for data such as chart series — while `slate`, `gray`, `zinc`,
`stone`, the tinted neutrals, `white` and `black` produce nothing. A consumer adds an
`@source` for its own sources after the import, and declares any extension of its own in its own
stylesheet.

## For coding agents

The package ships its own agent-readable docs, generated for the version installed:
`docs/generated/llms.txt` indexes one Markdown reference per component (anatomy, props, variants,
state, composition, the guide and its demos), and `docs/generated/components.manifest.json` holds
every component's contract as JSON. Point your agent at them from your own `AGENTS.md` or
`CLAUDE.md`:

```md
UI components come from @robomous/ui-core. Before using one, read
node_modules/@robomous/ui-core/docs/generated/llms.txt and the component's reference it links to.
```

They also resolve through the exports map as `@robomous/ui-core/llms.txt` and
`@robomous/ui-core/components.manifest.json`.

## Built on shadcn/ui

A component enters this package from the shadcn registry and is owned here from then on. It is
not an extension of shadcn: the registry is where a component starts, `components.json` is how it
arrives, and the rules in `docs/DESIGN.md` are what it is adapted to before it is exported. The
command and the adaptation checklist are in
[CONTRIBUTING, *Adding or changing a component*](docs/CONTRIBUTING.md#adding-or-changing-a-component)
and [DESIGN, *Adding a component*](docs/DESIGN.md#adding-a-component). An existing component is
never reinstalled.

shadcn's utility and variant layer — `data-open:`, `data-active:` and the rest, `no-scrollbar`,
`scroll-fade-*`, `shimmer-*` — ships inside the stylesheet as `src/theme/shadcn.css`, a
byte-for-byte copy of `shadcn/tailwind.css` held to the installed package by a test. It is a copy
because the stylesheet ships as source: a package named in it would become a runtime dependency of
every consumer, and `shadcn` is the CLI.

## Repository

```text
src/components/   the components, one file each
src/behaviors/    interaction logic a component needs beyond its primitive
src/hooks/        the hooks the components are built on
src/lib/          helpers the components share
src/theme/        styles.css, the single visual contract; shadcn.css, shadcn's layer
src/index.ts      the public surface, exported by name
components.json   how the shadcn CLI installs a new component here
tests/            unit, browser, visual and packed-consumer tests
examples/catalog  the documentation site (Astro): a page, live demos and API tables per component
scripts/          repository scripts: the public API snapshot, props compatibility, visual runs
docs/             the documents below; generated/ is the agent docs the package ships
```

- [AGENTS.md](AGENTS.md) — the entry point for coding agents working on this repository.
- [docs/DESIGN.md](docs/DESIGN.md) — the rules and how each one is held.
- [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) — scripts, adding a component or a token, tests, the
  docs site, releasing.
- [docs/adr/](docs/adr/README.md) — architecture decisions, starting with how a component chooses
  its foundation.
- [docs/architecture/](docs/architecture/baseline-0.6.md) — the 0.6 baseline and the 0.7 audit and
  roadmap.
- [docs/components/README.md](docs/components/README.md) — what each component is for.
- [docs/MIGRATION-0.3.md](docs/MIGRATION-0.3.md) — moving from 0.2 to 0.3.
- [docs/MIGRATION-0.5.md](docs/MIGRATION-0.5.md) — moving from 0.3/0.4 to 0.5, the next release after 0.2.1.
- [docs/MIGRATION-0.6.md](docs/MIGRATION-0.6.md) — moving from 0.5 to 0.6.
- [docs/MIGRATION-0.7.md](docs/MIGRATION-0.7.md) — moving from 0.6 to 0.7: additive, with the
  client-only statement and the `className` change on Switch, Checkbox and RadioGroupItem.

## Verification

`pnpm verify` is the fast gate: format, lint and typecheck, the unit tests, the build, the docs
site, and a packed-consumer test that installs the tarball into a throwaway project.
`pnpm verify:full` adds the real-browser suite and the visual regression, which runs in Docker, and
is what CI runs on every pull request and before every release. What each suite holds is in
[DESIGN, *Verification*](docs/DESIGN.md#verification); the scripts and how to release are in
[CONTRIBUTING](docs/CONTRIBUTING.md#scripts).
