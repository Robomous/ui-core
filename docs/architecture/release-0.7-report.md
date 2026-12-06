# Release readiness report for 0.7.0

This report is [#43](https://github.com/Robomous/ui-core/issues/43) (REL-03). It reviews every
issue of the milestone *v0.7.0 · Agent-First Design System & UI SDK Integration*, records the full
verification run, compares the package with 0.6 and recommends the version. Nothing is published
by it: the bump, the tag, the push and the GitHub release wait for the maintainer.

Taken on `main` at `1d0ee3a` (the merge of PR [#131](https://github.com/Robomous/ui-core/pull/131)),
on 2026-12-05, on macOS with Node 24 and pnpm 12.3.4. `package.json` still says `0.6.0`. Every
number below comes from a command that was run for this report; the command is named beside it.

## Summary

- The milestone has 46 issues. 44 are closed, each by a merged pull request. The two open ones are
  this issue and the epic [#44](https://github.com/Robomous/ui-core/issues/44), which close with
  the release.
- 45 pull requests merged since the `v0.6.0` tag (102 commits, 393 files). One more, #68, is a
  closed draft of seeded CI failures, not a change.
- `pnpm verify`, the browser suite and the visual suite all pass on `1d0ee3a`: 640 unit tests, 27
  package tests, 529 browser tests (every demo axe-audited in both themes) and 86 screenshots.
- No export, prop, variant value or `data-slot` of 0.6 was removed or renamed, and no prop type was
  narrowed. 12 exports and 21 props, parts and slots were added.
- Recommended version: **0.7.0**.
- Eight closed issues have an acceptance criterion that is only partly met or a finding that was
  neither fixed nor recorded as deferred. They are listed under *Milestone review* and in
  *Remaining limitations*. None blocks the release; each needs a decision about whether to file it.

## Milestone review

A closed issue's boxes were never ticked, so each one was judged against its pull request, its
files and the code on `main`. "Met" means every criterion has evidence in the repository. The
review was read-only: no issue was reopened, commented on or edited.

| Issue | Title | Closed by | Criteria |
| --- | --- | --- | --- |
| #14 | FND-01 baseline audit | #45 | Met |
| #15 | FND-02 ADR on UI SDK adoption | #46 | Met |
| #16 | FND-03 UI SDK packages, stylesheet, bundle cost | #47 | Met |
| #17 | AGT-01 `AGENTS.md`, `CLAUDE.md` | #48 | Partly: length |
| #18 | DOC-01 extractor metadata | #49 | Met |
| #19 | DOC-02 component manifest | #50 | Met |
| #20 | DOC-03 `llms.txt` and per-component Markdown | #52 | Met |
| #21 | DOC-04 agent docs in the npm package | #53 | Met |
| #22 | AGT-02 `ui-sdk` skill | #54 | Met |
| #23 | AGT-03 `robomous-component-development` skill | #55 | Met |
| #24 | AGT-04 `robomous-component-review` skill | #56 | Met |
| #25 | QA-03 Playwright browser suite | #59 | Partly: browsers, `waitForTimeout` |
| #26 | QA-02 axe-core audits | #63 | Met, one missing open-state audit |
| #27 | QA-01 `checkPattern` tests | #65 | Met |
| #28 | QA-04 visual regression | #66 | Met |
| #29 | QA-05 CI and `verify:full` | #67 | Met |
| #30 | AGT-05 agent evaluation | #69 | Met |
| #31 | POC-01 SortableList behaviour | #70 | Met |
| #32 | POC-02 SortableList component | #71 | Met |
| #33 | POC-03 SortableList docs, verification, export | #72 | Met |
| #34 | POC-04 go/no-go for UI SDK | #73 | Met |
| #35 | CMP-01 CodeBlock language switcher | #83 | Partly: four findings open |
| #36 | CMP-02 FilterParamsBar | #81 | Partly: hydration finding open |
| #37 | CMP-03 SearchInput | #80 | Met |
| #38 | CMP-04 Combobox and Command | #89 | Met |
| #39 | CMP-05 component audit | #115 | Met |
| #40 | ADV-01 advanced component candidates | #118 | Met |
| #41 | REL-01 API and package compatibility | #119 | Met |
| #42 | REL-02 documentation consolidation | #120 | Mostly met: one task on paper |
| #43 | REL-03 this issue | | Open until the release |
| #44 | Epic | | Open until the release |
| #51 | DOC-05 when-to-use guidance | #76 | Met |
| #57 | Drawer does not take focus | #74 | Met |
| #58 | Sidebar tooltip eats the first Escape | #75 | Met |
| #60 | Muted and destructive ink under 4.5:1 | #78 | Met, one decision to confirm |
| #61 | ScrollArea, AttachmentGroup keyboard scrolling | #77 | Met |
| #62 | Compact controls under 24px | #82 | Met |
| #64 | Dialog without a trigger loses focus | #65, #131 | Met on Escape; other paths untested |
| #90 | Tabs `orientation="vertical"` | #123 | Met |
| #91 | Snippet, Table scroll containers | #125 | Met |
| #92 | Toast buttons without a focus ring | #130 | Met |
| #93 | Focus indicators under 3:1, two ring recipes | #129 | Met |
| #94 | DestructiveActionModal gate, focus, role | #126 | Met |
| #95 | Snippet `onCopy`, false "Copied" | #127 | Met |
| #116 | NumberStepper | #128 | Met |
| #121 | SortableList experimental | #122 | Met |

#64 was closed by PR #65 without a fix and reopened with a comment; #131 is the fix, merged after
the first draft of this review.

### Criteria that are not fully met

None of these is a regression and none was reopened. Each states what is missing.

- **#17.** The criterion was an `AGENTS.md` of about 150 lines. It was 149 at merge, 180 after #54,
  which deferred tightening it to #42, and is 206 now (`wc -l AGENTS.md`).
- **#25.** The issue asked for Chromium, WebKit and Firefox, with the others left to #29. The
  suite is Chromium only and `CONTRIBUTING.md` says "not part of the gate yet", so the decision is
  recorded but was not made. The criterion "no `waitForTimeout`" no longer holds: it appears in
  `tests/browser/focus-ring.spec.ts` (twice), `number-stepper.spec.ts` and
  `destructive-action-modal.spec.ts`, all added after #25. The issue also asked for typeahead and
  Select or Combobox outside-click tests; none exists.
- **#26.** The open-state list named Command. There is no open-state audit of `command/`; the
  inline one is audited at rest only.
- **#35.** Four findings of the baseline review were neither fixed nor recorded as deferred: the
  copy button's "Copied" state has no live region in `CodeBlock`; the bare `<pre aria-label>` at
  `code-block.tsx:280`; the `figcaption` sits between the switcher and the code; a `RegExp` is
  built per line. The first is medium, the others low. #95 fixed only the failure path of
  `useCopy`.
- **#36.** `useFilterParams` still reads `window` in its initial `useState`
  (`filter-params.tsx:55`), so a server-rendered page can hydrate with different values. The
  review rated it medium and it was not recorded as deferred. Prop JSDoc and some `data-slot`s the
  review asked for are also open.
- **#42.** The task "rerun AGT-05 scenario 1" was walked through on paper; the PR says so.
  `docs/MIGRATION-0.3.md` and `docs/superpowers/` still name a second internal product.
- **#60.** The issue suggested a step between neutral-500 and neutral-600; the PR took neutral-600
  in full (about 7:1) and asked the maintainer to confirm. Destructive hover (`/20`) on white
  measures 4.38:1, which the PR records.
- **#64.** The no-trigger regression is tested for Escape in `dialog.test.tsx` (Dialog and Sheet)
  and `kit.test.tsx` (DestructiveActionModal). The close button and Cancel paths have no test, and
  the browser suite has none for the no-trigger case.

Two further deviations are recorded in their pull requests and are not gaps: #21 ships the agent
docs at `docs/generated/`, not `docs/agents/`, and #32 first placed SortableList in
`src/experimental/` before #33 exported it.

## Completed work

- **Agent instructions and skills.** `AGENTS.md` and `CLAUDE.md`; the version-matched `ui-sdk`
  skill linked from the installed `@ui-sdk/core`; the `robomous-component-development` and
  `robomous-component-review` skills; five reproducible agent scenarios in
  `docs/agents/evaluation.md`.
- **Agent-readable docs.** The extractor emits agent metadata; `docs/generated/` holds a manifest
  with a JSON schema, `llms.txt` and a Markdown reference for each of 56 components, with
  when-to-use guidance for every one. They ship in the tarball and resolve as
  `@robomous/ui-core/llms.txt` and `@robomous/ui-core/components.manifest.json`.
- **Verification.** Playwright on the Astro catalog (529 tests), axe-core on every demo in both
  themes plus open states, `checkPattern` ARIA-pattern tests, 86 visual baselines in a pinned
  Docker image, and CI that runs every suite on pull requests and before a release.
- **Architecture.** [ADR 0001](../adr/0001-ui-sdk-adoption.md): the order in which a component
  chooses its foundation, and a limited go for UI SDK from a SortableList proof of concept.
- **Components.** SortableList (experimental, on UI SDK `createReorder`); NumberStepper (on Base UI
  `NumberField`); `readFilterParams` and `writeFilterParams` for router-agnostic filter state; and
  audited CodeBlock, FilterParamsBar and SearchInput.
- **Audit.** [`component-audit-0.7.md`](component-audit-0.7.md) covers every remaining component
  and links each finding to an issue; [`advanced-components.md`](advanced-components.md) decides
  nine candidates.
- **Fixes from the audits**, each with a regression test: #57, #58, #60, #61, #62, #64, #90 to #95.
- **Compatibility.** `docs/MIGRATION-0.7.md`, with a prop-level baseline
  (`props-0.6.json`) and an export baseline (`public-api-0.6.json`) that fail the build on a
  removal.

## Deferred work

All of it is open, unmilestoned, and chosen by the maintainer or the audit rather than dropped.

| Issues | What | Why it waits |
| --- | --- | --- |
| #84 to #88 | Combobox and Command follow-ups: separator out of the listbox, result-count announcements, popup name, large collections, virtualization | #38 kept Base UI and cmdk; #88 is held until a product needs it |
| #96 | `"use client"` in ten modules; React Server Components | Not supported in 0.7.0; the README says client-only |
| #97 to #114 | Backlog of the component audit (#39): overflow in overlays, Popover name, ContextMenu, forced-dark popups, Sidebar, InputGroup, caller-prop precedence, Button `asChild disabled`, Progress, ErrorMessage, Slider and Select, small semantics, data-slot hygiene, ScrollArea and Accordion, JSDoc, tests for components without any, CodeBlock palette, colour-literal lint | Not high severity and not a break of a public type |
| #117 | ResizeHandle, a window splitter | Approved for later in #40 |
| #124 | Toast Tab order: the close button comes before the action | Found by #130; separate concern |

Seven advanced candidates were rejected for lack of evidence (#40): TreeView, InlineEdit,
SelectableGrid, IconPicker, TransferList, EditableTable and VirtualizedList as a component. A
rejection reopens when two products name a screen that needs the component.

## Confirmed improvements

Each was measured or tested, not asserted.

- **Contrast.** `--muted-foreground` is neutral-600 in light: muted text on muted surfaces from
  about 4.3:1 to about 7:1. `--destructive` is red-700: ink on its own tint from 4.03:1 to
  5.33:1. `tests/theme/tokens.test.ts` holds a 4.5:1 floor over the pairs, in both themes.
- **One focus ring.** The `focus-ring` utility, 2px and opaque, `--ring` neutral-500, colour
  `!important`. `tests/browser/focus-ring.spec.ts` checks 22 parts in both themes for an opaque 2px
  ring of at least 3:1. Toast measured 4.54:1 in light and 3.52:1 in dark where sonner's shadow
  was 2.83:1 and 1.03:1.
- **Keyboard reach.** ScrollArea, AttachmentGroup, Snippet and Table scrollers are a tab stop
  while they overflow and nothing inside them is tabbable, and are named regions.
- **Target size.** Switch, Checkbox and RadioGroupItem are real 24px buttons (WCAG 2.5.8).
- **Focus.** Drawer takes focus on open; a Dialog or Sheet opened from state returns it to the
  opener; DestructiveActionModal keeps focus while loading and moves it to the input on error.
- **Correctness.** A vertical `Tabs` announces and uses Up and Down; Snippet's `onCopy` type
  compiles and "Copied" is announced only when the clipboard accepted the write; the first Escape
  on the mobile Sidebar closes the Sheet; SearchInput clears on Escape inside a Dialog.
- **Axe.** Two exceptions were removed (#35's contrast and link size), and no `disableRules`
  remains; three per-target exceptions are documented.

## Remaining limitations

- **Experimental SortableList.** It rests on a beta; a minor release may change its parts, props
  and `data-slot`s. Real touch is untested, WebKit passed 7 of 8 demos in #33, and Firefox was not
  run.
- **Chromium only.** The browser and visual suites run on Chromium; the visual baselines are
  amd64 Linux.
- **Known flake.** `tests/components/sortable-list.test.tsx`, "falls back to the English
  sentence…", failed once in a full parallel run and passed 5 of 5 alone. The full run for this
  report passed it (640 of 640). It was not changed here.
- **Not automated.** No screen-reader or real-device pass was made; axe and `checkPattern` do not
  replace one (DESIGN, *Accessibility*).
- **Server components.** Not supported; see #96.
- **Beta dependency.** `@ui-sdk/core` and `@ui-sdk/react` are `0.1.0-beta.24`, ESM-only, pinned
  exactly. A bump is a deliberate change made in both at once.
- **Contrast edges.** Dark muted, secondary and accent surfaces measure 3.19:1 for the focus ring;
  destructive hover on white is 4.38:1 for text.
- **Gaps under *Milestone review*** (#17, #25, #26, #35, #36, #42, #64).
- **Tooling hint.** `astro check` prints a TypeScript 6 deprecation hint for `isTypeOnly` at
  `examples/catalog/scripts/extract-api.ts:218`; it reports 0 errors and 0 warnings.

## Architecture decisions

| Decision | Where |
| --- | --- |
| Foundation order: reuse, compose, native HTML, existing primitive, UI SDK, custom | [ADR 0001](../adr/0001-ui-sdk-adoption.md) section 1 |
| UI SDK: limited go (#34). Only for a behaviour no component or primitive provides, plus `checkPattern` in tests. Never `web.css`, never in a public type, exact pins | ADR 0001 sections 2 to 7 and *Decision: limited go* |
| Combobox and Command stay on Base UI and cmdk (#38) | ADR 0001, *Combobox and Command evaluation* |
| CodeBlock keeps its hand-rolled tablist (#35); `checkPattern("tabs")` passes | PR #83 |
| NumberStepper ships (#116); ResizeHandle later (#117); seven candidates rejected (#40) | [`advanced-components.md`](advanced-components.md) |
| React Server Components are not supported in 0.7.0 (#96 backlog) | README, MIGRATION-0.7 |
| `className` on Switch, Checkbox and RadioGroupItem lands on the 24px button (#82) | MIGRATION-0.7 |
| Focus ring: one opaque 2px `focus-ring`, `--ring` neutral-500 in both themes, colour `!important` (#93) | DESIGN, *Accessibility* |
| DestructiveActionModal is `role="alertdialog"` (#94) | PR #126 |
| SortableList is experimental (#121) | CONTRIBUTING, *Experimental components* |
| No router, data-fetching or state library; routing is a consumer example | ADR 0001 section 8 |

## Test results

Run on `1d0ee3a` in the worktree for this branch, after `pnpm install --frozen-lockfile` (a clean
tree: `git status` empty before and after).

| Command | Result | Time |
| --- | --- | --- |
| `pnpm verify` | exit 0 | 57 s |
| `pnpm format:check` | all files use Prettier style | |
| `pnpm lint` (`eslint .`, `tsc --noEmit`) | clean | |
| `pnpm test` | 42 files, 640 tests passed (642 on the rerun with this report's two new files) | 14.4 s |
| `pnpm build` | clean | |
| `pnpm docs:check` | 56 components and 266 parts extracted; manifest current; agent docs current (57 files); `astro check` 415 files, 0 errors, 0 warnings; site built | |
| `pnpm test:package` | 1 file, 27 tests passed | 13.2 s |
| `pnpm test:browser` (Playwright, Chromium, 7 workers, port 4348) | 529 passed, none failed, skipped or flaky | 1.1 min |
| `pnpm test:visual --no-build` (Docker) | 86 passed, one per baseline in `tests/visual/__screenshots__/` | 40.3 s |

`pnpm verify:full` is `verify`, `test:browser` and `test:visual --no-build`; the three were run as
separate commands, in that order, with the browser suite on port 4348 so it could not meet a server
already on 4329. Docker was running.

`node scripts/props-compat.ts --against v0.6.0`: breaking 0, behaviour 0, widened 1
(`Snippet.onCopy`), added 21.

## Dependency footprint against 0.6

**Runtime dependencies** (`package.json` at `v0.6.0` against now): two added, none removed or
re-ranged.

| Package | 0.6.0 | 0.7.0 |
| --- | --- | --- |
| `@ui-sdk/core` | | `0.1.0-beta.24`, exact |
| `@ui-sdk/react` | | `0.1.0-beta.24`, exact |

Every other dependency and the peers (`react` and `react-dom` at 19 or later, `tailwindcss` 4 or
later) are unchanged. Only SortableList imports UI SDK. Dev dependencies gained
`@playwright/test` 1.65.2 and `@axe-core/playwright` 4.14.1. `exports` gained `./llms.txt` and
`./components.manifest.json`; `files` gained `docs/generated`.

**Packed tarball** (`pnpm pack`, then `stat`):

| | 0.6.0 | 0.7.0 |
| --- | --- | --- |
| Tarball | 125,047 B | 444,065 B |
| Files | 179 | 256 |
| Unpacked | 562,913 B | 2,153,558 B (`docs/generated` 1,411,100 B, `dist` 393,039 B, `src` 327,683 B) |

The growth is the agent docs. `npm pack --dry-run` reports 445.8 kB and 256 files. #53 recorded
369,043 B when it merged; the docs, the NumberStepper page and the extra demos have grown since.

**Bundles.** esbuild 0.28.2, `--bundle --minify --format=esm`, React external, gzip -9, on the
packed tarball installed into an empty project (the method of `baseline-0.6.md`):

| Import | Minified | gzip |
| --- | --- | --- |
| `Button`, 0.6.0 | 53,831 B | 17,609 B |
| `Button`, 0.7.0 | 52,589 B | 17,638 B |
| `Button` and SortableList parts | 115,852 B | 42,891 B |
| `Button` and NumberStepper parts | 96,131 B | 33,928 B |
| everything (`export *`), 0.7.0 | 659,531 B | 208,815 B |
| everything, 0.6.0 (from the ADR) | 558,293 B | 168,659 B |

A Button-only bundle is 1,242 B smaller minified and 29 B larger gzipped than in 0.6, and carries
no UI SDK and no SortableList (`tests/package/consumer.test.ts` asserts both). SortableList adds
63,263 B minified and 25,253 B gzipped over Button; NumberStepper, which brings Base UI's
`NumberField`, adds 43,542 B and 16,290 B. Both are paid only by a consumer that imports them.

## Experimental functionality

**SortableList**, `SortableListItem`, `SortableListHandle` and the types `SortableListAnnouncement`,
`SortableListChangeDetails` and `SortableListChangeReason`. It is exported by name like any other
component, marked "Experimental." in its JSDoc, its page, its README row and the migration guide.
A patch release only fixes bugs in it; a minor release may change its parts, props or `data-slot`s
([CONTRIBUTING, *Experimental components*](../CONTRIBUTING.md#experimental-components)). The
trigger for leaving the state is evidence, not time: a UI SDK release that is not a beta, a second
consumer, or a decision by the maintainer in the component's issue.

## Release implications

- **Semver.** 0.7.0 is correct; see *Version recommendation*.
- **Consumers must read two things.** The package is for client components only, and `className`
  on Switch, Checkbox and RadioGroupItem now styles a 24px button. Both are section 1 of
  `docs/MIGRATION-0.7.md`, which also lists the changed keys, names, focus paths and the ring.
- **Visual change.** Light-theme muted text is darker, the destructive ink is red-700 and every
  focus ring is a 2px neutral-500 band. A consumer's screenshot tests will notice.
- **A new transitive footprint.** Two beta packages become runtime dependencies of every consumer
  and the tarball is about 3.5 times larger. Neither costs a bundle that does not import
  SortableList, but a consumer's install does download them.
- **Process.** `CONTRIBUTING.md`, *Releasing*: bump `version`, run `pnpm docs:agents` (the
  generated docs record the version and ship), run `pnpm verify`, commit
  `chore(release): 0.7.0`, tag `v0.7.0` and push the tag. `release.yml` reruns the four CI jobs,
  refuses a tag that differs from `package.json`, and publishes through OIDC with provenance. A
  GitHub release is created by hand from the notes draft.
- **Not done here.** No version bump, tag, push, publish or GitHub release. #43 and #44 stay open
  and close with the release.
- **Before the release.** Decide whether the gaps under *Milestone review* become issues, and
  confirm the #60 colour decision.

## Version recommendation

**0.7.0**, a minor release of a pre-1.0 package.

- No breaking change in the surface that SemVer covers. REL-01
  ([#41](https://github.com/Robomous/ui-core/issues/41)) found 0 breaking exports and 0
  breaking props, and this report reran it on the final tree: 277 exports in 0.6, all present, 12
  added; `props-compat` breaking 0, behaviour 0.
- The additions are new components, helpers and optional props, which a minor allows.
- Behaviour changes that a consumer can notice are real but are fixes to documented or standard
  behaviour, and each is in the migration guide: vertical Tabs keys, the `alertdialog` role,
  `aria-disabled` while loading, `onCopy` firing only on success, a Snippet and Table scroller's
  name and tab stop, focus return, and the ring. Under 0.x a minor may carry them.
- A patch (0.6.1) would understate it: it adds public API and two runtime dependencies.
- 1.0.0 is not warranted while SortableList rests on a beta and the audit backlog stands.

## Related pull requests

Merged into `main` after the 0.6 baseline (`67d27c8`), grouped by issue. #68, a closed draft of
seeded CI failures for #29, is excluded.

| Group | Pull requests |
| --- | --- |
| Baseline, ADR, measurements | #45, #46, #47 |
| Agent instructions and skills | #48, #54, #55, #56, #69 |
| Agent docs | #49, #50, #52, #53, #76 |
| Verification and CI | #59, #63, #65, #66, #67, #79 |
| SortableList and the go decision | #70, #71, #72, #73, #122 |
| Component audits | #80, #81, #83, #89, #115, #118 |
| Fixes from the audits | #74, #75, #77, #78, #82, #123, #125, #126, #127, #129, #130, #131 |
| NumberStepper | #128 |
| Compatibility and documentation | #119, #120 |
