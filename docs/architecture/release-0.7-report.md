# Release readiness report for 0.7.0

This report is [#43](https://github.com/Robomous/ui-core/issues/43) (REL-03). It reviews every
issue of the milestone *v0.7.0 · Agent-First Design System & UI SDK Integration*, records the full
verification run, compares the package with 0.6 and recommends the version. Nothing is published
by it: the bump, the tag, the push and the GitHub release wait for the maintainer.

First taken on `main` at `1d0ee3a` (the merge of PR
[#131](https://github.com/Robomous/ui-core/pull/131)) on 2026-12-05. That draft found eight gaps;
each was filed, fixed and merged, and the report was rerun on `main` at `341eba4` (the merge of PR
[#151](https://github.com/Robomous/ui-core/pull/151)) on 2026-12-06, on macOS with Node 24 and
pnpm 12.3.4. `package.json` still says `0.6.0`. Every number below comes from a command that was
run for this report; the command is named beside it.

**After the rerun.** Two pull requests merged on 2026-12-09, after `341eba4`, and this report was
amended for them ([#157](https://github.com/Robomous/ui-core/issues/157)) without rerunning it:
the numbers in the sections below are still those of `341eba4`.

- [#154](https://github.com/Robomous/ui-core/pull/154) (closes #153) simplifies the docs site's
  examples to each component's variants and a few simple uses. Demo copy and test selectors
  changed; no component did.
- [#156](https://github.com/Robomous/ui-core/pull/156) (closes #155) splits the focus into two
  recipes. Bordered fields, Button, Toggle and Badge wear a soft focus, `--ring-soft` with
  `focus-ring-soft`, which is below 3:1 by the maintainer's decision. Every other part keeps the
  opaque 2px `focus-ring`. An invalid field is a destructive border with no ring at rest, and its
  label no longer turns red. One role and one utility are added; nothing is removed.

Verified on the merge of #156 into `main` (`82b0782`): `pnpm verify` passed with 727 unit and 27
package tests; `pnpm test:browser` passed 584 in Chromium; the 86 visual baselines were regenerated
from scratch and 12 changed, the invalid states, the open Combobox and NumberStepper's overview; CI
passed every job, WebKit included.

## Rerun on 2026-12-17

The sections below record the first runs, on `1d0ee3a` and `341eba4` (2026-12-05 and 2026-12-06).
A great deal merged after them: the maintainer's catalog review ([#213](https://github.com/Robomous/ui-core/issues/213),
closed) turned into about forty pull requests, and this section is the rerun that supersedes the
numbers below where the two differ. Everything here comes from a command run for this report, on
macOS with Node 24.21 and pnpm 12.3.4, in the worktree of branch `feat/268-calendar` at `8d43820`:
`main` at `717d4ca` plus [#286](https://github.com/Robomous/ui-core/pull/286) (Calendar, closes
[#268](https://github.com/Robomous/ui-core/issues/268)). The other open pull request,
[#285](https://github.com/Robomous/ui-core/pull/285) (closes
[#284](https://github.com/Robomous/ui-core/issues/284)), changes one test file. When both merge,
this section describes `main`.

**Merged after this rerun**, on 2026-12-24, and recorded here without rerunning it: the numbers in
this section are still those of `8d43820`.

- [#293](https://github.com/Robomous/ui-core/pull/293) (closes #291): browser-test fixes and the
  FilterBar page's overflow at 390px.
- [#295](https://github.com/Robomous/ui-core/pull/295) (#290): the role radii, Switch and Slider
  redrawn (the Slider in neutrals, #297), a soft destructive Button, and **DataTable**, on TanStack
  Table, which replaces `Table`. Table's twelve parts are the release's one removal, approved by the
  maintainer and listed in `APPROVED_REMOVALS`. **AsciiLoader** (#224), added during the milestone,
  is removed before it ships.
- [#300](https://github.com/Robomous/ui-core/pull/300) and
  [#301](https://github.com/Robomous/ui-core/pull/301) (#288): the docs site's home and chrome.
- [#292](https://github.com/Robomous/ui-core/pull/292) (#289): an illustrated card for every
  component on the Components index.

With them `main` has 60 components and 356 exports: 277 in 0.6, 265 present, the 12 approved
removals gone and 91 added (`node scripts/public-api.ts`).

**The milestone.** 136 issues: 134 closed, 2 open, [#43](https://github.com/Robomous/ui-core/issues/43)
and the epic [#44](https://github.com/Robomous/ui-core/issues/44), which close with the release
(`gh api repos/Robomous/ui-core/milestones/1`). 135 pull requests merged since the `v0.6.0` tag
(`gh pr list --state merged --search "merged:>=2026-11-04"`), 394 commits and 1,002 files changed
(`git diff --shortstat v0.6.0 main`: 108,277 insertions, 16,333 deletions). Every closed issue has a
merged pull request. Two issues were closed without one on 2026-12-17, with a comment each:
[#244](https://github.com/Robomous/ui-core/issues/244) (FilterParamsBar *Agrupar*, superseded by
FilterBar, #267) and #213 (the review's tracker, every decision of which had landed).
[#284](https://github.com/Robomous/ui-core/issues/284) and #268 have no milestone and close with
their pull requests.

**What the milestone grew into after the first runs**, none of it a regression and all of it in
`docs/MIGRATION-0.7.md`:

- **FilterBar** ([#267](https://github.com/Robomous/ui-core/issues/267)) replaces `FilterParamsBar`,
  which is deprecated in 0.7 and removed in 0.8; **Calendar** (#268).
- **The field redrawn** by the maintainer's choices: one surface (#278), one focus (#270), one
  hover (#272), a filled compound as an opt-in (#264), Composer drawn as a Textarea (#273), the
  `selection` role and its Halo focus (#246), and the colour roles `--focus-edge`, `--focus-halo`,
  `--field-hover` and `--selection-ink`.
- **New or redrawn components:** AsciiLoader (#224), the Drawer bottom sheet (#223), EmptyGhost
  (#247), Progress stages (#241), SortableList *Directo* (#230), a Slider with a value bubble (#249),
  ResizeHandle with a grip and a collapse (#235), the Sidebar brand row (#232), the Command
  launcher (#227), and animated Collapsible, ShowMore and FieldError (#228, #229, #263).
- **Motion tests stabilised** ([#276](https://github.com/Robomous/ui-core/issues/276),
  [#280](https://github.com/Robomous/ui-core/issues/280) and #284): three timing-flaky specs and
  one WebKit rendering quirk, each diagnosed rather than skipped.

| Command | Result |
| --- | --- |
| `pnpm verify:full` | exit 0 (`verify`, then `test:browser`, then `test:visual --no-build`, with Docker running) |
| `pnpm format:check` | all files use Prettier style |
| `pnpm lint` (`eslint .`, `tsc --noEmit`) | clean |
| `pnpm test` | 75 files, 1,607 tests passed, 1 skipped (28.1 s) |
| `pnpm build` | clean |
| `pnpm docs:check` | 61 components and 292 parts extracted; manifest current; agent docs current (62 files); `astro check` 0 errors; site built |
| `pnpm test:package` | 1 file, 33 tests passed (14.5 s) |
| `pnpm test:browser` (Chromium) | 1,063 passed, none failed or flaky (1.5 min), every demo axe-audited in both themes |
| `pnpm test:visual --no-build` (Docker) | 194 passed, one per baseline (1.3 min) |

The one skipped unit test is `tests/docs/skills.test.ts`'s check of the linked `ui-sdk` skill, which
`it.skipIf(!linked)` leaves out when `pnpm skills:sync` has not run in the worktree.

CI passed every job on #285 and #286, Firefox included (`checks`, `package`, `visual`, four
Chromium shards, `browser (webkit)` and `browser (firefox)`). Firefox, which CI runs and this macOS
cannot, had failed twice on #285's own spec for two causes found and fixed in that pull request (an
unheld `margin-top` transition, then a first layout read taken one frame too early); its third run
passed.

**The 0.6 surface.** `public-api-0.6.json` against `src/index.ts`: 277 exports in 0.6, all present as
the same kind; 345 now, 68 added. `node scripts/props-compat.ts --against v0.6.0` reports
breaking 3, behaviour 3, widened 3, added 157, and `tests/docs/props-compat.test.ts` passes, which
means each is named in `docs/MIGRATION-0.7.md`:

- *Breaking 3* are `Drawer.snapPoints`, `activeSnapPoint` and `setActiveSnapPoint`, whose type is
  now written through a local alias, `SnapPoint = number | string`. The set of accepted values is
  the same, so no 0.6 call site stops compiling; the extractor reads the alias as a different type.
- *Behaviour 3* are `FieldTitle`'s `data-slot` (`field-label` is now `field-title`) and
  `SelectContent`'s defaults (`position` `"popper"` and `align` `"start"`, the list opens beside
  its trigger, #226), both chosen by the maintainer.
- *Widened 3* are `Badge.variant` (adds `count`, in its type and in its variants) and `Snippet.onCopy`.

The first report said "breaking 0, behaviour 0". That is no longer true of the raw tool output, and
the honest reading is that the guarantee changed from "no 0.6 usage changes" to "no 0.6 usage stops
compiling or loses an export, and every changed default, slot and key is listed". A consumer who
selects `data-slot="field-label"` on a `FieldTitle`, or relies on `SelectContent` aligning to the
selected item, notices.

**Dependencies.** `package.json` at `v0.6.0` against now: the runtime dependencies are the same two
additions as before (`@ui-sdk/core` and `@ui-sdk/react`, `0.1.0-beta.24`, exact) and nothing
removed or re-ranged; Calendar adds none (ADR 0001, *Calendar evaluation*). Dev dependencies:
`@playwright/test` 1.65.2 and `@axe-core/playwright` 4.14.1 added, and `react`, `react-dom`,
`tailwindcss` and `typescript` moved to the workspace catalog.

| | 0.6.0 | now (`pnpm pack`) |
| --- | --- | --- |
| Tarball | 125,047 B | 737,245 B |
| Files | 179 | 291 |
| Unpacked | 562,913 B | 3,513,344 B |

The tarball is 5.9 times 0.6's, from the agent docs (`docs/generated` now holds a page for each of
61 components) and a larger `src`, which ships. The bundle sizes below were not remeasured for this
section, so they are the first run's and say nothing about the fields redrawn since.

**Gaps this rerun found, and what was done.**

| Gap | Where | Action |
| --- | --- | --- |
| `docs/MIGRATION-0.7.md` section 4 said 313 exports; the true count was 345 | migration guide | Corrected in the pull request that carries this report |
| Three visual or behaviour changes were in no document: the Button press scale (#261), `FieldError`'s row (#263) and the field hover veil (#272) | migration guide, notes draft | Added to both |
| The notes draft predated FilterBar, Calendar, ResizeHandle's collapse and the field redraw | notes draft | Added; sizes and the count of 56 components updated to 737 KB and 61 |
| `FilterParamsBar` has no removal date outside #267 | notes draft | The notes now say "removed in 0.8" under *Check these* |

**Still the maintainer's.** Merge #285 and #286, rerun this section's table on the release commit
(CI does it on the tag), bump `version`, run `pnpm docs:agents`, commit `chore(release): 0.7.0`,
tag `v0.7.0`, push, and create the GitHub release from the notes draft. None of that was done here.

## Summary

- The milestone has 54 issues. 52 are closed, each by a merged pull request. The two open ones are
  this issue and the epic [#44](https://github.com/Robomous/ui-core/issues/44), which close with
  the release.
- 53 pull requests merged since the `v0.6.0` tag (121 commits, 402 files). One more, #68, is a
  closed draft of seeded CI failures, not a change.
- `pnpm verify`, the browser suite and the visual suite all pass on `341eba4`: 722 unit tests, 27
  package tests, 581 browser tests in Chromium (every demo axe-audited in both themes) and 86
  screenshots. CI also runs the browser suite in WebKit (176 tests).
- No export, prop, variant value or `data-slot` of 0.6 was removed or renamed, and no prop type was
  narrowed. 12 exports and 23 props, parts and slots were added.
- Recommended version: **0.7.0**.
- Every closed issue now meets its acceptance criteria. The first draft found eight that did not;
  they became [#133](https://github.com/Robomous/ui-core/issues/133) to
  [#140](https://github.com/Robomous/ui-core/issues/140), each fixed and merged, listed under
  *Gaps found by this review*.

## Milestone review

A closed issue's boxes were never ticked, so each one was judged against its pull request, its
files and the code on `main`. "Met" means every criterion has evidence in the repository. The
review was read-only: no issue was reopened, commented on or edited.

| Issue | Title | Closed by | Criteria |
| --- | --- | --- | --- |
| #14 | FND-01 baseline audit | #45 | Met |
| #15 | FND-02 ADR on UI SDK adoption | #46 | Met |
| #16 | FND-03 UI SDK packages, stylesheet, bundle cost | #47 | Met |
| #17 | AGT-01 `AGENTS.md`, `CLAUDE.md` | #48, #141 | Met after #133 |
| #18 | DOC-01 extractor metadata | #49 | Met |
| #19 | DOC-02 component manifest | #50 | Met |
| #20 | DOC-03 `llms.txt` and per-component Markdown | #52 | Met |
| #21 | DOC-04 agent docs in the npm package | #53 | Met |
| #22 | AGT-02 `ui-sdk` skill | #54 | Met |
| #23 | AGT-03 `robomous-component-development` skill | #55 | Met |
| #24 | AGT-04 `robomous-component-review` skill | #56 | Met |
| #25 | QA-03 Playwright browser suite | #59, #151 | Met after #134; Firefox in #152 |
| #26 | QA-02 axe-core audits | #63, #147 | Met after #135 |
| #27 | QA-01 `checkPattern` tests | #65 | Met |
| #28 | QA-04 visual regression | #66 | Met |
| #29 | QA-05 CI and `verify:full` | #67 | Met |
| #30 | AGT-05 agent evaluation | #69 | Met |
| #31 | POC-01 SortableList behaviour | #70 | Met |
| #32 | POC-02 SortableList component | #71 | Met |
| #33 | POC-03 SortableList docs, verification, export | #72 | Met |
| #34 | POC-04 go/no-go for UI SDK | #73 | Met |
| #35 | CMP-01 CodeBlock language switcher | #83, #148 | Met after #136 |
| #36 | CMP-02 FilterParamsBar | #81, #143 | Met after #137 |
| #37 | CMP-03 SearchInput | #80 | Met |
| #38 | CMP-04 Combobox and Command | #89 | Met |
| #39 | CMP-05 component audit | #115 | Met |
| #40 | ADV-01 advanced component candidates | #118 | Met |
| #41 | REL-01 API and package compatibility | #119 | Met |
| #42 | REL-02 documentation consolidation | #120, #142 | Met after #138 |
| #43 | REL-03 this issue | | Open until the release |
| #44 | Epic | | Open until the release |
| #51 | DOC-05 when-to-use guidance | #76 | Met |
| #57 | Drawer does not take focus | #74 | Met |
| #58 | Sidebar tooltip eats the first Escape | #75 | Met |
| #60 | Muted and destructive ink under 4.5:1 | #78, #149 | Met after #139, one decision to confirm |
| #61 | ScrollArea, AttachmentGroup keyboard scrolling | #77 | Met |
| #62 | Compact controls under 24px | #82 | Met |
| #64 | Dialog without a trigger loses focus | #65, #131, #144 | Met after #140 |
| #90 | Tabs `orientation="vertical"` | #123 | Met |
| #91 | Snippet, Table scroll containers | #125 | Met |
| #92 | Toast buttons without a focus ring | #130 | Met |
| #93 | Focus indicators under 3:1, two ring recipes | #129 | Met |
| #94 | DestructiveActionModal gate, focus, role | #126 | Met |
| #95 | Snippet `onCopy`, false "Copied" | #127 | Met |
| #116 | NumberStepper | #128 | Met |
| #121 | SortableList experimental | #122 | Met |
| #133 | `AGENTS.md` back to about 150 lines | #141 | Met |
| #134 | Browser waits, typeahead, outside click, cross-browser | #151 | Met |
| #135 | axe on the open Command states | #147 | Met, one exception tied to #146 |
| #136 | CodeBlock, the four findings left from #35 | #148 | Met |
| #137 | `useFilterParams` reads `window` while rendering | #143 | Met |
| #138 | Agent evaluation scenario 1 for real; neutral product name | #142 | Met |
| #139 | Destructive hover reaches 4.5:1 | #149 | Met |
| #140 | Focus return through every close path | #144 | Met |

#64 was closed by PR #65 without a fix and reopened with a comment; #131 is the fix, merged after
the first draft of this review.

### Gaps found by this review

The first draft, on `1d0ee3a`, found eight closed issues whose criteria were only partly met. None
was a regression. Each became an issue in the milestone and was fixed before this rerun.

- **#17 → #133, PR #141.** `AGENTS.md` had grown to 206 lines against a criterion of about 150. It
  is 158 now (`wc -l AGENTS.md`): each rule is one line linking to the document that owns it.
- **#25 → #134, PR #151.** `waitForTimeout` had crept into four places; there are none now, and an
  ESLint `no-restricted-properties` rule fails a new one. Typeahead tests were added for
  DropdownMenu, ContextMenu and Select (closed and open), and outside-click tests for Popover,
  Select and HoverCard. The cross-browser decision was made: CI gains a
  `browser (webkit)` job, which also gates the release, and Firefox waits for
  [#152](https://github.com/Robomous/ui-core/issues/152) (it crashes six SortableList specs in the
  Linux image). Running WebKit surfaced two races in existing specs, fixed in the same PR, and,
  after the merge, a Chromium-only clipboard permission in a CodeBlock spec, fixed before #151
  merged.
- **#26 → #135, PR #147.** The four `command/` demos are now audited open, filtered and empty, in
  both themes. The empty state fails `aria-required-children` (an empty listbox); that is a narrow
  exception tied to [#146](https://github.com/Robomous/ui-core/issues/146), which stays open.
- **#35 → #136, PR #148.** CodeBlock announces "Copied" or "Copy failed" in a polite live region;
  the `pre` is a named region and a tab stop only while it overflows; the tab row sits inside the
  `figcaption`, which is the figure's first child; both comment syntaxes compile once.
- **#36 → #137, PR #143.** `useFilterParams` reads the address through `useSyncExternalStore`, so a
  server render and the first client render agree.
- **#42 → #138, PR #142.** AGT-05 scenario 1 was run by a fresh agent on the 0.7.0 instructions:
  acceptable, six of seven results met, the seventh a tooling gap already tracked in #111
  (`docs/agents/evaluation.md`). `docs/MIGRATION-0.3.md` and the design records (now in
  `docs/architecture/history/`) name the second internal product neutrally.
- **#60 → #139, PR #149.** Destructive hover was 4.38:1 on white in light, and under 4.5:1 in dark
  too; the dark invalid border was 2.44:1. Dark `--destructive` is red-300 and the hover alphas are
  `/15` in light and `/25` in dark: hover reads 4.85:1 in light and 6.33:1 in dark on the page, and
  the invalid border 3.26:1. `tests/theme/tokens.test.ts` holds the pairs and
  `tests/browser/destructive-hover.spec.ts` measures the real Button.
- **#64 → #140, PR #144.** Focus return is tested for the corner X, Cancel, a click outside and a
  confirm, for Dialog, Sheet and DestructiveActionModal, in jsdom and Chromium. The tests found a
  real bug: a Dialog opened from a menu item left focus on `<body>`. It now returns to the button
  that opened the menu. When a confirmed action removes the row that opened it, focus still lands
  on `<body>`; that is [#145](https://github.com/Robomous/ui-core/issues/145).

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
- **Verification.** Playwright on the Astro catalog (581 tests in Chromium, and the suite without
  the axe audit in WebKit), axe-core on every demo in both themes plus open states, `checkPattern`
  ARIA-pattern tests, 86 visual baselines in a pinned Docker image, and CI that runs every suite on
  pull requests and before a release. No browser test waits for a fixed time.
- **Architecture.** [ADR 0001](../adr/0001-ui-sdk-adoption.md): the order in which a component
  chooses its foundation, and a limited go for UI SDK from a SortableList proof of concept.
- **Components.** SortableList (experimental, on UI SDK `createReorder`); NumberStepper (on Base UI
  `NumberField`); `readFilterParams` and `writeFilterParams` for router-agnostic filter state; and
  audited CodeBlock, FilterParamsBar and SearchInput.
- **Audit.** [`component-audit-0.7.md`](component-audit-0.7.md) covers every remaining component
  and links each finding to an issue; [`advanced-components.md`](advanced-components.md) decides
  nine candidates.
- **Fixes from the audits**, each with a regression test: #57, #58, #60, #61, #62, #64, #90 to #95,
  and from this review #136, #137, #139 and #140.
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
| #145 | Focus lands on `<body>` when a confirmed action removes the row that opened the dialog | Found by #144; needs a focus target chosen by the caller, an API decision |
| #146 | `CommandEmpty` leaves an empty listbox (axe `aria-required-children`) | Found by #147; a narrow, named axe exception until fixed |
| #150 | Control borders (`--input`) far under 3:1 against the page | Found by #149; a visual change to every control, not a release blocker |
| #152 | The browser suite in Firefox | Found by #151; Firefox does not launch on macOS and crashes six SortableList specs in the Linux image |

Seven advanced candidates were rejected for lack of evidence (#40): TreeView, InlineEdit,
SelectableGrid, IconPicker, TransferList, EditableTable and VirtualizedList as a component. A
rejection reopens when two products name a screen that needs the component.

## Confirmed improvements

Each was measured or tested, not asserted.

- **Contrast.** `--muted-foreground` is neutral-600 in light: muted text on muted surfaces from
  about 4.3:1 to about 7:1. `--destructive` is red-700: ink on its own tint from 4.03:1 to
  5.33:1. Dark `--destructive` is red-300, and destructive hover reads 4.85:1 in light and 6.33:1
  in dark, from 4.38:1 and 4.37:1. `tests/theme/tokens.test.ts` holds a 4.5:1 floor over the
  pairs, hover included, and 3:1 for the dark invalid border, in both themes.
- **Two focus recipes** (the second since #156). The opaque `focus-ring`, 2px, `--ring`
  neutral-500, colour `!important`, on every part with no border to darken; the soft
  `focus-ring-soft` with a `--ring-soft` border on bordered fields, Button, Toggle and Badge.
  `tests/browser/focus-ring.spec.ts` checks the opaque parts in both themes for a 2px ring of at
  least 3:1, and the soft parts for a 3px ring at 30% of `--ring-soft` (or `--destructive` when
  invalid) with the matching border. Toast measured 4.54:1 in light and 3.52:1 in dark where
  sonner's shadow was 2.83:1 and 1.03:1.
- **Keyboard reach.** ScrollArea, AttachmentGroup, Snippet and Table scrollers are a tab stop
  while they overflow and nothing inside them is tabbable, and are named regions.
- **Target size.** Switch, Checkbox and RadioGroupItem are real 24px buttons (WCAG 2.5.8).
- **Focus.** Drawer takes focus on open; a Dialog or Sheet opened from state returns it to the
  opener on every close path, and one opened from a menu item returns it to the menu's button;
  DestructiveActionModal keeps focus while loading and moves it to the input on error.
- **Correctness.** A vertical `Tabs` announces and uses Up and Down; Snippet's `onCopy` type
  compiles, and Snippet and CodeBlock announce "Copied" only when the clipboard accepted the
  write; the first Escape on the mobile Sidebar closes the Sheet; SearchInput clears on Escape
  inside a Dialog; `useFilterParams` hydrates without a mismatch.
- **Axe.** Two exceptions were removed (#35's contrast and link size), and no `disableRules`
  remains; four per-target exceptions are documented, each tied to an issue or a reason.

## Remaining limitations

- **Experimental SortableList.** It rests on a beta; a minor release may change its parts, props
  and `data-slot`s. Real touch is untested, WebKit passed 7 of 8 demos in #33, and Firefox was not
  run.
- **Two engines.** The browser suite runs in Chromium and, without the axe audit, in WebKit; Firefox
  waits for #152. The visual suite is Chromium only, with amd64 Linux baselines. WebKit on macOS
  does not move Tab to links and buttons by default, so the WebKit run is meaningful only in the
  Linux image CI uses.
- **Known flake.** `tests/components/sortable-list.test.tsx`, "falls back to the English
  sentence…", failed once in a full parallel run and passed 5 of 5 alone. The full run for this
  report passed it (722 of 722). It was not changed here.
- **Not automated.** No screen-reader or real-device pass was made; axe and `checkPattern` do not
  replace one (DESIGN, *Accessibility*).
- **Server components.** Not supported; see #96.
- **Beta dependency.** `@ui-sdk/core` and `@ui-sdk/react` are `0.1.0-beta.24`, ESM-only, pinned
  exactly. A bump is a deliberate change made in both at once.
- **Soft focus below 3:1.** By the maintainer's decision (#155), the soft focus on fields, Button,
  Toggle and Badge does not reach WCAG 1.4.11's 3:1: in light the border is 2.52:1 and the ring
  1.28:1 against the page. DESIGN, *Surfaces, borders and focus*, records the values, and
  `tokens.test.ts` holds the border at 2.5:1 in light and 3:1 in dark so it cannot fade further.
- **Contrast edges.** Dark muted, secondary and accent surfaces measure 3.19:1 for the opaque ring.
  Control borders (`--input`) are far under 3:1 against the page (#150); the invalid border clears
  3:1 in both themes.
- **Focus edge.** A confirmed action that removes the row which opened a dialog leaves focus on
  `<body>` (#145).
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
| Soft focus for bordered parts, `--ring-soft` and `focus-ring-soft`, below 3:1 by the maintainer's decision; an invalid field is red only (#155, PR #156) | DESIGN, *Surfaces, borders and focus*; MIGRATION-0.7 |
| DestructiveActionModal is `role="alertdialog"` (#94) | PR #126 |
| SortableList is experimental (#121) | CONTRIBUTING, *Experimental components* |
| Dark `--destructive` is red-300, the step the other dark status roles use; hover `/15` light, `/25` dark (#139) | DESIGN, *Text contrast*; MIGRATION-0.7 |
| Browser tests wait for a state, never for time; WebKit gates CI and the release, Firefox later (#134, #152) | CONTRIBUTING, *Tests*; `eslint.config.js` |
| A Dialog opened from a menu item returns focus to the menu's button (#140) | `src/hooks/use-return-focus.ts` |
| No router, data-fetching or state library; routing is a consumer example | ADR 0001 section 8 |

## Test results

Rerun on `341eba4`, with this branch rebased onto it, in the worktree for this branch after
`pnpm install --frozen-lockfile`. The first draft's run on `1d0ee3a` gave 640 unit, 27 package,
529 browser and 86 visual tests, all passing.

| Command | Result | Time |
| --- | --- | --- |
| `pnpm verify` | exit 0 | |
| `pnpm format:check` | all files use Prettier style | |
| `pnpm lint` (`eslint .`, `tsc --noEmit`) | clean | |
| `pnpm test` | 42 files, 722 tests passed | 14.5 s |
| `pnpm build` | clean | |
| `pnpm docs:check` | 56 components and 266 parts extracted; manifest current; agent docs current; `astro check` 417 files, 0 errors; site built | |
| `pnpm test:package` | 1 file, 27 tests passed | 12.0 s |
| `pnpm test:browser` (Playwright, Chromium, port 4348) | 581 passed, none failed, skipped or flaky | 1.1 min |
| `pnpm test:visual --no-build` (Docker) | 86 passed, one per baseline in `tests/visual/__screenshots__/` | 37.8 s |

`pnpm verify:full` is `verify`, `test:browser` and `test:visual --no-build`; the three were run as
separate commands, in that order, with the browser suite on port 4348 so it could not meet a server
already on 4329. Docker was running.

CI on the last pull request before `341eba4` (#151, all eight gap fixes combined) passed every
job: `checks`, `package`, `visual`, four Chromium browser shards and `browser (webkit)`, 176 tests
in 4 min 7 s.

`node scripts/props-compat.ts --against v0.6.0`: breaking 0, behaviour 0, widened 1
(`Snippet.onCopy`), added 23 (CodeBlock's `copiedLabel` and `copyFailedLabel` since the first
draft).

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
| Tarball | 125,047 B | 448,299 B |
| Files | 179 | 256 |
| Unpacked | 562,913 B | 2,167,888 B (`docs/generated` 1,416,858 B, `dist` 397,356 B, `src` 331,938 B) |

Measured on `341eba4`; the first draft measured 444,065 B. The growth is the agent docs. #53
recorded 369,043 B when it merged; the docs, the NumberStepper page and the extra demos have grown
since.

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

Remeasured on `341eba4` with the same esbuild: the Button, Button and SortableList, and Button
and NumberStepper bundles are byte-identical minified; everything grows to 660,257 B (726 B more,
from CodeBlock and `useFilterParams`). The gzip column above is from the first draft's run.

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
- **Visual change.** Light-theme muted text is darker, the destructive ink is red-700 in light and
  red-300 in dark, destructive hover is lighter, bordered fields, Button, Toggle and Badge focus
  with a soft `--ring-soft` border and ring, every other part with a 2px neutral-500 band, and an
  invalid field's label is no longer red. A consumer's screenshot tests will notice.
- **A new transitive footprint.** Two beta packages become runtime dependencies of every consumer
  and the tarball is about 3.5 times larger. Neither costs a bundle that does not import
  SortableList, but a consumer's install does download them.
- **Process.** `CONTRIBUTING.md`, *Releasing*: bump `version`, run `pnpm docs:agents` (the
  generated docs record the version and ship), run `pnpm verify`, commit
  `chore(release): 0.7.0`, tag `v0.7.0` and push the tag. `release.yml` reruns the CI jobs, the
  WebKit one included, refuses a tag that differs from `package.json`, and publishes through OIDC
  with provenance. A GitHub release is created by hand from the notes draft.
- **Not done here.** No version bump, tag, push, publish or GitHub release. #43 and #44 stay open
  and close with the release.
- **Before the release.** Confirm the #60 colour decision (neutral-600 in full for light muted
  text). The gaps this review found are fixed.

## Version recommendation

**0.7.0**, a minor release of a pre-1.0 package.

The rerun on 2026-12-17 does not change it. What it adds to the case: the surface still loses
nothing (345 exports, 277 of them 0.6's), the one deprecation (`FilterParamsBar`, removed in 0.8)
has a successor and a migration entry, and the changes a consumer's screenshot or selector notices
(the field redraw, `FieldTitle`'s slot, `SelectContent`'s defaults, the Button press) are all in
`docs/MIGRATION-0.7.md`. A pre-1.0 minor may carry them. What would change the recommendation is a
0.6 export removed or a 0.6 prop that stops compiling; `props-compat` and `public-api` fail the
build on either.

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
| Gaps found by this review | #141, #142, #143, #144, #147, #148, #149, #151 |
| After the rerun | #154, #156 |
