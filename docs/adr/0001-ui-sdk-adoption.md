# ADR 0001: Adopting UI SDK, and the order in which a component chooses its foundation

- **Status:** Accepted, as a **limited go**.
  - [#16](https://github.com/Robomous/ui-core/issues/16) appended *Measurements*.
  - [#34](https://github.com/Robomous/ui-core/issues/34) appended the *Proof-of-concept
    evaluation*, which narrows section 2: UI SDK enters a component only for a behaviour that no
    Robomous component or existing primitive provides, and for testing.
- **Date:** 2026-12-05
- **Issue:** [#15](https://github.com/Robomous/ui-core/issues/15), milestone v0.7.0
  ([#44](https://github.com/Robomous/ui-core/issues/44))
- **Evaluated version:** `@ui-sdk/core` and `@ui-sdk/react` `0.1.0-beta.24`. Every API this
  record names was checked against that version's published type declarations and bundled docs.

## Context

UI Core owns 54 components whose behaviour comes from Radix UI (22 files wrap a behaviour primitive,
7 more use only `Slot`), Base UI (Combobox), cmdk (Command, FilterParamsBar), vaul (Drawer), sonner
(Toast), and native HTML or composition for the rest. The inventory is in
[`docs/architecture/baseline-0.6.md`](../architecture/baseline-0.6.md). `docs/DESIGN.md`, *Adding a
component*, rule 1 says behaviour comes from Radix or Base UI. That rule has served every overlay,
menu and form control the package ships. It has no answer for three gaps the baseline found:

- **No reorderable collection.** Nothing in the current stack reorders items by keyboard and
  pointer.
- **Hand-rolled interaction logic where a behaviour exists.** CodeBlock's language tabs
  re-implement roving focus (`src/components/code-block.tsx:186-220`) beside a `Tabs` component
  that already does it.
- **No ARIA-pattern verification.** Tests assert behaviours one by one; nothing checks a rendered
  widget against its WAI-ARIA pattern as a whole.

[UI SDK](https://github.com/vercel-labs/ui) (Vercel Labs, Apache-2.0, <https://ui-sdk.dev/docs>)
is a library of behaviours:

- `@ui-sdk/core` is framework-agnostic. It exports `definePrimitive` and composable behaviours:
  focus (`createRovingFocus`, `createGridFocus`, `createTypeahead`, `createFocusRecovery`,
  `keepFocus`, `spatialMove`), selection (`createSelection`, `createCellRange`, `createLasso`),
  drag and reorder (`bindDrag`, `createReorder`, `createTreeReorder`, `createTransfer`), collections
  (`createListbox`, `createTreeCollection`, `createVirtualizer`, `createInlineEdit`), popups
  (`createPopup`, `position`, `bindLayer`), `createResize`, `createChange` and `announce`.
- `@ui-sdk/core/testing` exports `checkPattern(root, pattern)` and `settle()`, which check a DOM
  subtree against a named ARIA pattern: listbox, menu, menubar, tabs, radio-group, toolbar, tree,
  dialog, alertdialog, disclosure, accordion, combobox, slider, switch and checkbox.
- `@ui-sdk/react` renders primitives (`createParts` from `@ui-sdk/react/primitive`) and ships ready
  components, one subpath each (`@ui-sdk/react/tabs`, `/menu`, `/listbox`, …). It has no root
  export. It peers `react >=19`, `react-dom >=19` and `@ui-sdk/core ^0.1.0-beta.24`.
- Both packages are ESM-only, declare no runtime `dependencies`, and ship version-matched docs
  (`docs/`, `llms.txt`) and an agent skill (`@ui-sdk/core/skills/ui-sdk/`).

What makes it risky for a design system:

- **It is a beta.** The repository README says it is subject to Vercel's beta terms and that the
  framework, APIs, documentation and behaviour may change before general availability. npm lists
  21 versions of `@ui-sdk/core` between 2026-11-12 and 2026-12-03, when `0.1.0-beta.24` came out.
- **It brings CSS of its own.** Components are unstyled, and `@ui-sdk/core/web.css` is an optional
  default look. Separately, behaviours need a little CSS: `@ui-sdk/core/layer.css` declares a
  cascade layer `ui-sdk` and its server-render rules, and *the rest is added to the page at
  runtime, once a component mounts* (bundled `styling-and-animation.md`, *The ui-sdk Layer*). Under
  a Content Security Policy without `'unsafe-inline'` for styles, the consuming page must supply a
  `<meta property="csp-nonce">` tag (same doc, *Content Security Policy*).
- **`layer.css` targets our parts.** It contains
  `:where([data-slot][hidden]:not([hidden="until-found"])) { display: none !important; }`. Every
  Robomous part carries `data-slot` (DESIGN.md, *Adding a component*, rule 5). An `!important`
  declaration in an earlier layer beats every later layer, so this rule would apply to all of our
  components, not only to UI SDK's.

## Decision

### 1. The order in which a component chooses its foundation

Before writing interaction code, take the first of these that meets the contract:

1. **Reuse** an existing Robomous component as it is, or add a variant or prop to it.
2. **Compose** existing Robomous components. SplitButton is Button + ButtonGroup + DropdownMenu;
   FilterParamsBar is Popover + Command + Select + HoverCard.
3. **Native HTML.** A `button`, `details`, `dialog`, `input type="number"` or `table` that already
   carries the semantics.
4. **An existing accessible primitive**: Radix UI, Base UI, cmdk, vaul. These are already
   dependencies, already wrapped, and already tested here.
5. **UI SDK behaviours**, under the rules in section 2.
6. **Custom interaction logic**, only when none of the above fits. The PR names what it does that
   1–5 cannot, links the WAI-ARIA pattern it follows, and tests every key and pointer path.

This list is the canonical one. `AGENTS.md`, the agent skills and `docs/DESIGN.md` link here rather
than repeating it.

### 2. When UI SDK is used

UI SDK enters a component only in one of these cases (narrowed by #34, see *Proof-of-concept
evaluation*):

- **No Robomous component and no primitive in step 4 provides the behaviour.** Reordering
  (`createReorder`), tree reordering and transfer between lists, grid focus and cell-range
  selection, and virtualization are the current examples.
- **Testing.** `checkPattern` and `settle` from `@ui-sdk/core/testing` may check any component,
  whatever its foundation, because they read the DOM and add nothing to the runtime.

Interaction logic we wrote by hand is replaced by the first fitting step of section 1, which for
every case found so far is a Robomous component or a primitive: CodeBlock's tablist reuses `Tabs`
or keeps its own code, and does not move to UI SDK. The proof of concept left this case with no
example where UI SDK would be the first fit.

A working component is **not migrated** to UI SDK because UI SDK is available. Migration needs the
evidence in section 6 to show a gain. "Keep the current implementation" is a valid outcome of any
evaluation.

The ready components in `@ui-sdk/react` (`/dialog`, `/menu`, `/select`, …) are not adopted as
foundations in this milestone. They overlap the Radix and Base UI components we already wrap, and
swapping one for another would change behaviour without closing a gap.

### 3. Robomous owns the public API

- Consumers import from `@robomous/ui-core` only. Nothing from UI SDK is re-exported.
- **No UI SDK type appears in an exported prop or callback type** without a separate, recorded
  decision. A behaviour's change details (`ChangeDetails`: `reason`, `source`, `cancel()`) are
  mapped to a Robomous type with only the fields a consumer needs.
- Controlled and uncontrolled state follow the conventions the package already uses (`value` /
  `defaultValue` / `onValueChange`, `open` / `defaultOpen` / `onOpenChange`). UI SDK uses the same
  pairing, which makes the mapping direct.
- Swapping a component's foundation, in either direction, must not change its exported API.

### 4. Where the code lives

Behaviour and presentation are split only when a component is complex enough to need it.
`src/behaviors/<name>.ts` appears with the first real behaviour (SortableList,
[#31](https://github.com/Robomous/ui-core/issues/31)). It holds interaction state, transitions,
keys, pointer, focus and ARIA relationships, and no classes. `src/components/<name>.tsx` holds
anatomy, props, tokens and composition. A simple component stays one file.

### 5. Styling: one theme, and the shadcn variant layer

- **`@ui-sdk/core/web.css` is never imported.** It would be a second visual theme.
  `src/theme/styles.css` remains the only visual contract.
- **`@ui-sdk/core/layer.css` is not imported**, because no adopted behaviour needs it (see
  *Measurements*). It was measured to be compatible: its global `[data-slot][hidden] … !important`
  rule changes nothing on any catalog page, and it compiles into the right place under Tailwind 4.
  It is imported once a behaviour that relies on it is adopted (a popup kept in the page while
  closed, a slider thumb, a mirrored icon). It goes on the first line of `styles.css`, above
  `@import "tailwindcss"`. Its consumer requirements (a CSP nonce for the CSS UI SDK injects,
  `style-src-attr` for server-rendered style attributes) are written into the README in the same
  change.
- **`src/theme/shadcn.css` is never edited** to fit UI SDK. State attributes UI SDK emits map onto
  the existing variant layer (DESIGN.md, *State attributes*) like this:

  | UI SDK emits | Write | Why |
  | --- | --- | --- |
  | `data-open`, `data-closed` | `data-open:`, `data-closed:` | shadcn variants; they already match the bare attribute Base UI emits |
  | `data-disabled` | `data-disabled:` | shadcn variant |
  | `data-orientation="horizontal"` / `"vertical"` | `data-horizontal:`, `data-vertical:` | shadcn variants match `[data-orientation=…]` |
  | `data-highlighted`, `data-pressed`, `data-dragging` | `data-highlighted:`, `data-pressed:`, `data-dragging:` | No shadcn variant. Tailwind's presence variant is correct while the attribute is never written as `"false"`, which a test must hold |
  | `data-side` | `data-[side=…]:` | Not a state; a bracket, as DESIGN.md already allows |
  | `data-starting-style`, `data-ending-style` | — | Animation hooks. Use them only within DESIGN.md, *Motion*: no exit animation on a surface whose trigger can be pressed again on the next frame |

  If an emitted state needs a variant the layer lacks and Tailwind's presence variant would be
  wrong, the variant is declared in `styles.css` after the shadcn import, as `cn-rtl-flip` already
  is.

### 6. How adoption is judged

Every use of UI SDK, starting with the proof of concept, reports these measurements in its PR. Each
is reproducible with a stated command.

| Measure | How |
| --- | --- |
| Consumer bundle delta | Minified and gzip size of a consumer bundle that imports only the component, against the same bundle without it. Use the esbuild command in the baseline, or the Vite harness in `tests/package/consumer.test.ts` |
| Interaction code | Lines of custom focus, key, pointer and ARIA logic removed and added |
| Accessibility | `checkPattern` result for the applicable pattern, axe result once [#26](https://github.com/Robomous/ui-core/issues/26) lands, and documented deviations from the APG |
| Testability | Which behaviours are verified in jsdom and which need the browser suite |
| API leakage | Whether any UI SDK type reaches an exported type (must be none) |
| Upgrade churn | Beta releases published during the work, and breaking changes met |

### 7. Versions

- **Exact pins** (`"0.1.0-beta.24"`, no caret) while UI SDK is pre-1.0.
- **`@ui-sdk/core` and `@ui-sdk/react` move together**, in one PR, because the adapter peers an
  exact core range. A React component needs both: `createParts`, the documented way to render a
  primitive in React, lives in `@ui-sdk/react/primitive`. Only a test-only use, such as
  `checkPattern`, gets by with `@ui-sdk/core` alone.
- **An upgrade is a change of its own.** It reads the release notes for every version in between,
  runs the full verification including `checkPattern`, and updates the version-matched agent skill
  ([#22](https://github.com/Robomous/ui-core/issues/22)) in the same PR.
- **Placement.** The package is a runtime `dependency` when a shipped component imports it. It is a
  `devDependency` while only tests and tooling use it. `@ui-sdk/core` arrived as an exact
  `devDependency` with the version-matched agent skill
  ([#22](https://github.com/Robomous/ui-core/issues/22)). The pattern tests
  ([#27](https://github.com/Robomous/ui-core/issues/27)) use it as it is. The SortableList
  behaviour ([#31](https://github.com/Robomous/ui-core/issues/31)) moved it to `dependencies`, since
  `dist/behaviors/` imports it, and added `@ui-sdk/react` as a `devDependency` for its tests. The
  SortableList component ([#32](https://github.com/Robomous/ui-core/issues/32)) moves the adapter
  to `dependencies` when a shipped file first renders through it.

### 8. Product independence

Unchanged, and restated because a new dependency is a moment to check it: runtime code depends on no
router, data-fetching or state-management library, no authentication, and no LLM provider.
Integrations such as URL state under React Router are documented consumer patterns, not
dependencies.

### 9. If the proof of concept says no

If [#34](https://github.com/Robomous/ui-core/issues/34) finds no measurable benefit, then:

- UI SDK is removed from runtime `dependencies` before the release.
- `checkPattern` may stay as a dev-only test utility if it proved useful.
- SortableList is either kept unexported or removed, as #34 decides.
- This record's status becomes *Superseded* or *Rejected*, with the reason.

## Measurements

Added by [#16](https://github.com/Robomous/ui-core/issues/16) on 2026-12-05. A throwaway branch
(never merged, then deleted) installed `@ui-sdk/core` and `@ui-sdk/react` at exactly
`0.1.0-beta.24` and built a minimal sortable list from the bundled `createReorder` recipe.
The recipe was a primitive with `createChange`, `createRovingFocus` and `createReorder`, rendered
with `createParts` as a `ul`/`li`, controlled through `value`/`onValueChange`, and exported from
`src/index.ts`.

### Compatibility

| Check | Result |
| --- | --- |
| Licence | Apache-2.0, both packages; the same as this repository |
| Runtime dependencies they bring | None |
| React | Peers `react >=19`, `react-dom >=19`; works with React 19.2.8 |
| TypeScript | Compiles under this repository's strict `tsconfig.json` (TypeScript 6.0.3, `moduleResolution: bundler`); `pnpm build` (tsc + tsc-alias) keeps the `@ui-sdk/react/primitive` subpath import in `dist/` |
| ESM | Both are ESM-only. The packed tarball, installed into a fresh consumer, imports and server-renders under Node: `pnpm test:package`, 12 of 12 passing with the spike exported |
| Tree shaking | A Button-only bundle stays 53,831 B minified with the spike exported (esbuild), and the Vite tree-shaking check in `tests/package/consumer.test.ts` still passes |
| Install footprint | Unpacked on disk: about 6.9 MB (`@ui-sdk/core`) and 3.6 MB (`@ui-sdk/react`), mostly bundled docs and type declarations. This is not bundle size |

### Consumer bundle cost

esbuild 0.28.2, `--bundle --minify --format=esm`, React external. The command is the one in
[`baseline-0.6.md`](../architecture/baseline-0.6.md), with the entry changed.

| Import | Minified | gzip -9 |
| --- | --- | --- |
| `Button` (baseline) | 53,831 B | 17,605 B |
| `SpikeSortable` | 100,288 B | 36,827 B |
| `Button` + `SpikeSortable` | 107,091 B | 39,186 B |
| **Delta of the sortable list over Button** | **+53,260 B** | **+21,581 B** |
| everything (`export *`) | 611,394 B, against 558,293 B without the spike | 190,124 B, against 168,659 B |
| `@ui-sdk/core` alone: `createReorder`, `createRovingFocus`, `createChange`, `definePrimitive` | 32,115 B | 13,268 B |
| `@ui-sdk/react/primitive` alone: `createParts` | 20,855 B | 8,567 B |
| `@ui-sdk/core/testing`: `checkPattern` (dev only, not shipped) | 35,190 B | 10,946 B |

Inside the sortable list's bundle, `@ui-sdk/core` is 40,723 B and `@ui-sdk/react` 10,664 B. The
spike's own behaviour and component together are 1,613 B.

### Stylesheet

- **Tailwind 4.** With `@import "@ui-sdk/core/layer.css";` above `@import "tailwindcss";` in
  `styles.css`, the packed consumer's real Tailwind compile succeeds. The layers come out in the
  order UI SDK asks for: `properties, ui-sdk, theme, base, components, utilities`.
- **The `[data-slot][hidden]` rule.** It was tested in Chromium (Playwright's headless shell,
  build 1255) on all 62 pages of the built catalog, with and without `layer.css`:
  - 159 Robomous elements match the selector: CollapsibleContent 131, TabsContent 17,
    AccordionContent 11.
  - None of them is visible in either build, so the rule changes nothing on first render.
  - Sampled every 25 ms through a close and an open, Radix sets `hidden` on Accordion and
    Collapsible content only after the exit animation ends, in both builds. The rule does not cut
    an animation short.
  - The remaining risk is a consumer's own markup: an element that carries `data-slot` and
    `hidden` and is shown by a class would be hidden once `layer.css` is in.
- **CSS injected at runtime.** After the sortable list mounted, the page had no adopted style sheet
  and no added `<style>`: `createReorder` injects nothing. Other behaviours may; the change that
  adopts one measures it.
- **Inline style attributes.** The documented recipe sets
  `style="touch-action:none;user-select:none"` on each item, and server rendering writes it into
  the HTML. Under a CSP that restricts `style-src-attr`, that is blocked. SortableList should
  express the same thing with Tailwind's `touch-none select-none`.

### Behaviour

- **jsdom (Vitest).**
  - Pick up with Space, move with ArrowDown, drop with Space: `onValueChange` is called once, on
    drop, with the new order, and focus stays on the moved item.
  - Escape cancels the move without calling `onValueChange`.
  - `checkPattern` runs in jsdom with no stubs for a listbox. The docs say popups may need
    `showPopover`, `hidePopover` and `getAnimations` stubs;
    [#27](https://github.com/Robomous/ui-core/issues/27) finds out.
- **`checkPattern(root, "listbox")` fails on the recipe as documented**, with one problem: typing
  a letter should move focus to the option whose name starts with it (APG listbox: type-ahead).
  SortableList must add `createTypeahead`, or record the deviation.
- **Chromium.** Keyboard reordering works, and so does a pointer drag: the dragged item carries
  `data-dragging` and is translated by `--drag-y` while it moves. The order commits on release.

### What this changes in the decision

- A React component built on UI SDK needs **both packages** at runtime (section 7).
- **`layer.css` stays out** until a behaviour needs it. It was found compatible, so adopting it
  later is a small change (section 5).
- **Cost.** Expect roughly 53 KB minified, 21.6 KB gzip, for the first UI SDK component a consumer
  imports. Most of that is shared code a second behaviour would reuse; #34 measures how much.

## Proof-of-concept evaluation

Added by [#34](https://github.com/Robomous/ui-core/issues/34) on 2026-12-05, after SortableList
shipped as the proof of concept: the behaviour
([#31](https://github.com/Robomous/ui-core/issues/31), `src/behaviors/sortable-list.ts`), the
component ([#32](https://github.com/Robomous/ui-core/issues/32),
`src/components/sortable-list.tsx`), and its page, demos, browser, axe and visual coverage and
export ([#33](https://github.com/Robomous/ui-core/issues/33)). Every number below has its command.
They were taken on `main` at `11a70eb`, on an Apple M5 Pro, with `@ui-sdk/*` at
`0.1.0-beta.24`.

### Implementation complexity

| | Lines of code (no comments, no blank lines) |
| --- | --- |
| Behaviour, `src/behaviors/sortable-list.ts` | 167 |
| Component, `src/components/sortable-list.tsx` | 197 |
| UI SDK modules it delegates to: `reorder`, `pointer`, `draft-move`, `auto-scroll`, `drag-preview`, `roving-focus`, `roving-scope`, `typeahead`, `announce`, `change` | 1,706 (built JavaScript) |

Reproduce: `grep -vE '^\s*(//|\*|/\*\*|\*/)' <file> | grep -v '^\s*$' | wc -l` for ours, and
`wc -l` over those files in `node_modules/@ui-sdk/core/dist/foundation/` for UI SDK's.

- **Written here.**
  - The ARIA of each part: the two shapes, `listbox`/`option` or `list`/`listitem` plus a handle button.
  - Composing the keys: reorder first, then roving focus, then type-ahead.
  - The Robomous API mapping: `reason`, `announce`, `roleDescription`.
  - Reconciling the order with the children.
  - The styling.
- **Delegated to UI SDK.**
  - The pointer session and its 3px threshold.
  - Hit-testing in a list or a grid.
  - The draft order and the commit on drop.
  - Escape and Tab cancel.
  - Focus kept on the moved item across re-renders.
  - The floating copy and auto-scroll.
  - Roving focus and type-ahead.
  - The live-region announcements.
- **What we had to learn that the recipe did not show.** Each was found by an independent review or
  a browser test, not by the skill:
  - **The drag mode.** Without `preview`, a dragged item is clipped by a scroller and nothing
    auto-scrolls. `preview` is documented only in the type declarations.
  - **Wrapped rows.** `orientation: "horizontal"` hit-tests on x only, so a wrapped row needs
    `"grid"`.
  - **No fallback in `message`.** It returns `string`, with no "use the default" value; the
    behaviour adds one.

### Accessibility

- **`checkPattern(root, "listbox")`** passes with one documented deviation
  (`tests/components/sortable-list-behavior.test.tsx`). Space picks the item up, so the letter
  typed next belongs to the move, not to type-ahead. Type-ahead outside a move is tested. The test
  fails if a second problem appears or if this one disappears.
- **axe** reports no violations and needs no exceptions: all 8 demos in light and dark, plus the
  picked-up state (keyboard) and the mid-drag state (pointer). Run `pnpm test:browser
  tests/browser/a11y.spec.ts -g sortable-list`.
- **Deviations from the APG listbox pattern:**
  - the type-ahead one above;
  - `aria-selected` marks the picked-up item, not a selection;
  - `aria-roledescription` names the list "sortable list" (translatable through
    `roleDescription`).
  - In `handle` mode the list is a plain `list`, and each handle is its own tab stop.
- **Not verified:** screen-reader output by ear, Firefox, and real touch devices (see *Limits*).

### Testability

| Where | What | Count |
| --- | --- | --- |
| jsdom (Vitest) | Keys, focus, announcements, controlled and uncontrolled order, refusal, disabled, type-ahead, handle mode, `checkPattern`, reconciliation of added or removed items, Fragments, the `drag` reason (with stubbed rects), names required at type level | 15 behaviour tests + 17 component tests |
| Chromium (Playwright) | Pointer drag with the floating copy, Escape during a drag, auto-scroll of a ScrollArea, wrapped horizontal drop, handle drag next to the item's own button, focus after a drop, reduced motion | 9 tests in `tests/browser/sortable-list.spec.ts` |
| axe, visual | 8 demos and 2 moving states; 12 screenshots, light and dark | `a11y.spec.ts`, `components.spec.ts` |

Everything about keys, focus and ARIA could be tested in jsdom, which is where most of the contract
lives. Layout-dependent behaviour (hit-testing, auto-scroll, the copy) needs the browser.

### API quality

- **No UI SDK type reaches a public type.** `dist/components/sortable-list.d.ts` mentions
  `ui-sdk` 0 times: `grep -c ui-sdk dist/components/sortable-list.d.ts` after `pnpm build`.
  `ChangeDetails` became `SortableListChangeDetails` (`reason: "drag" | "keyboard"`), and
  `ReorderMessage` became `SortableListAnnouncement`.
- **The controlled model fit directly:** `value` / `defaultValue` / `onValueChange`, as in
  `ToggleGroup` and `Tabs`.
- **One place where UI SDK's model did not match ours.** The behaviour seeds an uncontrolled order
  once, and ignores items added later. The component always passes it a controlled order,
  reconciled with its children.

### Maintainability

- **Releases.** `npm view @ui-sdk/core time --json` lists 21 versions between 2026-11-12 and
  2026-12-03 (`0.1.0-beta.24`, still `latest`), and none while #31–#33 were built
  (2026-12-04 to 2026-12-05).
- **Breaking changes met:** none. We stayed on the exact pin, so the churn before the PoC is the
  risk, not something we paid.
- **Exit cost if UI SDK has to go.** The behaviour is one file that no public type depends on.
  Replacing it keeps the component's API, as section 3 requires. The tests stay as they are,
  because they query roles and names.

### Agent implementation quality

- **Agent scenarios ([#30](https://github.com/Robomous/ui-core/issues/30),
  [`docs/agents/evaluation.md`](../agents/evaluation.md)).** Both agents produced acceptable
  results in all 5 scenarios, and both reviews found 5 of 5 seeded defects. None of those
  scenarios touched UI SDK.
- **The PoC itself.** An agent (Claude Code) built it with the `ui-sdk` and Robomous skills. The
  skill led straight to the `createReorder` recipe, and the first build passed its jsdom tests.
- **Independent reviews before merge.** These were `robomous-component-review` passes by a
  separate agent:
  - [#32](https://github.com/Robomous/ui-core/issues/32): 1 medium and 4 low findings;
  - [#33](https://github.com/Robomous/ui-core/issues/33): 2 medium and 6 low findings.
  - All were fixed before merge.
  - Two of the mediums were about using UI SDK well: wrapped-row hit-testing, and touch scrolling
    over items that take the drag. They were not bugs in UI SDK.
- **Conclusion.** The skills make the first version fast. The review pass and the browser suite
  are what make it right. That is the same conclusion #30 reached without UI SDK.

### Bundle impact

esbuild 0.28.2, the command in [`baseline-0.6.md`](../architecture/baseline-0.6.md), on `dist/`
after `pnpm build`:

| Import | Minified | gzip -9 |
| --- | --- | --- |
| `Button` | 53,831 B | 17,607 B |
| `SortableList` + parts | 112,263 B | 40,968 B |
| `Button` + `SortableList` | 115,695 B | 42,160 B |
| **SortableList over Button** | **+61,864 B** | **+24,553 B** |
| everything (`export *`) | 617,973 B, against 558,293 B in 0.6 | 192,707 B, against 168,659 B |

- Inside the SortableList bundle (esbuild metafile), `@ui-sdk/core` is 42,654 B and
  `@ui-sdk/react` is 10,664 B. Our behaviour and component are 5,717 B.
- A consumer who doesn't import SortableList pays nothing. `tests/package/consumer.test.ts` asserts
  that a Button-only bundle carries no `@ui-sdk` module.
- The 53 KB of UI SDK is mostly shared foundation, which a second behaviour would reuse. How much
  it reuses is measured when one exists, under section 6.

### Runtime performance

`pnpm build && node scripts/bench-sortable-list.ts [items]` bundles a production page from `dist/`
and opens it in Playwright's Chromium (159). It then measures:
- mount time;
- frames over 50 ms (long animation frames);
- the time from a key press to the next frame, while the first item travels the whole list, by
  pointer and by keyboard.

| Items | Mount | Frames over 50 ms (mount / drag / keyboard) | Key press to next frame, p50 / p95 / max |
| --- | --- | --- | --- |
| 200 (3 runs) | 14.6–17.6 ms | 0 / 0 / 0 | 8.0 / 16.0 / 19.2 ms |
| 2,000 (1 run) | 48.2 ms | 0 / 2 (max 73.6 ms) / 0 | 9.4 / 18.6 / 26.4 ms |

At 200 items every interaction lands in the next frame. At 2,000, a drag shows its first slow
frames: each move re-renders the list and measures every item. That is the size where
virtualization (UI SDK's `createVirtualizer`) would become the question. No current use needs
it.

### Limits

- **Firefox: not verified.** Playwright's Firefox does not launch on the machine used. Under amd64
  emulation in the Docker image, its page crashed in 5 of 8 tests. Native amd64 CI or a manual
  check is still owed.
- **WebKit** passes the drag, keyboard and auto-scroll tests. Safari does not focus a `<button>`
  on click, so a handle is not focused after a pointer drop.
- **Not tested:** real touch devices and a screen reader by ear.

### Decision: limited go

UI SDK stays as a runtime dependency, **only for behaviours that no Robomous component and no
primitive in section 1, step 4, provides**, and as a dev-only testing tool (`checkPattern`). The
reasons:

- **Benefit, measured.** About 1,700 lines of interaction code we did not write or have to
  maintain. A component that passes axe and the listbox pattern check with one inherent deviation.
  Responsive at 200 items. A public API with no UI SDK type in it.
- **Cost, bounded.** About 53 KB minified (21 KB gzip) of shared foundation, paid only by
  consumers who import SortableList. A beta dependency behind exact pins, with a one-file exit.
- **Not a reason to migrate.** Nothing in the PoC shows a gain from moving a working Radix, Base
  UI, cmdk or vaul component onto UI SDK. Section 2 therefore drops "replaces interaction logic we
  wrote by hand" as a case of its own: that logic goes to the first fitting step of section 1.
  The ready components in `@ui-sdk/react` stay unadopted.

What this means for the issues it blocked:

| Issue | Effect |
| --- | --- |
| [#35](https://github.com/Robomous/ui-core/issues/35) CodeBlock | The language switcher's foundation is `Tabs` (step 1) or its own code. UI SDK is not an option for it, because Radix Tabs provides the behaviour. `checkPattern(root, "tabs")` still applies |
| [#36](https://github.com/Robomous/ui-core/issues/36) FilterParamsBar | No effect. Its work adds no UI SDK |
| [#37](https://github.com/Robomous/ui-core/issues/37) SearchInput | No effect. Its work adds no UI SDK |
| [#38](https://github.com/Robomous/ui-core/issues/38) Combobox, Command | Evaluate them as they are. UI SDK may be proposed only for a gap no primitive closes, such as virtualizing a very large collection, with the section 6 measurements; not to replace Base UI or cmdk |
| [#40](https://github.com/Robomous/ui-core/issues/40) advanced components | A candidate may use UI SDK when no Robomous component or primitive provides its behaviour (a tree, a transfer list, a data grid's cell focus), with the section 6 measurements in its own PR |

## Alternatives considered

- **Migrate the components to UI SDK.** Rejected. It would change working, tested behaviour, add a
  beta dependency under every component, and close none of the gaps that matter.
- **Ignore UI SDK.** Rejected for now. Two of the three gaps above (reordering and pattern testing)
  have no equivalent in the current stack, and the proof of concept is the cheapest way to find out.
- **Wrap `@ui-sdk/react`'s ready components instead of Radix or Base UI.** Rejected for this
  milestone. They overlap what we already wrap; revisit only with evidence from #34 and
  [#38](https://github.com/Robomous/ui-core/issues/38).
- **Agent Bridge** (`@ui-sdk/react/agent`, `createAgent`), which lets an agent read and drive
  component state at runtime. Out of scope for this milestone. It would need a separate,
  approved requirement.
- **Import `web.css` as a starting look.** Rejected: a second theme.

## Consequences

- `docs/DESIGN.md` rule 1 now points here. Section 1 is the canonical order; `AGENTS.md`
  ([#17](https://github.com/Robomous/ui-core/issues/17)) and the skills link to it.
- The first UI SDK code is a dev-only test utility
  ([#27](https://github.com/Robomous/ui-core/issues/27)) or one new behaviour
  ([#31](https://github.com/Robomous/ui-core/issues/31)). No existing component's runtime changes
  because of this record.
- Consumers see no change until a shipped component imports UI SDK. When one does, the README
  states any requirement it brings (CSP nonce, a stylesheet import).
- This record was amended twice: by #16 (measurements) and by #34 (limited go). A later change to
  section 2 needs a new record or a recorded amendment with the same kind of evidence.
