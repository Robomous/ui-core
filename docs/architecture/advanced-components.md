# Advanced component candidates for 0.7

This is [#40](https://github.com/Robomous/ui-core/issues/40) (ADV-01). It decides which of nine
advanced components, if any, this package should build, and records the evidence for each decision.
Nothing is implemented under it. The output is this roadmap, two specification issues, and a list
of what is deferred, so that the 0.7.0 milestone
([#44](https://github.com/Robomous/ui-core/issues/44)) can close without growing into a catalog.

Written on `main` at `24cc46c`, 2026-12-06. The consumer repositories were read in the state they
were found, and were not modified, built or run.

## The rule applied

[DESIGN, *Purpose and ownership*](../DESIGN.md#purpose-and-ownership) says the package is
product-agnostic and that a pattern is promoted here only when the same composition is shared by at
least two products. [*Per-consumer extensions*](../DESIGN.md#per-consumer-extensions) says the same
for a role. The issue turns that into the default: **a candidate without two named consumers is not
approved.**

Three outcomes are used, and each has a fixed meaning:

| Decision | Meaning |
| --- | --- |
| Approved for 0.7.0 | Two named consumers, small, and justified on its own. A spec issue in the milestone |
| Approved for later | Two named consumers, but not small or not ready. A spec issue with no milestone |
| Rejected | The bar is not met. No spec issue. It reopens when a request names two screens in two products, and the reopening cites them |

Rejection is a statement about evidence, not about merit. It is reversible by evidence and by
nothing else.

## Method

- **Consumers.** The two products that depend on `@robomous/ui-core` (both at `^0.6.0`), read from
  their local checkouts:
  - VisionSet: `frontend/app`, and `frontend/ui-core` (see the next section);
  - a second, internal Robomous product that is not published. It is called *product B* here, and
    its evidence is described without names or paths.
- **Search.** For each candidate, both products were searched for an existing local implementation,
  a hand-rolled equivalent, a third-party library, and a screen that needs it. The terms were the
  candidate's roles and handlers (`role="tree"`, `role="separator"`, `setPointerCapture`,
  `type="number"`, `useVirtualizer`, `IntersectionObserver`, `shiftKey`), its library names
  (`react-resizable-panels`, `@tanstack/react-virtual`, `react-window`, `react-arborist`,
  `@dnd-kit`, `@tanstack/react-table`) and its plain words (rename, transfer, picker, stepper,
  tree, nested). Dependencies were read from every `package.json` of both repositories.
  `node_modules`, `dist` and generated API files were excluded.
- **Citations.** For VisionSet, which is public, a path is relative to its repository, and only
  file names, line numbers and a one-line description are quoted; no business content is. Product B
  is cited by what its code does and how often, never by path or screen name.
- **Foundation.** Each candidate was taken through
  [ADR 0001, section 1](../adr/0001-ui-sdk-adoption.md#1-the-order-in-which-a-component-chooses-its-foundation),
  and against the limited go in the ADR's *Proof-of-concept evaluation*: UI SDK only where no
  Robomous component and no primitive (Radix, Base UI, cmdk, vaul, native HTML) provides the
  behaviour. The `@ui-sdk/react` ready components stay unadopted. UI SDK's documented behaviours
  were read in the installed `@ui-sdk/core` `0.1.0-beta.24` (`docs/core.md`) and its ready
  components' pages in `@ui-sdk/react`, and the installed `@base-ui/react` `1.7.0` source and docs.
- **Measurements.** None were taken here. Where a number is used it comes from the ADR's
  *Combobox and Command evaluation* (the `createVirtualizer` cost) or from counting lines in a
  consumer file.

## The consumers

**`VisionSet/frontend/ui-core` is neither a vendored copy nor a fork of this package.** It is
`@visionset/ui-core`, a workspace package of VisionSet (`frontend/ui-core/package.json`) holding
VisionSet's own screens, patterns, annotator panels, data port and generated API client. It depends
on `@robomous/ui-core` `^0.6.0`, re-exports it whole (`src/index.ts:42`, `export * from
"@robomous/ui-core"`), imports it in 194 statements, and imports its stylesheet first
(`src/styles.css:19`). It contains no copy of a Robomous component: there is no `src/components/`.
The only overlap is the name, and a stale line in its `package.json` description ("Radix behaviour
under shadcn Nova styling"). VisionSet's `DESIGN.md` states the relationship: an extension that
turns out to be universal "is a candidate to move into the package", and a pattern lives in
`frontend/ui-core/src/patterns/` once several screens use it.

Product B consumes the package as delivered: its web app and its own UI package import it, and the
app keeps its table kit, panels and hotkeys in a folder of its own.

Neither product imports `react-resizable-panels`, `react-window`, `react-arborist`, `@dnd-kit`,
`react-virtuoso` or a data-grid library. The one candidate library that appears at all is
`@tanstack/react-virtual`, declared by `@visionset/ui-core` and imported by no source file.

## Evidence

"Hand-rolled" means the product wrote the behaviour itself. "None" means the searches above found
nothing in that product. VisionSet paths are under `VisionSet/frontend/ui-core/src/` unless a
repository is named.

| Candidate | VisionSet | Product B |
| --- | --- | --- |
| TreeView | None. Only flat disclosures (`screens/dataset/Fold.tsx:96`, `annotator/FrameInfo.tsx:185`). No `role="tree"`, no hierarchical data | None. No `role="tree"`, no nested data |
| InlineEdit | One partial: `annotator/FrameDock.tsx:368-465`. The frame position swaps for a numeric field, Enter goes, Escape and blur cancel. Rename is a dialog (`screens/ProjectsScreen.tsx:296,317`, `ProjectDetailsDialog`) | None. One inspector field keeps a draft inside the field, which is not a display-to-edit swap |
| SelectableGrid | One partial, hand-rolled: `annotator/FrameDock.tsx:528-546`, arrows, Home and End over thumbnail tiles, single pick. Tables are native with row walking (`patterns/rowDelegation.ts`, `walkRowButtons`). No `role="grid"`, no range or lasso selection | None. Tables use a checkbox per row |
| ResizablePanels | Hand-rolled, three places: `patterns/DetailPane.tsx:129-215` (`ResizeHandle`, `role="separator"`), `patterns/SideSheet.tsx:45,132`, `screens/OverviewPanel.tsx:84,782`. Reached by `screens/ImagesScreen.tsx:437`, `screens/SchemaEditor.tsx:1344`, `screens/dataset/VersionView.tsx:163`, `screens/ModelSheet.tsx:119` | Hand-rolled: one 178-line module (a width hook and a `role="separator"` handle), used by three screens, one of them with two handles |
| IconPicker | None. `patterns/ColourPicker.tsx` picks a class colour; icons are fixed imports | None. Its glyphs are a fixed set of eight progress marks |
| TransferList | None | None |
| NumberStepper | Hand-rolled: `screens/BatchLifecycle.tsx:205-228` (a minus button, `<input type="number">`, a plus button; the step is `stepFor` in `screens/approveForm.ts:40`). Five more native number inputs: `screens/dataset/dialogs.tsx:130,146`, `screens/addImages/clipImport.tsx:106`, `screens/PreLabelDialog.tsx:533`, `annotator/MaskOptions.tsx:132` | Hand-rolled: a `Stepper` (a number with minus and plus buttons) used at ten call sites in one inspector, and a second numeric field that repeats its arrow and Shift keys. Elsewhere, a numeric text field |
| EditableTable | None. `screens/SchemaTable.tsx` is read-only ("no edit affordance at all"). `screens/newProject/ClassRows.tsx` is a domain form laid out as rows | None. Its tables are read-only, and its notebook cells are code editors |
| VirtualizedList | `@tanstack/react-virtual` `^3.14.28` is declared (`frontend/ui-core/package.json:58`) and imported nowhere. A test comment (`annotator/jobQueries.test.ts:604`) mentions "the gallery's virtualizer", yet the gallery renders every tile (`annotator/FrameDock.tsx:589-600`). Images load by page behind an `IntersectionObserver` (`screens/images/ImageSheet.tsx:262-285`, `screens/queries.ts:1262`) | None. It pages on the server, 50 or 100 rows at a time |

What the table says:

- **Two candidates have two consumers**: ResizablePanels and NumberStepper. Each product wrote its
  own version, with no knowledge of the other's, and the two converge.
- **One candidate has a partial instance in a single product** (InlineEdit, SelectableGrid). A
  single-product need stays in the product, as DESIGN says.
- **Five have no evidence in either product**: TreeView, IconPicker, TransferList, EditableTable
  and VirtualizedList. For VirtualizedList the evidence points the other way: both products page
  their large lists on the server.

## Evaluation

### TreeView

- **Evidence.** None in either product (above). No screen needs a hierarchy.
- **Alternatives.** There is no tree in Radix, Base UI, cmdk or vaul, and none in the package.
  `Accordion` and `Collapsible` give disclosure, not tree navigation.
- **UI SDK.** Available, and the first fit under ADR 0001 section 2: `createTreeCollection`,
  `visibleTreeRows`, `treeFromPaths`, `treeCheckedStates` and `createTreeReorder` in
  `@ui-sdk/core`. `@ui-sdk/react/tree` is the ready component, which stays unadopted.
- **APG.** [Tree View](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/). `checkPattern` has a
  `tree` pattern, so the pattern test would be automatic.
- **Complexity and performance.** High. Expand and collapse keys, type-ahead, single and multiple
  selection, `aria-level`/`aria-setsize`/`aria-posinset`, lazy children, and usually virtualization
  for a large tree.
- **Maintenance and composability.** A permanent surface that two products do not use. Selection
  and drag would pull in `SortableList`-like decisions about reordering.
- **API sketch if reopened.**

  ```tsx
  <TreeView value={selected} onValueChange={setSelected} aria-label="Files">
    <TreeViewItem value="src" label="src">
      <TreeViewItem value="src/index.ts" label="index.ts" />
    </TreeViewItem>
  </TreeView>
  ```

- **Decision: rejected.** No consumer. Reopens when two products name a screen with a hierarchy.

### InlineEdit

- **Evidence.** One partial instance in VisionSet, and its shape is narrow: a label that becomes a
  numeric field to jump to a frame. VisionSet renames a project through a dialog, not in place.
  Product B has none.
- **Alternatives.** Native HTML covers it (ADR step 3): a button that swaps for an `input`, with
  Enter to commit and Escape to cancel. `FrameDock.tsx`'s `GoTo` is about fifty lines, including
  focus return and select-on-focus.
- **UI SDK.** `createInlineEdit` exists (commit, cancel, edit state). Native HTML comes first in
  the order, and it fits, so UI SDK would not be the first fit.
- **APG.** None. There is no inline-edit pattern; the semantics are those of the input and the
  button.
- **Complexity and performance.** Low, and trivial in cost. The care is in focus: where it goes on
  commit, on cancel, and on blur.
- **Maintenance and composability.** A component this small is better as guidance in the docs, on
  `Input` and `Button`, than as a part with a stable API.
- **Decision: rejected.** One product, one instance. If a second product needs in-place rename, the
  right first step is a documented recipe, and a component only if a third and fourth use differ
  from it by props.

### SelectableGrid

- **Evidence.** One partial instance in VisionSet, a thumbnail picker that moves focus by arrow
  across tiles and picks one. Product B selects rows with checkboxes. Neither has cell
  focus, a range, a lasso, or `role="grid"`.
- **Alternatives.** `Table` (native) with a `Checkbox` per row covers both products' real
  selection. `ToggleGroup` and `RadioGroup` cover small pick-one sets. `SortableList` already
  handles a grid's keyboard reordering.
- **UI SDK.** Available and the first fit if it were built: `createGridFocus`, `createSelection`,
  `createCellRange`, `createLasso`. Nothing in Radix or Base UI provides a grid.
- **APG.** [Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) and
  [Data Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/data-grids/). `checkPattern`
  has no grid pattern, so the checks would be written by hand.
- **Complexity and performance.** High. Two-dimensional focus including cells that are not
  rendered, ranges, copy and paste, and it is the point where virtualization stops being optional.
- **Maintenance and composability.** The largest surface of the nine, with `EditableTable` waiting
  behind it.
- **Decision: rejected.** One partial instance, in one product. The thumbnail picker is a roving
  tab stop over tiles, which is a smaller thing than a grid.

### ResizablePanels

- **Evidence.** Strong, and independent. Both products hand-rolled the same thing: a side panel
  whose left edge is a focusable separator, with pointer capture, a minimum, a ceiling that keeps
  the neighbour readable, and a remembered width.
  - VisionSet: `patterns/DetailPane.tsx` (`ResizeHandle`, about 85 lines), reused by `SideSheet`
    and the Overview's batch panel; five screens reach it.
  - Product B: one module of 178 lines, reached by three screens, one of which has two handles.
  - The keyboard contract is the same in both: ArrowLeft and ArrowRight in steps of 16 px, Shift
    for 64, Home and End to the bounds, Enter and double click to reset. Both write
    `role="separator"`, `aria-orientation`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and
    `aria-valuetext`.
  - They differ in what stays the product's: where the width is stored (VisionSet's preference
    store, product B's `localStorage`), how the ceiling is computed (a share of the row, a
    reserve for the neighbour), and the open and close animation of the panel.
  - **What both need is one separator on one panel's edge. Neither has a group of panels, nested
    groups, percentage sizes or collapsing.** The candidate is therefore scoped down to a
    `ResizeHandle` part. A panel group is not approved.
- **Alternatives.** None in Radix, Base UI, cmdk, vaul or native HTML (`resize: horizontal` is a
  textarea affordance, not a layout splitter). shadcn's `resizable` item wraps
  `react-resizable-panels`, a new runtime dependency that models percentage groups, which is the
  part neither product uses. `AGENTS.md` asks a new runtime dependency to carry its reason.
- **UI SDK.** Does not fit by the rules. `createResize` resizes free-standing boxes by their edges
  and corners (`x`, `y`, `width`, `height`); it is not a splitter and has no `separator`
  semantics. UI SDK's splitter exists only inside the ready `@ui-sdk/react/resizable` component,
  which the ADR leaves unadopted. The foundation is therefore ADR step 6, custom, naming the APG
  pattern. The spec records the alternatives, and the PR confirms the choice.
- **APG.**
  [Window Splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/). `checkPattern` has
  no splitter pattern. Both products deviate in the same two ways, which the spec keeps as
  decisions: Enter resets to a default instead of collapsing the pane, and `aria-valuenow` is in
  pixels with an `aria-valuetext`, not a percentage.
- **Complexity and performance.** Medium. Pointer capture and cancellation, touch, right to left,
  a ceiling that depends on the window, and a drag that must not re-render a heavy panel on every
  move. Both products already write the width once per animation frame.
- **Maintenance and composability.** One part with no children and no state of its own beyond the
  drag. It composes with any panel: the caller owns the element, its width style, its storage and
  its animation. It does not touch the existing Sidebar, which has its own rail.
- **API sketch.** In the spec below.
- **Decision: approved for later**, as a `ResizeHandle`. Two named consumers, but it is not small
  (a new interaction with a browser suite and a recorded foundation choice), both products' copies
  work today, and no defect forces the date. It stays out of 0.7.0.

### IconPicker

- **Evidence.** None. VisionSet picks a class colour, never an icon. Product B's glyphs are fixed.
- **Alternatives.** `Combobox` or `Command` inside a `Popover` composes it (ADR step 2).
- **UI SDK.** Not needed.
- **APG.** [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with a grid popup, or a
  Radio Group of swatches.
- **Complexity and performance.** Medium to high, and the cost is the data: lucide-react `1.37.0`
  ships about 2,000 icon modules (`ls dist/esm/icons | grep -c .mjs` is 2048, aliases included).
  Showing them means virtualization and either importing all of them or a dynamic import map, and
  names need translating for search.
- **Maintenance and composability.** Every icon the package exposes becomes a contract. A product's
  icon set is a product decision.
- **Decision: rejected.** No consumer.

### TransferList

- **Evidence.** None in either product.
- **Alternatives.** `Combobox` with chips for multi-choice, two `Checkbox` lists, or a `Table`.
  No product asked for two lists with move buttons.
- **UI SDK.** `createTransfer` provides it (the first fit if built; nothing in Radix or Base UI
  moves items between lists).
- **APG.** No dedicated pattern: two multi-select
  [Listboxes](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) and buttons.
- **Complexity and performance.** Medium to high: two listboxes, selection, move buttons, and
  drag between them.
- **Maintenance and composability.** Speculative, and it duplicates `SortableList`'s drag work for
  a second shape.
- **Decision: rejected.** No consumer.

### NumberStepper

- **Evidence.** Two products, each with a hand-rolled stepper, and one of them ten times.
  - Product B: a `Stepper` of about 75 lines, with ten call sites in one inspector. It is a
    number with minus and plus buttons, ArrowUp and ArrowDown, a step that snaps and clamps, a
    draft that commits on Enter or blur and reverts on Escape, an empty value that clears, a
    decimal comma accepted by hand, and a factor to show a fraction as a percentage. A second
    numeric field repeats its keys.
  - VisionSet: `BatchLifecycle.tsx:205-228` wraps `<input type="number">` in two buttons with
    `aria-label`s and hides the native spinner. Five other number inputs are plain native.
  - Both products turned the native spinner off or avoided it, and wrote the buttons, the step and
    the clamp themselves.
- **Alternatives, in ADR order.**
  1. Reuse and compose: `Input` and `InputGroup` already carry the look; neither holds a number.
  2. Native HTML: `<input type="number">` is what the products started from and left. Its spinner
     is not stylable, its keys and wheel vary by browser, typed values are not snapped to the step,
     and its decimal handling depends on the locale of the page.
  3. **An existing primitive: Base UI's `NumberField`, which is already a dependency** and ships in
     the installed `@base-ui/react` `1.7.0` (`number-field`: `Root`, `Group`, `Input`, `Increment`,
     `Decrement`, `ScrubArea`). It has `min`, `max`, `step`, `smallStep`, `largeStep`,
     `snapOnStep`, `format` (`Intl.NumberFormatOptions`, which covers a percentage), `locale`,
     `onValueChange`, `onValueCommitted`, press-and-hold repeat and a `name` for forms. This is the
     fourth step of the order and it fits, so UI SDK does not apply.
- **UI SDK.** Not applicable. UI SDK has `number-input`; the primitive that comes first is already
  installed.
- **APG.** [Spin Button](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/). Base UI renders a
  `type="text"` field with `inputmode` and `aria-roledescription="Number field"`, and the
  Increment and Decrement buttons are `tabIndex={-1}` with the fixed names "Increase" and
  "Decrease" (`useNumberFieldStepperButton`). In the installed source the input carries no
  `role="spinbutton"` and no `aria-valuenow`. Whether that is acceptable, and what the
  buttons' names should be in another language, are decisions for the PR, recorded as deviations.
  `checkPattern` has no spin button pattern, so the keys are asserted in the test directly.
- **Complexity and performance.** Low. A wrapper of about one file over a primitive that already
  does the interaction. No layout cost; the press-and-hold repeat is a timer.
- **Maintenance and composability.** Small and additive. It composes `InputGroup`,
  `InputGroupButton` and `InputGroupText`, exactly as `Combobox` composes `InputGroup`. What
  stays in the products is the "inherited value, shown muted" behaviour of product B's `Stepper`,
  which is a product rule.
- **API sketch.** In the spec below.
- **Decision: approved for 0.7.0.** Two named consumers, one primitive already installed, no new
  dependency, no UI SDK, an additive API. It is small enough that it can slip to the next
  release without touching the milestone's other work.

### EditableTable

- **Evidence.** None. Both products' tables are read-only, and VisionSet's schema table says so
  in its own header. The nearest thing, VisionSet's class rows, is a domain form.
- **Alternatives.** `Table` plus `Input`, `Select` and `Checkbox` in the cells, which is what a
  product with an editable list can write today (ADR step 2).
- **UI SDK.** Would be built on the grid behaviours of `SelectableGrid`; nothing in the primitives
  does cell editing.
- **APG.** [Data Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/data-grids/),
  with cell edit mode.
- **Complexity and performance.** Highest of the nine: everything in `SelectableGrid` plus edit
  state, validation, commit and cancel per cell, and paste.
- **Maintenance and composability.** It cannot exist without `SelectableGrid`, which is rejected.
- **Decision: rejected.** No consumer, and a dependency on a rejected candidate.

### VirtualizedList

- **Evidence.** None, and counter-evidence. Product B pages on the server (50 or 100 rows at a
  time). VisionSet pages images behind a sentinel. It declares
  `@tanstack/react-virtual` and imports it nowhere; a comment refers to a gallery virtualizer that
  no source file contains. Whether it was removed or never landed is not determinable from the
  checkout.
- **Alternatives.** Paging and `limit`, which the ADR measured: a Combobox capped at 100 rows
  stays under 36 ms a step at 10,000 items. `ScrollArea` for ordinary overflow.
- **UI SDK.** `createVirtualizer` is the first fit for the one case the ADR found, a Combobox that
  must scroll its whole collection. It was measured there at +8,840 B minified and +3,827 B gzip,
  and is held as [#88](https://github.com/Robomous/ui-core/issues/88) until a product needs it.
- **APG.** A virtualized list needs `aria-setsize` and `aria-posinset` on each row;
  [Feed](https://www.w3.org/WAI/ARIA/apg/patterns/feed/) for an infinite one.
- **Complexity and performance.** Medium for the maths, high for the contract: row heights,
  scroll anchoring, find-in-page, and keyboard reach into rows that are not mounted. Its cost is
  layout, so it is browser-only to test.
- **Maintenance and composability.** A generic `VirtualizedList` would own row markup that every
  caller wants to differ, so it composes poorly. The reusable part is a hook, not a component,
  and `@tanstack/react-virtual` and `createVirtualizer` already are one.
- **Decision: rejected** as a component. The Combobox case stays held under #88.

## Summary

| Candidate | Decision | Consumers | Foundation if built | Spec issue |
| --- | --- | --- | --- | --- |
| NumberStepper | **Approved for 0.7.0** | VisionSet, product B | Base UI `NumberField` (ADR step 4) | [#116](https://github.com/Robomous/ui-core/issues/116), milestone 0.7.0 |
| ResizablePanels, scoped to a `ResizeHandle` | **Approved for later** | VisionSet, product B | Custom, Window Splitter (ADR step 6) | [#117](https://github.com/Robomous/ui-core/issues/117), no milestone |
| TreeView | Rejected | None | UI SDK (tree behaviours) | No |
| InlineEdit | Rejected | One, partial | Native HTML | No |
| SelectableGrid | Rejected | One, partial | UI SDK (grid behaviours) | No |
| IconPicker | Rejected | None | Compose Combobox and Popover | No |
| TransferList | Rejected | None | UI SDK (`createTransfer`) | No |
| EditableTable | Rejected | None | Needs SelectableGrid | No |
| VirtualizedList | Rejected as a component | None | `createVirtualizer`, held as #88 | No |

Two of nine are approved, one for the milestone. That is the evidence, not a quota: the milestone
adds one small component and one backlog item.

No approved candidate uses UI SDK, so the section 6 measurements of the ADR are not required of
either. If a rejected candidate reopens on UI SDK (TreeView, SelectableGrid, TransferList), its PR
reports them, as the ADR asks.

## Specification issues

Each approved candidate has a specification issue written from the component specification
template. The bodies are kept in the issues, not here, so there is one place to edit them:

- **NumberStepper**, milestone 0.7.0: [#116](https://github.com/Robomous/ui-core/issues/116).
- **ResizeHandle**, no milestone: [#117](https://github.com/Robomous/ui-core/issues/117).

The same applies to the epic: its *Explicitly deferred / out of scope* section carries the list
below.

## Deferred and rejected

- **TreeView**: rejected, no consumer in VisionSet or product B; reopens on two named
  hierarchical screens, built on UI SDK's tree behaviours.
- **InlineEdit**: rejected, one partial instance (VisionSet's frame position field); a recipe on
  `Input` and `Button` first.
- **SelectableGrid**: rejected, one partial instance (VisionSet's thumbnail picker); neither
  product has cell focus or ranges.
- **IconPicker**: rejected, no consumer; composes from Combobox and Popover when one appears.
- **TransferList**: rejected, no consumer; UI SDK's `createTransfer` is the foundation if one
  appears.
- **EditableTable**: rejected, no consumer, and it depends on SelectableGrid.
- **VirtualizedList**: rejected as a component, no consumer and both products page on the server;
  the Combobox case stays held as [#88](https://github.com/Robomous/ui-core/issues/88).
- **ResizablePanels as a panel group** (percentage sizes, nesting, collapsing): not approved, no
  consumer uses it; only the single-edge `ResizeHandle` is, for later.

## Limits

- **The consumers are local checkouts.** Neither was built or run, and neither was the revision
  at which a release shipped; "none" means the searches found nothing, which is not proof there
  is no such screen. A product that has one under a name the searches did not cover can reopen the
  decision with a path.
- **Hierarchy and editing could hide behind generated data.** Generated API files were excluded
  from the searches, so a hierarchy that exists only in a schema, with no screen drawing it, is
  not counted.
- **The VisionSet virtualizer question is open.** A comment mentions a virtualizer and a
  dependency is declared, but no source imports it. This record does not depend on which is true.
- **Base UI's number field was read, not run.** Its roles, names and keys were taken from the
  installed `1.7.0` source and docs. The spec's PR tests them in jsdom and a browser.
- **`^0.6.0` does not reach 0.7.0.** Caret ranges on a `0.x` version stop at the next minor, so
  both products need an explicit bump before they can adopt either component.
