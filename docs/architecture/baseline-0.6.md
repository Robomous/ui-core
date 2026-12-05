# Baseline: `@robomous/ui-core` 0.6.0

The state of the package before the 0.7.0 milestone (*Agent-First Design System & UI SDK
Integration*, [#44](https://github.com/Robomous/ui-core/issues/44)), so later work has a "before"
to compare against. Written for [#14](https://github.com/Robomous/ui-core/issues/14) from `main` @
`67d27c8` (tag `v0.6.0`), 2026-12-04. Every claim names the file it was read from. A measurement
that could not be taken says so.

The machine-readable half of this baseline is
[`public-api-0.6.json`](public-api-0.6.json), written by `node scripts/public-api.ts --out
docs/architecture/public-api-0.6.json` and held by `tests/docs/public-api.test.ts`.

## Environment and verification

Node 24.21.0, pnpm 12.3.4, macOS 27.2.1 (arm64). Each stage of `pnpm verify` was run on its own, in
CI order:

| Stage | Result | Wall time | Notes |
| --- | --- | --- | --- |
| `pnpm format:check` | pass | not timed | |
| `pnpm lint` (ESLint + `tsc --noEmit`) | pass | 3 s | |
| `pnpm test` (vitest `unit`, jsdom) | pass: 22 files, 188 tests | 7 s | |
| `pnpm build` | pass | 1 s | `dist/` 556 KB on disk, 203,338 B of JS |
| `pnpm docs:check` | pass: 62 pages built, `astro check` 0 warnings | 17 s | Vite warns that a docs-site chunk is over 500 kB minified (site only, not the package) |
| `pnpm test:package` | pass: 1 file, 12 tests | 8 s | Installs from the registry |

**Pre-existing failures: none.** The one warning is the docs-site chunk size, which does not reach
consumers.

## Shape of the package

| What | Count / value | Source |
| --- | --- | --- |
| Component files | 54 | `src/components/*.tsx` |
| Exports from `.` | 277 (273 values, 4 type-only) | `src/index.ts`, `public-api-0.6.json` |
| Type-only exports | `CodeBlockVariant`, `FilterDefinition`, `FilterOption`, `FilterValues` | `public-api-0.6.json` |
| Re-exports from dependencies | `cn` (from `cn`), `toast` (from `sonner`) | `src/index.ts` |
| Hooks | `useIsMobile` (internal, used by Sidebar) | `src/hooks/use-mobile.tsx` |
| `./icons` | all of lucide-react 1.37.0, 6,141 names | `src/icons.ts` |
| `./styles.css` | `./src/theme/styles.css`, shipped as source | `package.json#exports` |
| Packed tarball | 125,047 B (562,913 B unpacked, 179 files) | `npm pack --dry-run` |
| Peers | `react` ≥ 19, `react-dom` ≥ 19, `tailwindcss` ≥ 4 | `package.json` |

### Runtime dependencies (installed versions)

| Package | Version | Used by |
| --- | --- | --- |
| `radix-ui` | 1.6.7 | 29 component files (22 for behaviour, 7 for `Slot` only) |
| `@base-ui/react` | 1.7.0 | Combobox |
| `cmdk` | 1.1.1 | Command, FilterParamsBar |
| `vaul` | 1.1.2 | Drawer |
| `sonner` | 2.0.8 | Toast (`Toaster`, re-exported `toast`) |
| `lucide-react` | 1.37.0 | 22 component files; `./icons` |
| `class-variance-authority` | 0.7.1 | 15 component files |
| `cn` | 0.2.5 | every component (`cn()` class merging) |
| `tw-animate-css` | 1.4.0 | `styles.css` |
| `@fontsource-variable/inter`, `@fontsource-variable/geist-mono` | 5.3.0 | `styles.css` |

### Consumer bundle cost

Measured by bundling `dist/` with esbuild 0.28.2 (`--bundle --minify --format=esm`, React and
React DOM external). Reproduce with:

```
echo 'export { Button } from "./dist/index.js";' > probe.mjs
node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild/bin/esbuild probe.mjs --bundle --minify \
  --format=esm --external:react --external:react-dom --external:react/jsx-runtime --outfile=out.js
```

| Import | Minified | gzip -9 |
| --- | --- | --- |
| `Button` | 53,831 B | 17,609 B |
| `Tabs` + parts | 77,024 B | 25,392 B |
| `CodeBlock` | 155,448 B | 52,155 B |
| `Combobox` | 160,537 B | 53,825 B |
| `FilterParamsBar` | 180,615 B | 58,532 B |
| everything (`export *`) | 558,293 B | 168,659 B |

What the Button-only bundle carries (esbuild metafile): `cn` 27,385 B, `sonner` 19,659 B, Button
2,622 B, `@radix-ui/react-slot` 2,548 B, `class-variance-authority` 643 B. See *Technical debt*
items 1 and 2.

## Component inventory

**Foundation** is the behaviour library the file imports. *Slot* means Radix `Slot` only, for
`asChild`. *Composes* lists the Robomous components the file imports. **State** says where the
controlled/uncontrolled pair comes from: *primitive* means it is inherited from the wrapped
primitive's props (Radix `value`/`defaultValue`/`onValueChange`, `open`/`defaultOpen`/
`onOpenChange`, `checked`/`defaultChecked`/`onCheckedChange`), *own* means the file implements the
pair itself, and *—* means the component has no state. **Tests** are the files in
`tests/components/` that name one of its parts. Every component has a page in
`examples/catalog/src/content/components/` and a row in `docs/components/README.md`; **Demos** is
the number of story files in `examples/catalog/src/demos/<slug>/`.

| Component | Lines | Parts | Foundation | Composes | State | Tests | Demos |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Accordion | 84 | 4 | Radix Accordion | | primitive | disclosure | 5 |
| Alert | 104 | 4 | native (`role="alert"`/`"status"`) | | — | components | 6 |
| Attachment | 193 | 9 | Slot | Button | — (`state` prop is display) | components | 8 |
| Avatar | 96 | 6 | Radix Avatar | | — | components | 6 |
| Badge | 56 | 1 | Slot | | — | components | 6 |
| Breadcrumb | 107 | 7 | Slot | | — | components | 6 |
| Button | 72 | 1 | Slot | | — | button, components, drawer, dropdown-menu, popover | 8 |
| ButtonGroup | 81 | 3 | Slot | Separator | — | components | 6 |
| Card | 86 | 7 | native | | — | components | 7 |
| Checkbox | 36 | 1 | Radix Checkbox | | primitive | form-controls | 7 |
| CodeBlock | 356 | 1 | native `pre`; hand-rolled tablist | Button, Select | own, internal only (selected variant) | kit | 8 |
| Collapsible | 21 | 3 | Radix Collapsible | | primitive | disclosure | 5 |
| Combobox | 271 | 14 | Base UI Combobox | Button, InputGroup | primitive | combobox | 7 |
| Command | 181 | 9 | cmdk (+ Radix Dialog via Dialog) | Dialog, InputGroup | primitive | command, components | 4 |
| ContextMenu | 249 | 15 | Radix ContextMenu | | primitive | components, context-menu | 5 |
| DestructiveActionModal | 166 | 1 | Radix Dialog (via Dialog) | Button, Dialog, Input, Spinner | caller-owned `open` | kit | 5 |
| Dialog | 163 | 10 | Radix Dialog | Button | primitive | components, dialog, drawer, dropdown-menu | 6 |
| Drawer | 118 | 10 | vaul | | primitive | components, drawer | 5 |
| DropdownMenu | 265 | 15 | Radix DropdownMenu | | primitive | components, context-menu, dropdown-menu, kit, popover | 7 |
| Empty | 95 | 6 | native | | — | components | 6 |
| ErrorMessage | 94 | 1 | native (`role="alert"`) | | — | kit | 7 |
| Field | 225 | 10 | native (`role="group"`, `role="alert"`) | Label, Separator | — | components, field | 7 |
| FilterParamsBar | 256 | 1 + hook | cmdk (+ Radix via Popover, Select, HoverCard) | Button, Command, HoverCard, Popover, Select | own (`values`/`defaultValues`/`onValuesChange`) | kit | 5 |
| HoverCard | 38 | 3 | Radix HoverCard | | primitive | popover | 5 |
| InputGroup | 146 | 6 | native | Button, Input, Textarea | — | none directly (exercised through Combobox, Command, SearchInput) | 7 |
| Input | 20 | 1 | native | | native | dialog, field | 7 |
| Item | 191 | 10 | Slot | Separator | — | components, structure | 7 |
| Kbd | 28 | 2 | native | | — | components | 6 |
| Label | 20 | 1 | Radix Label | | — | field, form-controls | 6 |
| LoadingDots | 44 | 1 | native | | — | kit | 6 |
| Pagination | 113 | 7 | native `nav` | Button | — | components | 5 |
| Popover | 94 | 7 | Radix Popover | | primitive | components, popover | 5 |
| Progress | 35 | 1 | Radix Progress | | — | components, structure | 5 |
| RadioGroup | 45 | 2 | Radix RadioGroup | | primitive | components | 6 |
| ScrollArea | 70 | 2 | Radix ScrollArea | | — | components | 5 |
| SearchInput | 119 | 1 | native (via InputGroup) | InputGroup, Kbd, Spinner | own (`value`/`defaultValue`/`onValueChange`) | kit | 7 |
| Select | 195 | 10 | Radix Select | | primitive | components, form-controls | 8 |
| Separator | 29 | 1 | Radix Separator | | — | **none** | 6 |
| Sheet | 129 | 8 | Radix Dialog | Button | primitive | dialog, drawer, sidebar | 5 |
| ShowMore | 132 | 3 | native | Button | own (`open`) | kit | 5 |
| Sidebar | 648 | 23 | Slot (+ Sheet, Tooltip) | Button, Input, Separator, Sheet, Skeleton, Tooltip | own (`open`/`defaultOpen`/`onOpenChange`, cookie) | sidebar | 8 |
| Skeleton | 17 | 1 | native | | — | **none** | 5 |
| Slider | 61 | 1 | Radix Slider | | primitive | form-controls | 6 |
| Snippet | 92 | 1 | native | Button | — | kit | 7 |
| Spinner | 18 | 1 | native (`role="status"`) | | — | components | 5 |
| SplitButton | 74 | 1 | Radix (via DropdownMenu) | Button, ButtonGroup, DropdownMenu | — | kit | 6 |
| Switch | 33 | 1 | Radix Switch | | primitive | form-controls | 6 |
| Table | 413 | 12 | native `table` | Button, ButtonGroup, Select, Skeleton, Tooltip | — | components, structure, table-frame, table-pagination | 8 |
| Tabs | 79 | 4 | Radix Tabs | | primitive | components | 7 |
| Textarea | 19 | 1 | native | | native | **none** | 7 |
| Toast | 164 | 1 + `toast` | sonner | | — | toast | 8 |
| ToggleGroup | 88 | 2 | Radix ToggleGroup | Toggle | primitive | components, structure | 6 |
| Toggle | 46 | 1 | Radix Toggle | | primitive | components, sidebar | 6 |
| Tooltip | 54 | 4 | Radix Tooltip | | primitive | **none** | 6 |

By foundation: 22 files wrap a Radix behaviour primitive, 7 use Radix only for `Slot` (29 import
`radix-ui`), 1 Base UI, 2 cmdk, 1 vaul, 1 sonner, and 20 are native HTML or composition of other
Robomous components.

## Hand-rolled interaction logic

Everything outside a primitive that manages focus, keys, subscriptions or ARIA wiring.

| Where | What | Kind |
| --- | --- | --- |
| `src/components/code-block.tsx:186-220` | `role="tablist"` with its own `onKeyDown` (ArrowLeft/Right, Home, End), selection follows focus, focus moved with `querySelectorAll('[role="tab"]')[next]`; tabs keyed by `item.label` | Reimplements a primitive the package already has (`Tabs`, Radix) |
| `src/components/filter-params.tsx:42-71` | `useFilterParams`: reads `window.location.search`, subscribes to `popstate`, writes with `window.history.replaceState` | External subscription, but writes behind any router's back |
| `src/components/search-input.tsx:56-66` | Document-level `keydown` for ⌘K/Ctrl+K, one listener per instance with `shortcut` | Legitimate external subscription; no ownership rule between instances |
| `src/components/search-input.tsx:90-100` | Escape clears the field (`onKeyDown`) | Own key handling |
| `src/components/sidebar.tsx:106-116` | `window` `keydown` for the toggle shortcut | Legitimate external subscription |
| `src/components/sidebar.tsx:80-85` | Stored open state read from a cookie (`readSidebarCookie`, line 29) in an isomorphic layout effect | External state |
| `src/components/toast.tsx:21-25` | `MutationObserver` on `<html class>` to follow the theme | Legitimate external subscription |
| `src/components/table.tsx:22-31` | `ResizeObserver` to detect horizontal overflow | Legitimate external subscription |
| `src/components/table.tsx:81-85` | `TableFrameTitle` registers itself with its frame in an effect | Parent/child registration |
| `src/components/popover.tsx:47-57` | `PopoverAnchor` sets state in a mount effect only to change its `key` and remount | Workaround; no comment says what for |
| `src/components/breadcrumb.tsx:55-65` | `BreadcrumbPage` is a `span` with `role="link"`, `aria-disabled`, `aria-current="page"` | Manual ARIA (shadcn's shape) |
| `src/components/pagination.tsx:9-10` | `<nav role="navigation">` | Redundant role on a native element |

## Test coverage

The suite asserts behaviour, not class strings (`docs/CONTRIBUTING.md`, *Tests*): roles, focus,
`aria-*`, keyboard outcomes, dismissal, form posting, controlled state.

- **No behaviour test names the component:** Separator, Skeleton, Textarea, Tooltip. InputGroup
  has no test of its own and is exercised only through Combobox, Command and SearchInput.
- **Thin coverage for interactive logic of our own:** SearchInput has two tests (clear with button
  and Escape; ⌘K focus); FilterParamsBar three (suggestion/remove/readonly, pick from the list, URL
  through `useFilterParams`); CodeBlock five, one of which covers the tablist keyboard path
  (`tests/components/kit.test.tsx`).
- **Not testable in the current harness:** everything that needs layout or a real browser —
  positioning and collision of popups, overflow and scroll fades, focus-visible, pointer capture,
  drag, animations and `prefers-reduced-motion`, contrast. Every test runs in jsdom
  (`vitest.config.ts`).
- **No automated accessibility audit** (axe or an ARIA-pattern checker) and **no visual
  regression** test exist.
- Contracts held outside `tests/components/`: tokens (`tests/theme/tokens.test.ts`), the vendored
  shadcn layer (`tests/theme/shadcn.test.ts`), the docs API extractor
  (`tests/docs/api-extractor.test.ts`), the packed consumer (`tests/package/consumer.test.ts`).

## Documentation

- Every component has an MDX page, at least four demos, a generated API table and a README row.
- API tables come from `examples/catalog/scripts/extract-api.ts`: parts, declared props, `cva`
  variants and defaults, `extends`, prop JSDoc, helpers. It does not record component-level
  descriptions, `data-slot` values, the behaviour foundation, composition, exported types or
  controlled/uncontrolled pairs, and variant values are one joined string.
- There is no agent-facing documentation: no `AGENTS.md`/`CLAUDE.md`, no `llms.txt`, no
  machine-readable manifest, and nothing documentary ships in the tarball beyond `src/`.

## Capabilities

What 0.6 already does well, and the milestone must keep:

- One visual contract (`src/theme/styles.css`) with roles, a trimmed palette and a lint rule that
  rejects colour literals in class strings (`eslint.config.js`).
- Behaviour delegated to mature primitives for every overlay, menu and form control.
- An explicit, named public surface (`src/index.ts`) and an icons subpath that avoids name clashes.
- A packed-consumer test that compiles the stylesheet with a real Tailwind, imports the entry under
  Node and checks tree shaking with Vite.
- A release workflow that runs the whole gate and publishes with OIDC provenance
  (`.github/workflows/release.yml`).

## Technical debt

1. **`toast` drags sonner into bundles that do not use it, under esbuild.** `src/index.ts`
   re-exports `toast` from `sonner`, and `sonner` 2.0.8 declares no `sideEffects`, so esbuild keeps
   all 19,659 B of it in a Button-only bundle. The tree-shaking check in
   `tests/package/consumer.test.ts` bundles with Vite only, which does drop it, so the check passes.
2. **`cn` is the largest part of every bundle**: 27,385 B minified of the 53,831 B Button-only
   bundle.
3. **`useFilterParams` is invisible to routers** (`src/components/filter-params.tsx:42-71`). A
   router's own search-params state goes stale after `history.replaceState` is called outside it.
   Tracked in [#36](https://github.com/Robomous/ui-core/issues/36).
4. **CodeBlock duplicates Tabs** (`src/components/code-block.tsx:186-220`), and its selected
   variant cannot be controlled. Tracked in [#35](https://github.com/Robomous/ui-core/issues/35).
5. **Global shortcuts have no owner.** Every SearchInput with `shortcut` registers ⌘K, and Sidebar
   registers its own key on `window`. Two instances race for focus. Tracked in
   [#37](https://github.com/Robomous/ui-core/issues/37).
6. **The extractor's index is non-deterministic**: `writeAll` writes `generatedAt: new
   Date().toISOString()` (`examples/catalog/scripts/extract-api.ts:84`). It is gitignored today
   but blocks committing generated docs. Tracked in
   [#18](https://github.com/Robomous/ui-core/issues/18).
7. **Unexplained remount in `PopoverAnchor`** (`src/components/popover.tsx:47-57`).
8. **Manual ARIA to re-check**: `BreadcrumbPage` as `span[role=link]`, Pagination's redundant
   `role="navigation"`. Left for the catalog audit
   ([#39](https://github.com/Robomous/ui-core/issues/39)).
9. **Untested components**: Separator, Skeleton, Textarea, Tooltip (see *Test coverage*).
10. **The docs site ships a chunk over 500 kB minified** (`pnpm docs:check` warning). This affects
    only the site.

## Where UI SDK could help

Classified for the adoption ADR ([#15](https://github.com/Robomous/ui-core/issues/15)). The
behaviour names are from `@ui-sdk/core` 0.1.0-beta.24 and are verified again before use.

| Candidate | Behaviour | Benefit | Risk | Why |
| --- | --- | --- | --- | --- |
| A reorderable list (new, SortableList) | `createReorder` | high | medium | Nothing in the current stack reorders; keyboard reordering, announcements and cancel come with it. Medium risk: beta, and no React-level docs for it |
| ARIA-pattern tests for existing components | `checkPattern` (`@ui-sdk/core/testing`) | high | low | A dev-only dependency that audits Radix, Base UI and cmdk output without changing runtime code |
| CodeBlock's language tabs | `createRovingFocus`, or reuse `Tabs` | medium | low | Removes the hand-rolled roving focus; reusing `Tabs` may be simpler still |
| FilterParamsBar's popup and option list | `createPopup`, `createListbox` | medium | medium | Several stateful pieces composed by hand; the URL problem (debt 3) is unrelated to UI SDK |
| Table row/cell selection, if it is ever needed | `createGridFocus`, `createSelection`, `createCellRange` | medium | medium | No current requirement; listed for the advanced-components evaluation |
| SearchInput | none needed | low | low | Little interaction logic beyond the shortcut subscription |
| Combobox, Command | `createListbox`, `createTypeahead`, `createVirtualizer` | low | high | Base UI and cmdk are mature; replacing them needs evidence, such as large collections |
| Radix-backed overlays, menus and form controls | — | low | high | Working, tested, accessible; no reason to migrate |
