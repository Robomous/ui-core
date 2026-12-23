# Agent instructions: `@robomous/ui-core`

The Robomous design system: React 19 components owned here, built on shadcn/ui over Radix UI,
Base UI, cmdk, vaul and sonner (and UI SDK, where ADR 0001 allows it), plus one stylesheet that is
the visual contract. This file is the entry point for coding agents: each rule once, in a line,
linked to the document that owns it. Read the linked section before acting on a rule you have not
met before.

## Sources of truth

| Topic | Owner |
| --- | --- |
| What the package is, install, usage, the icons subpath | [README.md](README.md) |
| Design rules: tokens, palette, status, action hierarchy, focus, motion, a11y, state attributes; the [shape of the package](docs/DESIGN.md#the-shape-of-the-package) | [docs/DESIGN.md](docs/DESIGN.md) |
| Scripts, adding a component or token, experimental components, the docs site and generated docs, the shadcn layer, upgrading UI SDK, tests and visual baselines, CI, releasing | [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) |
| How a component chooses its foundation; when UI SDK is allowed | [ADR 0001](docs/adr/0001-ui-sdk-adoption.md) |
| What each component is for and what it is built on | [docs/components/README.md](docs/components/README.md) |
| Every component's contract, machine-readable (parts, props, variants, slots, state, category) | [docs/generated/components.manifest.json](docs/generated/components.manifest.json) |
| One Markdown reference per component, indexed for agents; read it before choosing a component (`docs/generated/components/<slug>.md`) | [docs/generated/llms.txt](docs/generated/llms.txt) |
| The public surface | [src/index.ts](src/index.ts), named exports only, read top to bottom; DataTable, on an optional peer, from [src/data-table.ts](src/data-table.ts) |
| The visual contract | [src/theme/styles.css](src/theme/styles.css) |
| The 0.6 baseline, the export and props snapshots, the 0.7 audit and roadmap | [docs/architecture/](docs/architecture/baseline-0.6.md) |
| Breaking changes and how to migrate | `docs/MIGRATION-<version>.md`, newest [0.7](docs/MIGRATION-0.7.md) |
| Whether these instructions work: five reproducible agent scenarios | [docs/agents/evaluation.md](docs/agents/evaluation.md) |
| Work in progress: the 0.7.0 milestone | [Epic #44](https://github.com/Robomous/ui-core/issues/44) |

If two of these disagree, the code and its tests win; fix the document in the same change.
`docs/plans/` and `docs/architecture/history/` are historical records, not instructions.

## Repository map

```text
src/components/   one file per component, exported by name from src/index.ts
src/behaviors/    interaction logic beyond a primitive, no classes (ADR 0001, section 4)
src/theme/        styles.css (the contract) and shadcn.css (vendored, never edited)
tests/            components/ (jsdom), theme/, lint/, docs/, browser/, visual/, package/
examples/catalog  the Astro docs site: a page, live demos and generated API tables per component
```

## Commands

Node 24 (`.nvmrc`), pnpm from `package.json#packageManager`. What each one does:
[CONTRIBUTING, *Scripts*](docs/CONTRIBUTING.md#scripts).

| Command | When |
| --- | --- |
| `pnpm test` | After any change to `src/` or `tests/`. Fast, jsdom |
| `pnpm lint` | ESLint (including the colour-literal rule) and `tsc --noEmit` |
| `pnpm format:check` | Prettier. Markdown and MDX are hand-formatted at 100 columns and excluded |
| `pnpm build` | Before the docs site or the package test: both consume `dist/` |
| `pnpm docs:agents` | After touching a component, a docs page, a demo or the sidebar groups: regenerates `docs/generated/`, which you commit |
| `pnpm docs:check` | After touching a component's API, a docs page or a demo |
| `pnpm test:package` | After touching exports, dependencies or `styles.css`. Slow; uses the registry |
| `pnpm test:browser` | After touching focus, overlays, menus, positioning, overflow, layout, motion, colour or a demo. Real Chromium, including the axe audit of every demo |
| `pnpm test:visual` | After any visual change. Docker; compares the screenshots in `tests/visual/__screenshots__/`. A changed baseline needs `pnpm test:visual:update` and a reviewed image diff |
| `pnpm verify` | The fast gate: format, lint, tests, build, docs site, packed consumer. Must pass before a PR is ready |
| `pnpm verify:full` | `verify` plus the browser suite and the visual regression (Docker): everything CI runs |
| `pnpm skills:sync` | After `pnpm install` on a fresh clone or worktree, and after upgrading `@ui-sdk/core`: links the version-matched `ui-sdk` skill. The whole procedure: [CONTRIBUTING, *Upgrading UI SDK*](docs/CONTRIBUTING.md#upgrading-ui-sdk) |
| `pnpm docs:dev` | To look at a component in the docs site, in both themes |

## Building or changing a component

1. Choose the foundation in the order of
   [ADR 0001, section 1](docs/adr/0001-ui-sdk-adoption.md#1-the-order-in-which-a-component-chooses-its-foundation):
   reuse, compose, native HTML, existing primitive, UI SDK, custom. Stop at the first that fits.
2. A new component starts from the shadcn registry, and an existing one is never reinstalled:
   [CONTRIBUTING, *Adding or changing a component*](docs/CONTRIBUTING.md#adding-or-changing-a-component)
   has the command (`yes n | pnpm dlx shadcn@latest add <name> --yes`) and why.
3. Adapt it with the checklist in [DESIGN, *Adding a component*](docs/DESIGN.md#adding-a-component).
   Props are documented with JSDoc in the component; the page and demos follow
   [CONTRIBUTING, *The docs site*](docs/CONTRIBUTING.md#the-docs-site).
4. A caller who needs something new gets a prop or variant in the component, never a class string
   spread onto it from outside.

## Design constraints

- Colour only through roles (`bg-primary`, `text-warning`). A literal colour in a class fails lint.
  To add a role, follow [CONTRIBUTING, *Adding a token*](docs/CONTRIBUTING.md#adding-a-token).
- Write states in shadcn's variants (`data-open:`, `data-horizontal:`), never in the attribute a
  library emits (`data-[state=open]:`). See
  [DESIGN, *State attributes*](docs/DESIGN.md#state-attributes).
- Never edit `src/theme/shadcn.css`; anything of ours goes in `styles.css` after the import.
- Every part gets a `data-slot`, and a `className` merged last through `cn`, imported from
  `@/lib/utils` (it knows the role radii; the bare `cn` package fails lint).
- A `<button>` renders `type="button"` unless asked. A menu surface has no exit animation. Status
  is never a stroke on a container. See [DESIGN](docs/DESIGN.md): *Action hierarchy*, *Motion* and
  *Status vocabulary*.
- Icons come from `lucide-react`, and light and dark both work through roles alone
  ([DESIGN, *Adding a component*](docs/DESIGN.md#adding-a-component)).
- No router, data-fetching or state library, no LLM provider
  ([ADR 0001, section 8](docs/adr/0001-ui-sdk-adoption.md#8-product-independence)).

## Accessibility and tests

Native semantics first, then the primitive's; keyboard parity with the pointer; visible focus; no
colour-only state. `Field` is anatomy: the call site writes `aria-describedby` and `aria-invalid`.
Follow the WAI-ARIA APG pattern for a composite widget
([DESIGN, *Accessibility*](docs/DESIGN.md#accessibility)). Tests assert what a screen would lose,
not class strings, by role and accessible name
([CONTRIBUTING, *Tests*](docs/CONTRIBUTING.md#tests)). Browser tests wait for a state, never for
time: `waitForTimeout` fails lint. A confirmed bug fix ships with a regression test. Never delete,
skip or weaken a valid test to make a change pass.

## Agent skills

Skills live in `.agents/skills/` (Codex); `.claude/skills/` links to them for Claude Code
([CONTRIBUTING, *Agent skills*](docs/CONTRIBUTING.md#agent-skills)). Use
`robomous-component-development` to add or change a component, and run `robomous-component-review`
on your own change before the PR is ready and for any audit. `ui-sdk` is UI SDK's official skill,
linked to the copy in the installed `@ui-sdk/core`. The links are not tracked: run
`pnpm skills:sync` after `pnpm install` to create them, and again after upgrading `@ui-sdk/core`.

When you follow the `ui-sdk` skill here, these rules of this repository win over it:

- [ADR 0001](docs/adr/0001-ui-sdk-adoption.md) decides whether UI SDK is used at all; look for a
  Robomous component and its primitives before anything else.
- Never import `@ui-sdk/core/web.css`. Import `layer.css` only under the condition in
  [ADR 0001, section 5](docs/adr/0001-ui-sdk-adoption.md#5-styling-one-theme-and-the-shadcn-variant-layer).
- Don't install `@ui-sdk/react` or another adapter unless the issue you are working on says so.
- Parts and props here are documented with JSDoc; the skill's "no JSDoc" rule is for applications.
- If UI SDK looks broken, write the minimal repro and ask the maintainer before filing anything.

## Dependencies and public API

A new runtime dependency needs a reason in the PR, because every consumer inherits it. Prefer what
is installed; `shadcn` is a dev-only CLI; UI SDK follows
[ADR 0001, section 7](docs/adr/0001-ui-sdk-adoption.md#7-versions).

Removing or renaming an export, or narrowing a prop type, is a breaking change: it needs maintainer
approval and a `docs/MIGRATION-<version>.md` naming every consumer site found and the edit each
needs. [CONTRIBUTING, *Releasing*](docs/CONTRIBUTING.md#releasing) names the tests that fail on a
removed 0.6 export, prop, variant or `data-slot`. An experimental component is the exception
([CONTRIBUTING](docs/CONTRIBUTING.md#experimental-components)); never mark one without the
maintainer.

## GitHub workflow

- Work from an issue. Read it and its dependencies first; if new work appears, open or update an
  issue before widening the change.
- Branch from `main` as `<type>/<issue>-<slug>`, e.g. `feat/31-sortable-list-behavior` or
  `docs/17-agent-instructions`.
- Use Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`), and put
  `Closes #N` in the commit or PR body.
- One concern per PR. The description covers: summary, motivation, decisions, API and dependency
  changes, testing evidence, and limitations.
- Never push to `main`, force-push a shared branch, merge a PR, tag or publish unless the
  maintainer asks. Releasing: [CONTRIBUTING, *Releasing*](docs/CONTRIBUTING.md#releasing).

## Definition of done

- [ ] The foundation was chosen per ADR 0001.
- [ ] The public API matches its siblings' conventions.
- [ ] Roles only; light and dark both checked.
- [ ] Semantics, keyboard, pointer and focus behaviour are tested.
- [ ] Controlled and uncontrolled state are tested where both exist.
- [ ] The docs page, demos, JSDoc and README row are updated.
- [ ] Exports are updated, with no unapproved breaking change.
- [ ] `pnpm verify` passes.
- [ ] A `robomous-component-review` pass found no unresolved critical or high finding.
- [ ] The issue is linked and its acceptance criteria are met.
