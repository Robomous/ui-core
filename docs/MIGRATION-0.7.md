# Migrating to @robomous/ui-core 0.7

One component was removed: `Table` and its eleven sibling parts, which `DataTable` replaces
(section 1, *Table is removed*). Apart from those twelve exports, no export was removed or renamed,
no prop type was narrowed, no prop became required and no default variant changed: 0.6 code that
does not import a `Table` part still type-checks. Three more things can need an edit. The package is
consumed from client components only, which 0.6 never stated; `className` on `Switch`,
`Checkbox` and `RadioGroupItem` now lands on a different element; and the corners changed: every
component names its corner by role (`rounded-control`), and Tailwind's radius scale, which an
app's own `rounded-*` utilities share, has new values. Several behaviours also moved
in a way a test, a script or a screen reader can notice: the keys of a vertical `Tabs`, what a
`Snippet` or a table's scroller is called, the focus ring, how `DestructiveActionModal` blocks and
where focus goes when a Dialog or Sheet closes. `FilterParamsBar` is deprecated for `FilterBar`
and goes in 0.8 (section 1 maps it). Section 1 lists what can need an edit; section 2
is what changes without one; section 3 is what is new; section 4 is how the claim above is
checked.

## 1. Check these

### Table is removed: DataTable replaces it

`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`,
`TableCaption`, `TableFrame`, `TableFrameHeader`, `TableFrameTitle` and `TablePagination` are no
longer exported. The maintainer approved the removal (#290, PR #295) so the system has one table:
`DataTable`, now exported from the main entry (section 3), does everything `Table` did, and a
table that only shows rows turns its interactive slices off. There is no deprecation period; an
import of a `Table` part fails to compile, which is where to start.

A static `Table` becomes columns and data. The cells you wrote by hand become a column each, with
a `header` and, where the value is not printed as it is, a `cell`; the rows become `data`.
`sortable={false}` draws plain headers, and `paginated={false}` keeps every row on one page (without
it, a table that has no `DataTablePagination` shows only its first ten rows).

```tsx
// 0.6
<Table aria-label="Models">
  <TableHeader>
    <TableRow>
      <TableHead>Model</TableHead>
      <TableHead className="text-right">mAP@50</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {models.map((model) => (
      <TableRow key={model.name}>
        <TableCell className="font-mono">{model.name}</TableCell>
        <TableCell className="text-right tabular-nums">{model.score}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>

// 0.7: columns at module scope, so they are stable
const column = createDataTableColumnHelper<Model>();
const columns = column.columns([
  column.accessor("name", {
    header: "Model",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
  }),
  column.accessor("score", { header: "mAP@50", meta: { align: "end" } }),
]);

<DataTable columns={columns} data={models} sortable={false} paginated={false}>
  <DataTableContent aria-label="Models" />
</DataTable>
```

| 0.6 | 0.7 |
| --- | --- |
| `TableHead` text | the column's `header`; a function for a leading icon (`<><UserIcon />Name</>`) with `meta.label` naming it in words |
| `TableCell` content and its classes | the column's `cell`, returning the markup (`<span className="font-mono">`) |
| `text-right tabular-nums` on a head and its cells | `meta: { align: "end" }` on the column (`text-end`, tabular figures) |
| `TableCaption` | `caption` on `DataTableContent`; it still names the table and its scroll region |
| `TableFooter` with a summary row | each column's `footer`, a string or a function of the table (`({ table }) => total`); one row, on the header's band, the first data column's cell its row header (`th scope="row"`) and muted label. A cell no longer spans columns: the label sits in the first column and the others stay empty |
| a `Table` of more than ten rows with no pager | `paginated={false}`: `paginated` is on by default and a page holds ten rows, so without it the rest are hidden (DataTable warns in development) |
| `TableFrame`, `TableFrameHeader`, `TableFrameTitle` | `DataTableFrame`, `DataTableFrameHeader`, `DataTableFrameTitle` around `DataTableContent`, inside `DataTable`; the title still names the table |
| `TablePagination` with `page`, `pageCount`, `total` and `onPageChange` | `DataTablePagination` as the child of `DataTableContent`: the table pages its own `data`, and `pagination` with `onPaginationChange` (from 0) controls the page. Every word prop and `pageSizeOptions`, `unit` and `loading` carry over; `colSpan` is gone. It is a `<div>` below the scroller now, not a `<tfoot>` |
| `data-state="selected"` set by hand on a `TableRow` | `rowSelection` / `onRowSelectionChange` or `defaultRowSelection`, with `getRowId`; `selectable` adds the checkbox column |
| a sort button and `aria-sort` written in a `TableHead` | a string `header` sorts by itself (`sorting` / `onSortingChange` to control it) |
| an empty-state row with `colSpan` | `empty` on `DataTableContent` |
| skeleton cells while loading | placeholder rows whose columns' `cell` draws a `Skeleton`, and `aria-busy` on `DataTableContent` |

What DataTable does not carry over: a body or footer cell that spans columns, more than one
footer row (beyond a column group's), classes on a single row, a body cell as a row header
(`th scope="row"`; only the summary row's label is one), and a width or classes on a column's
cells other than `meta.align` (write them in the column's `cell`). A screen that needs one of
those writes a native `<table>`.

The `data-slot`s DataTable renders keep their 0.6 names (`table-card`, `table-container`,
`table-header`, `table-body`, `table-footer`, `table-row`, `table-head`, `table-cell`,
`table-caption`), except three: the `<table>` is `data-table-content`, the pager
`data-table-pagination`, and the frame's parts `data-table-frame`, `data-table-frame-header` and
`data-table-frame-title`. A stylesheet or a test that selects `[data-slot=table]`,
`[data-slot=table-pagination]` or `[data-slot=table-frame…]` moves to those.

Consumer sites in this repository, all moved to DataTable in the same change: the Table page and
its eight demos (removed; the overview, footer, dataset and loading demos became DataTable's
`frame`, `static`, `wide` and `loading` demos, and its selectable, sortable, pagination and
empty-state demos were already DataTable's `selection`, `sorting`, `pagination` and `empty`), Card's
`with-table`, Skeleton's `table`, FilterBar's `overview` and Badge's `in-hosts` demos; the jsdom
tests of `tests/components/` (`table-frame` and `table-pagination`, folded into
`data-table.test.tsx`; `scroll-regions`, `structure` and `components`) and the browser specs
`scroll-regions`, `scroll-fade`, `layout` and `a11y`, which now drive DataTable demos. Toggle
Group's `single` demo imports `TableIcon`, the icon, which stays. Consumer sites outside this
repository were not searched: grep for `Table`, `TableFrame` and `TablePagination` imported from
`@robomous/ui-core`.

### Client components only

The package is for client components. React Server Components are not supported in 0.7.0, and no
component has been tested on the server beyond `renderToString`: that renders, and a hydrating
client takes over. In a framework with a server-component boundary, import the package from a
module that begins with `"use client"`, or from one that a client module imports; do not render
one of its components from a server component. Server-component support is not planned for 0.7.0.

The pure helpers `readFilterBarParams`, `writeFilterBarParams`, `resolveFilterBarDateRange`,
`readFilterParams` and `writeFilterParams` are the exception: they touch no browser global and have
no client boundary, so a loader, an action or a server module may import them.

### FilterParamsBar becomes FilterBar

`FilterParamsBar`, `useFilterParams`, `readFilterParams`, `writeFilterParams` and the types
`FilterDefinition`, `FilterOption` and `FilterValues` are **deprecated in 0.7 and removed in 0.8**
(#267). They still work, unchanged, through every 0.7 release, and carry `@deprecated`, so an
editor strikes them through. Move to `FilterBar`, which the maintainer chose to replace it: quick
filters as pills that turn into chips, several values per filter, date and number ranges, a
search field and a result count. Nothing needs an edit to upgrade to 0.7; this is the edit 0.8
will need.

| FilterParamsBar (0.6) | FilterBar (0.7) |
| --- | --- |
| `filters: FilterDefinition[]`, each `{ id, label, options }` | `filters: FilterBarFilter[]`, each `{ id, label, type: "options", options }`; add `quick: true` to show it as a pill before it has a value |
| `values`, `defaultValues`: `{ status: "running" }` | `values`, `defaultValues`: `{ status: ["running"] }`. An options value is an array; `multiple: false` keeps it to one |
| `onValuesChange(values)`, a cleared filter as `undefined` | `onValuesChange(values)`, a cleared filter left out |
| `suggestion` (a dashed pill that applies one value) | `quick: true`: the pill opens the filter's checklist |
| `readonly` with `note` (fixed context) | No equivalent: say the fixed scope outside the bar, in the page's heading or a `Badge` |
| `addLabel` ("Add filter") | `addLabel` ("Filter"), the «+ Filter» button for the filters that are not quick |
| `filterByLabel` (the filter picker) | No equivalent: each filter has its own editor |
| `searchPlaceholder`, `searchLabel(filter)` (the options search) | `optionsSearchLabel(filter)`, its name and, with "…", its placeholder. `searchLabel` and `searchPlaceholder` now name the bar's own search field |
| `optionsLabel(filter)` | No prop: the list is named by the filter's `label` |
| `noMatchesLabel`, `matchCountLabel(count)` | `noMatchesLabel`, `matchCountLabel(count)`, the same |
| `removeLabel(filter)` | `removeLabel(filter)`, the same |
| `applyLabel`, `fixedLabel(filter)` | No equivalent (no suggestions, no readonly pills) |
| `filterSetLabel`, `filterRemovedLabel` (announcements) | No prop: focus stays on the chip or pill, whose name says the values, and `resultsLabel(count, total)` speaks the result count once it settles |
| `useFilterParams(ids)` returns `[values, setValues]` | `useFilterBarParams(filters, { queryParam })` returns `{ values, onValuesChange, query, onQueryChange }`, to spread onto the bar |
| `readFilterParams(searchParams, ids)` | `readFilterBarParams(searchParams, filters)` |
| `writeFilterParams(searchParams, values, ids)` | `writeFilterBarParams(searchParams, values, filters)` |

A link keeps working: `?status=running`, the only form `FilterParamsBar` wrote, reads in FilterBar
as `{ status: ["running"] }`. FilterBar writes several values as a repeated parameter
(`?status=running&status=error`), which `readFilterParams` would read as its first value only.

Every consumer site in this repository, and what it needs in 0.8:

- `examples/catalog/src/content/components/filter-params.mdx` and the five demos in
  `examples/catalog/src/demos/filter-params/`: deleted, with `filter-params` taken out of
  `examples/catalog/src/lib/groups.ts` and its row out of `docs/components/README.md`. The page
  carries a deprecation callout until then.
- `tests/components/filter-params.test.tsx`, `tests/lib/filter-params-url.test.ts`,
  `tests/browser/filter-params.spec.ts`: deleted with the component; FilterBar's tests are
  `tests/components/filter-bar.test.tsx`, `tests/lib/filter-bar-url.test.ts` and
  `tests/browser/filter-bar.spec.ts`.
- `tests/components/kit.test.tsx` (its FilterParamsBar block) and
  `tests/components/localizable-labels.test.tsx` (*FilterParamsBar words*): the blocks deleted.
- `tests/browser/a11y.spec.ts`: the two `filter-params/*` entries deleted (FilterBar's are there).
- `tests/package/router-spa.ts` and `tests/package/consumer.test.ts`: the React Router app keeps a
  `FilterBar` in `useSearchParams` with `readFilterBarParams` and `writeFilterBarParams`, and the
  "use client" and server-safety checks name the FilterBar exports instead.
- `tests/docs/api-extractor.test.ts`, `manifest.test.ts`, `agent-docs.test.ts`: they use
  `filter-params` as a sample page; point them at `filter-bar`.
- `src/index.ts`, `src/components/filter-params.tsx`, `src/lib/filter-params-url.ts`: the exports
  and both files deleted; `src/lib/address.ts` stays, for `useFilterBarParams`.
- Prose that names it: `README.md`, `docs/DESIGN.md`, `docs/CONTRIBUTING.md`, ADR 0001 (a dated
  record, left as it is) and `.agents/skills/robomous-component-review/references/severity.md`.

No consumer outside this repository is visible from it. A product should search its sources for
`FilterParamsBar`, `useFilterParams`, `readFilterParams`, `writeFilterParams`, `FilterDefinition`,
`FilterOption` and `FilterValues` before it takes 0.8.

### `className` on Switch, Checkbox and RadioGroupItem

These three are now a real 24px button with the visual drawn inside it, so a compact control
meets WCAG 2.2's 24px target size on its own rather than because of the space around it. Neither
the look nor the height of a row changes. What changes is where `className` goes: onto the 24px
button, the element that takes layout (margin, alignment), not onto the drawn part. The drawn part
has a new `data-slot`:

| Control | Drawn part |
| --- | --- |
| `Switch` | `switch-track` |
| `Checkbox` | `checkbox-box` |
| `RadioGroupItem` | `radio-group-circle` |

A site that used `className` for margin or alignment keeps working. A site that used it to change
the colour, border, radius or size of what is drawn (`size-5`, `border-primary`, `rounded-full`)
now styles the invisible button. Target the drawn part from the button instead:

| Before | After |
| --- | --- |
| `<Checkbox className="size-5 border-primary" />` | `<Checkbox className="*:data-[slot=checkbox-box]:size-5 *:data-[slot=checkbox-box]:border-primary" />` |
| `<Switch className="border-primary" />` | `<Switch className="*:data-[slot=switch-track]:border-primary" />` |
| `<RadioGroupItem className="border-warning" />` | `<RadioGroupItem className="*:data-[slot=radio-group-circle]:border-warning" />` |

Prefer a role or a variant on the component to a class from outside; this is the escape hatch
for a one-off. The old `after:` pseudo-element that enlarged the click area is gone: the click
area is exactly 24×24, and a `<label htmlFor>` still enlarges it. Keep compact controls at least
24px apart, centre to centre (DESIGN, *Accessibility*).

Sites in this repository: only the `states/interactive` demo styled the drawn part this way, and
it now uses the selector above. Consumer sites were not searched; grep for `className` on these
three components.

### SearchInput: a prevented Escape still clears

Escape clears a field that has text even when something further up the tree already called
`preventDefault` on it, which Radix Dialog does in the capture phase. In 0.6 the field gave up
when it saw `defaultPrevented`, so it never cleared inside a Dialog. A caller that relied on a
capture-phase handler to stop the clear now has to stop it in the field's own `onKeyDown`, which
runs before the clear and can call `preventDefault`. To keep a Dialog open on the first Escape
while the field has text, give the Dialog `onEscapeKeyDown` that ignores the key when the target
is the field (the `search-input/in-dialog` demo shows it).

### Drawer takes focus when it opens

`Drawer` passes vaul's `autoFocus`, now defaulting to `true`: focus moves to the first tabbable
element, or to the content, as it does in a Dialog and a Sheet. In 0.6 it stayed on the trigger
behind the overlay. A drawer whose first field would raise an on-screen keyboard on a phone opts
out with `autoFocus={false}`.

### Dialog and Sheet return focus to whatever opened them

Radix returns focus on close only to a `DialogTrigger`. A Dialog or Sheet opened from state (a
button that sets `open`, a confirmation after a request, `DestructiveActionModal` without a
`trigger`) left focus on `<body>` in 0.6, so a keyboard reader started again from the top of the
page. `DialogContent` and `SheetContent` now remember the element that held focus when the
content opened, trigger or not, and focus it again on close. A caller's own `onCloseAutoFocus`
runs first, and `event.preventDefault()` in it keeps working: a site that moves focus itself on
close needs no edit. If the opener left the page while the dialog was open, focus goes to the
trigger of the menu it sat in, if there was one, then to the new `fallbackFocus` (section 3), and
otherwise Radix's default runs. The outcome that can differ: a site that relied on focus landing on `<body>` (a skip to the next
section, a script that read `document.activeElement`) now finds it on the opener.

`DrawerContent` does the same (#223): vaul, like Radix, refocused only a `DrawerTrigger`, so a
drawer opened from state left focus on `<body>` when it closed. It takes `fallbackFocus` too.

### Tabs: a vertical list uses Up and Down

`Tabs` forwards `orientation` to Radix; 0.6 only drew it. A `Tabs orientation="vertical"` now
announces `aria-orientation="vertical"` on the list and moves with ArrowUp and ArrowDown, not
ArrowLeft and ArrowRight, as the WAI-ARIA tabs pattern asks. Home and End are unchanged. A site or
a test that drove a vertical list with the horizontal arrows now uses the vertical ones. A
horizontal list is unchanged.

### Collapsible: the region stays mounted, and `className` moves one element in

`CollapsibleContent` now animates: a grid row goes from `0fr` to `1fr` (#228). To do that it stays
mounted while closed, `inert`, and wraps its children in two elements. Two things can need an edit:

- **Children are no longer unmounted while closed.** A child with an effect, a fetch or a
  subscription now runs it on first render, closed, not on first open. Render the child
  conditionally on your own `open` state (`open && <Heavy />`) to keep the old timing. A test that
  asserted the closed content was absent from the document (`queryByText(...)` is `null`) now
  asserts it is `inert`, or that `aria-expanded` is `"false"`.
- **A closed region still takes its parent's gap.** `Collapsible className="flex flex-col gap-2"`
  put a gap before a region that did not exist; now the region exists at height zero, and the gap
  stays. Move the space inside it: `<CollapsibleContent className="pt-2">`.

`className` now lands on the inner body that holds the children, not on the Radix node that carries
`data-slot="collapsible-content"`, so a `flex flex-col gap-2` or padding written there still
applies to the children, but a class that sized, clipped or animated the region itself no longer
reaches it: the grid animates the height, and `overflow-hidden` or an `animate-collapsible-*` class
written here lands on the body and doubles the motion. Delete such classes. `forceMount` on
`CollapsibleContent` is still accepted and does nothing (it is marked `@deprecated`): the region is
always mounted.
Sites in this repository: the four `collapsible` demos moved their `gap` into the region, and the
docs site's sidebar sections (`examples/catalog/src/components/DocsSidebar.tsx`) dropped their
`overflow-hidden data-closed:animate-collapsible-up data-open:animate-collapsible-down`.
Consumer sites were not searched; grep for `CollapsibleContent`.

### Two focus recipes

Every focusable part now draws one of two indicators, chosen by whether it has a border to darken
(DESIGN, *Surfaces, borders and focus*). Both are utilities that `styles.css` defines once, and
they replace the earlier mix of `ring-2 ring-ring/30`, `ring-[3px] ring-ring/50` and `ring-1`.

- **The soft focus**, on Input, Textarea, Select, Combobox chips, InputGroup, NumberStepper, Field
  cards, Button, Toggle and Badge: the border takes the new `--ring-soft` role (neutral-400 in
  light, neutral-500 in dark) and a 3px ring of it at 30% sits outside. It is
  `focus-visible:border-ring-soft` beside the `focus-ring-soft` utility
  (`ring-3 ring-ring-soft/30`), always written together. It follows the maintainer's design
  reference and is below the 3:1 that WCAG 1.4.11 asks of a focus indicator, on purpose: the
  border is about 2.5:1 on the page in light. DESIGN records the measured values. Every field
  wears it as the field focus (`--focus-edge`, `--focus-halo`: the same values, as roles); the
  opt-in `filled` `InputGroup` (section 2) has no border, so it wears the ring with a 1px
  `--ring-soft` line.
- **The soft focus in blue**, on Checkbox, Switch and Radio (#246): the edge
  takes `--selection` and a 3px ring of it at 30% (34% in dark) sits outside, the
  `focus-ring-selection` utility beside `border-selection`. Section 2 has the rest of that change.
  The Slider has no blue: it wears the field focus of a field with no border (#297, section 2).
- **The opaque focus**, on every other focusable part (Tabs, Accordion, Breadcrumb, Sidebar,
  Attachment, ScrollArea, DataTable's card, CodeBlock, Item, FilterParams, Toast): a 2px band of `--ring`, the
  `focus-ring` utility, `ring-2 ring-ring!`. These parts have no border to carry focus, so the ring
  alone does, at 3:1 or more.

What changes for an app:

- **`--ring` and `--sidebar-ring` are neutral-500 in the light theme**, from neutral-400. The dark
  theme already used neutral-500. An app that declares its own `--ring` or `--ring-soft` after the
  import keeps it.
- **The opaque ring's colour is `!important`.** A `className` such as
  `focus-visible:ring-primary` on one of those parts can no longer recolour the ring, and a status
  variant cannot dim it. To remove a ring on a part you own, write `focus-visible:ring-0` under
  the same variant. The `Badge` status variants lost their own faint `ring-destructive/20`-style
  rings and focus with the soft one. `Button`'s destructive variant keeps its red edge and ring
  (#298), drawn at the soft focus's 3px where 0.6 drew 2px.
- **An invalid field is red and nothing else.** An `aria-invalid` field draws its destructive
  border and no ring at rest; on focus its soft ring turns destructive
  (`aria-invalid:focus-visible:ring-destructive/30`), so a red border is never framed by a grey
  ring. `FieldLabel` no longer turns red inside an invalid `Field`: the label and the value keep
  their own colour, and only `FieldError` is red. An invalid Checkbox, Switch or Radio, which has
  no field border to carry this, keeps its destructive ring at rest; on focus its edge stays as it
  was (red, or the fill on a checked Checkbox or Radio) and its glow turns `ring-destructive/30`. A
  screenshot test of an invalid field will notice.
- **`Toast`.** The card and its action, cancel and close buttons show the opaque ring. Sonner's own
  translucent shadow, 1.03:1 in dark, is gone.
- **`Attachment`** draws the ring only while its trigger has keyboard focus
  (`:focus-visible`), where 0.6 drew it on any focus within, a mouse click included.

A site that copied the old `focus-visible:ring-2 focus-visible:ring-ring/30` recipe onto its own
elements keeps working and keeps its fainter ring. To match, write
`focus-visible:border-ring-soft focus-visible:focus-ring-soft` on a bordered control and
`focus-visible:focus-ring` on anything else.

### DestructiveActionModal: `alertdialog`, `aria-disabled` while loading, a gate that reopens empty

- **Role.** The content is `role="alertdialog"`, a confirmation that interrupts and wants an
  answer. A test that queried `getByRole("dialog")` for it queries `"alertdialog"`. The typed
  input, not the least destructive button, still takes focus on open, and an outside click still
  dismisses it except while `loading`.
- **`loading`.** The input is `readOnly` and the Cancel and confirm buttons are `aria-disabled`
  rather than `disabled`, so focus never leaves the modal while the action runs. They ignore
  clicks, Enter and Escape by hand. A test that asserted `toBeDisabled()` on the buttons while
  loading asserts `aria-disabled="true"`, or `toHaveAttribute("readonly")` on the input.
- **`error`.** When an error arrives, focus returns to the input, which `aria-describedby` points
  at the alert. In 0.6 it stayed wherever it was, and a disabled input had already dropped it.
- **The gate.** The typed phrase lives below the content, which unmounts when the modal closes, so
  it reopens empty however it closed: Escape, Cancel, or the caller setting `open={false}`. In 0.6
  a caller that closed it by setting `open` reopened it unlocked, with the old phrase still typed.
- **The prompt and the width.** The phrase to type is a mono chip without quotes, so the input's
  name reads `To confirm, type the project name my-project` where 0.6 had `“my-project”`; a test
  that matched the quotes drops them. The input is in mono and 36px tall. The modal is never wider
  than `max-w-md` (28rem) on any screen; under 640px it used to take the viewport less 2rem.

### Corners: the role radii

Every component names its corner by role (#290; DESIGN, *Radius*), with four new utilities on four
new variables: a mark is `rounded-mark` (4px), a control `rounded-control` (10px), a surface
`rounded-surface` (8px) and an overlay `rounded-overlay` (8px). Controls are rounder than the
surfaces that hold them on purpose, and an inner corner is its parent's less the inset, never
below 0. In 0.6, as in the shadcn registry, each component picked a step of one scale; now no
component uses the scale. What a screen shows, 0.6 against 0.7:

| Part | 0.6 | 0.7 |
| --- | --- | --- |
| Button, Input, Textarea, Select's trigger, Toggle, Tooltip | 8px | 10px (a control) |
| A Button of size `xs` or `icon-xs` | 6px | 4px (a mark) |
| Badge, the toast's X, a FilterBar or FilterParams chip or pill | round | 4px (a mark) |
| Kbd, Checkbox | 2px, 4px | 4px (a mark) |
| A Tabs list, its trigger | 10px, 8px | 10px, 7px (the list's less 3px) |
| Card, Alert, Popover, a menu, Select's and Combobox's lists, Toast | 10px | 8px (a surface) |
| Command, a table's card | 14px | 8px (a surface) |
| A menu row | 8px | 4px (the menu's less 4px) |
| Dialog | 18px | 8px (an overlay) |
| Sheet | square | 8px on the corners that face the page |
| Switch (#294, "Tecla") | a 28×16.6 capsule (`sm` 24×14), a round thumb | a 36×20 trough (`sm` 28×16), a capsule at a control's 10px, holding a round key 2px inside |
| Slider (#297, "Fija") | a round track and thumb | a control's trough holding a block 3px inside (7px), a 2px handle |
| Progress, ScrollArea's thumb, ResizeHandle's line and grip, Drawer's handle | round | 2px (half a mark) |
| A table's tray (`DataTableFrame`; 0.6's `TableFrame`) | 22px | 16px (the card's 8px plus its padding) |

The Switch also grows with its redesign (#294): a row that set its height or width around the old
track gains a few pixels; the 24px target is unchanged.

Tailwind's own scale is the app's too, since the stylesheet is its Tailwind theme. `--radius` is
`0.5rem` (it was `0.625rem`) and the steps keep Tailwind's own proportions, so they land on
Tailwind's stock values:

| Step | 0.6 | 0.7 |
| --- | --- | --- |
| `rounded-sm` | 6px (× 0.6) | 4px (× 0.5) |
| `rounded-md` | 8px (× 0.8) | 6px (× 0.75) |
| `rounded-lg` | 10px (× 1) | 8px (× 1) |
| `rounded-xl` | 14px (× 1.4) | 12px (× 1.5) |
| `rounded-2xl` | 18px (× 1.8) | 16px (× 2) |
| `rounded-3xl` | 22px (× 2.2) | 24px (× 3) |
| `rounded-4xl` | 26px (× 2.6) | 32px (× 4) |

Four kinds of site can notice:

- **An app's own markup on the scale** (`rounded-lg` on a card of its own) changes with no edit:
  2px smaller up to `2xl`, larger at `3xl` and `4xl`. To keep 0.6's steps, restate them after the
  import, which leaves the components alone:
  `@theme inline { --radius-sm: 6px; --radius-md: 8px; --radius-lg: 10px; --radius-xl: 14px; }`
  (and `2xl` to `4xl` at 18, 22 and 26px). A card of the app's own that sits beside a Card reads
  the same with `rounded-surface`.
- **An app that sets `--radius`** after the import now scales the role radii too (mark × 0.5,
  control × 1.25, surface and overlay × 1), and `0` still squares every corner. That holds on
  `:root` only: the roles resolve there, so a `--radius` set on a subtree no longer reaches the
  components inside it (it still moves Tailwind's `rounded-*` there). Set the role variables on the
  subtree instead (`--radius-control: 6px`). A `--radius-control` below half the Switch's trough
  (10px) turns its capsule into a rounded square. To put a role back near its 0.6 size, set the
  role: `--radius-control: 8px` gives Button, Input and the other controls their 0.6 corner,
  `--radius-surface: 10px` Card, Popover and the menus theirs, and `--radius-overlay: 18px` the
  Dialog its. The 0.6 shapes no role holds (a round Badge, a square Sheet) are not restored this
  way; a `className` does that, below.
- **A `className` that rounded a part** (`rounded-full` on a Badge, `rounded-xl` on a Card) still
  wins over the component's own corner: `cn` knows the role utilities, so it replaces them. It now
  breaks the rule; drop it, or keep it as a deliberate exception.
- **An app that merges classes with its own tailwind-merge** and writes a role utility of its own
  (`rounded-control`) adds `mark`, `control`, `surface` and `overlay` to its `theme.radius`, or a
  later `rounded-full` will not replace it. The package's `cn` export already knows them.

Sites in this repository: the docs site's demo frames are on Tailwind's scale and follow it (four
moved from `rounded-xl` to `rounded-lg`); the table hero (now DataTable's `frame` demo) dropped
`rounded-full` from its checkboxes; the Skeleton table demo's badge placeholder and the Materials page's samples use the
role utilities. Calendar (PR #286) is pending a decision on whether its round days and range band
follow the roles. Consumer sites were not searched; grep for `--radius` and for `rounded-` on a
component from this package.

### Smaller edges

- **`ScrollArea` and `AttachmentGroup` are keyboard-scrollable and nameable.** Both take
  `aria-label` or `aria-labelledby`, which make the scroller a `region`. On `ScrollArea` the name
  now lands on the viewport, the element that takes focus; in 0.6 a name on the root sat on a
  role-less `div` and was ignored. While the container overflows and holds nothing Tab already
  reaches, it is a tab stop, so a page that counted its tab stops gains one per such container.
  `AttachmentGroup` gains a focus ring and no longer shows its edge fade while focused.
- **`Snippet` and table scrollers are keyboard-scrollable and named** (0.6's `Table`; in 0.7 the
  table is DataTable's, which keeps the behaviour). While the command, or a
  table wider than its card, overflows and holds nothing Tab already reaches, the scroller is a tab
  stop, so the arrow keys scroll it; a page that counted its tab stops gains one per such container.
  `Snippet` puts `role="region"` and a name on its scrolling `<pre>` while it overflows: "Command",
  or "Snippet" with `prompt={false}`, or the new `aria-label` or `aria-labelledby`. In 0.6 a
  `aria-label` or `aria-labelledby` passed to a `Snippet` landed on its root `div`, which has no
  role, and was ignored; both now name the scrolling text instead, not the container, and while
  the text fits it is plain text and carries no name. `Table` names its scroller like the table
  itself: by `aria-label`, `aria-labelledby`, the title of its `TableFrame` or its `TableCaption`
  (which now has an `id` of its own). An unnamed table is focusable and announces nothing about
  what it holds, so name every table that can overflow. `Table` now measures with the same hook
  as `ScrollArea`, which also leaves it untabbable when a cell holds a link or a button.
- **`CodeBlock`.** Only the selected language tab carries `aria-controls`; Alt, Ctrl, Cmd and Shift
  with an arrow, Home or End go to the browser instead of the tablist; tabs are keyed by position,
  so duplicate labels work; a `variants` list that shrinks selects the last entry, and an empty
  list draws no switcher. Line numbers use `text-muted-foreground`, not `/70`. In a `referenceable`
  block with line numbers, rows are 24px tall instead of 20px, so a block with many lines grows by
  4px per line. The code is a named `region` and a tab stop only while it overflows (in 0.6 the
  `<pre>` was always a tab stop, with an `aria-label` on a role-less element), so a page that
  counted its tab stops loses one per block that fits; a tab panel stays a tab stop. A polite live
  region announces "Copied" or "Copy failed" (new optional props `copiedLabel` and
  `copyFailedLabel`). With `switcher="tabs"` and a header, the tab row moves inside the
  `figcaption`, so the `figcaption` is the first child of the `figure`; a selector that assumed the
  `tablist` is a direct child of the `figure` needs `figure [role="tablist"]`.
- **`Snippet` and `CodeBlock` copy.** The copy button checks, and `Snippet` calls `onCopy` and
  announces "Copied", only when the clipboard accepted the write. In 0.6 a rejected write, or a
  browser with no `navigator.clipboard` (a page over plain HTTP), still checked the button, called
  `onCopy` and announced "Copied". It now announces "Copy failed" and calls the new
  `onCopyError(error)`. A site that used `onCopy` as a "the reader pressed copy" hook, or as a
  fallback for a missing clipboard, moves that code to `onCopyError`. The `onCopy` type is now
  `(text: string) => void` alone: the 0.6 type was intersected with the div's `ClipboardEventHandler`,
  so the documented callback did not compile. New optional props: `onCopyError`, `copyLabel`
  (default "Copy to clipboard"), `copiedLabel` and `copyFailedLabel`.
- **`SidebarMenuButton` tooltip.** The tooltip is open only while the sidebar is collapsed on a
  desktop. On a phone the first Escape closes the Sheet instead of an invisible tooltip. A
  `tooltip` prop can no longer override `hidden` on the tooltip: `hidden` is gone. Nothing in this
  repository used it.
- **`FieldTitle` has its own `data-slot`, and a bare `data-disabled` dims.** `FieldTitle` rendered
  `data-slot="field-label"`, the slot of `FieldLabel`, so a selector written for one matched the
  other. It now renders `field-title` (`` `FieldTitle.field-label` `` is gone, `field-title` is
  new). A selector that relied on a `FieldTitle` being a `field-label`, such as
  `[data-slot="field-label"]` in a stylesheet or a test, adds `[data-slot="field-title"]`. Inside a
  horizontal or responsive `Field` it keeps the `flex-auto` it had. `Label`, `FieldLabel`,
  `FieldTitle`, `InputGroupAddon`, `CommandItem` and `Attachment` now read their state through
  shadcn's variants (`group-data-disabled/…`), so `data-disabled=""` dims them as well as
  `data-disabled="true"`, and a `CommandItem` with a bare `data-checked` shows its check. Nothing
  that dimmed before stops dimming.
- **Root, portal and provider parts list no slot.** `Select`, `Dialog`, `DialogPortal`, `Sheet`,
  `Drawer`, `DrawerPortal`, `DropdownMenu`, `DropdownMenuPortal`, `DropdownMenuSub`, `ContextMenu`,
  `ContextMenuPortal`, `ContextMenuSub`, `Popover`, `HoverCard`, `Tooltip`, `TooltipProvider`,
  `ComboboxValue` and `ComboboxCollection` render no element, so their `data-slot` never reached the
  page and `[data-slot="dialog"]` never matched anything. The source still writes it; the manifest
  and the agent docs list it as `virtualSlots`, apart from the slots that render. Nothing changes
  for a caller.
- **`FilterParamsBar`.** Focus lands in the search box when the popover opens and after another
  filter is picked, not on the "Filter by" select, where a letter changed the filter. Options
  carry `aria-checked`; applying or removing a filter is announced; Enter on a filter in the
  picker no longer also applies an option of the previous filter; the pressed Remove or
  suggestion button hands focus to Add filter instead of dropping it to `body`. In
  `useFilterParams`, `?site=` (empty) now reads as `undefined` where it used to read as `""`. Both
  are falsy, so no pill changes.
- **`Slider` writes its value at rest, and owns its pointer and keys** (#297). `showValue`, on by
  default, now writes the value inside the row at all times (`slider-value`, `aria-hidden`), where
  0.6 wrote nothing; an app that writes its own readout beside the slider shows it twice: drop
  yours, or pass `showValue={false}`. `slider-value` also moved: 0.6 had no such part, and the
  bubble earlier in 0.7 (#249) put one inside each `slider-thumb`; it is now one per slider, a child
  of the root beside the thumbs, and a range writes one value ("2–5"). A selector such as
  `[data-slot=slider-thumb] [data-slot=slider-value]` matches nothing now: use `[data-slot=slider] >
  [data-slot=slider-value]`, and read a thumb's own value from its `aria-valuenow` or
  `aria-valuetext`. The new `label` prop writes the name inside the row and names the thumbs
  (`aria-labelledby`); an app that labels a slider with its own `Label` and `aria-labelledby` keeps
  working and can move the name into `label`. `aria-invalid` and `aria-describedby` now land on each
  thumb (`role="slider"`), not the root. The pointer and the keys are the component's, not Radix's:
  a press anywhere on the row sets the nearest thumb, a touch waits 4px before it drags so a
  vertical swipe scrolls the page, and the thumbs of a range stop at each other instead of passing
  (Radix swapped them, and moved focus to the other thumb). Home and End move the focused thumb to
  its own bounds, where Radix moved the first thumb to `min` and the last to `max` whichever was
  focused. A test that presses Home on the upper thumb of a range will notice.
- **`ShowMore` animates and keeps the reader in place** (#229). The height and the edge fade
  animate (280ms open, 200ms close) instead of snapping. New `anchor` prop on `ShowMore`, on by
  default: while the rest is shown, the trigger sticks to the bottom of the viewport, and closing
  scrolls the page with the collapse so the trigger stays where it was. A trigger inside a
  container with `overflow: hidden`, or one that must not stick, passes `anchor={false}`; the
  height still animates. A link or field that starts below the fold of a collapsed
  `ShowMoreContent` now takes `tabindex="-1"` (it was reachable by Tab although invisible), and
  gets its own `tabindex` back when the region opens; its text stays in the accessibility tree.
  While open and anchored, a focused element is scrolled clear of the sticky trigger. The wash
  behind the trigger is the page colour; on a Card, Popover, Sheet or muted surface, set
  `--show-more-surface` on `ShowMore`.

## 2. Visual and token changes, no edit needed

- **A pressed Button scales instead of sinking** (#261): a pointer press scales the whole piece to
  0.97 from its centre (90ms in, 170ms out, `scale` only) where it used to move down 1px. A
  `SplitButton` scales as one object whichever half is pressed, and carries `data-pressed` on its
  root while it does. A key press and `prefers-reduced-motion` never scale, and a lone menu trigger
  (`aria-haspopup`) still does not. A test that read the old `translate-y-px` press, or a screenshot
  taken mid-press, notices.
- **`FieldError` opens and folds its row** (#263): it no longer pops in. Its row opens from nothing
  to its height in 200ms and the fields below slide down with it; when the message clears it folds
  in 140ms. The `role="alert"` element with the `data-slot="field-error"` is now a grid wrapper and
  the text sits in a new `data-slot="field-error-content"`; `id`, `className` and `textContent` are
  where they were, and `onTransitionEnd` is forwarded. A `FieldError` that is rendered only while
  there is a message still opens but leaves at once; render it always (`errors` empty) to animate
  the exit too. Under reduced motion the row changes in one step.
- **Every field has one hover** (#272): a faint veil (`--field-hover`, `--foreground` at 2.5% in
  light and 3.5% in dark) over the field's own fill, instant, on `Input`, `Textarea`, the `Select`
  trigger, `InputGroup`, a `ButtonGroup` that holds an `Input`, and the Combobox field. It is absent
  while the field is focused, disabled or invalid. It replaces the filled compounds' animated 4%
  darkening and the Select's dark-only `hover:bg-input/50`.
- **The Sidebar's motion** (#232): off canvas, the panel slides on `translate` instead of `left`
  and `right`, and the panel and its gap ease over 200ms with `cubic-bezier(0.23, 1, 0.32, 1)`
  instead of a linear 200ms. On a desktop, `⌘/Ctrl+B` toggles with no animation at all: the
  wrapper carries `data-instant` for the frame it changes in. A test that read the collapsed
  container's `left` reads its `translate` now. A phone's Sheet that holds a `SidebarEdgeTrigger`
  draws its overflow (`overflow-visible`) so the knob can sit on its edge, and its content scrolls
  in `SidebarContent`; a Sheet without one is unchanged.
- **A `selection-ink` role** (#267): text on a tint of `selection`, which FilterBar's chip wears
  (`text-selection-ink` on `bg-selection/10`). The blue itself reads 4.18:1 on that tint in light,
  under the 4.5:1 of 12px text. It is blue-700 in light (5.96:1 on the page's tint) and blue-300 in
  dark (9.70:1). Nothing else paints it, so nothing changes for an app that does not use FilterBar.

- **A `selection` role for what is on** (#246). `--selection` and `--selection-foreground` are new:
  `#1e6af1` (`oklch(0.563 0.216 261.1)`) under white in light, 4.79:1, and the same blue mixed 62%
  with white (`oklch(0.716 0.133 261.3)`) under neutral-950 in dark, 7.80:1, with `bg-selection`,
  `text-selection-foreground` and the `focus-ring-selection` utility. A checked Checkbox, a chosen
  Radio and an on Switch fill with it instead of `primary` (the Slider is drawn in neutrals, #297);
  a hovered checked control takes 10% of `foreground` into its fill, an unchecked one does not
  change on hover, and a press scales the control to 92% (not under reduced motion). Their focus is
  the soft focus in blue: a `--selection` edge and a 3px glow of it at 30% (34% in dark), which
  measures 1.53:1 and 1.84:1 against the page, below 3:1 by the maintainer's choice (DESIGN records
  it). `primary` keeps everything else, the Progress bar and the Field card's checked tint included.
  A screenshot test of these controls will notice. An app that wants the charcoal back declares
  `--selection` and `--selection-foreground` itself after the import.

- **`--primary` is a charcoal** (#206): `oklch(0.25 0.009 286)` in light, in place of neutral-900,
  and `oklch(0.92 0.004 286)` in dark, in place of neutral-200. `--primary-foreground` is
  unchanged. Every part that paints the role moves with it: the default Button, the default Badge
  and `text-primary` links (the selection controls moved on to `selection`, the Progress bar to
  `progress`).
  The default Button is also lit from inside: an inset top light and bottom shade on a flat fill,
  and no outer shadow (`shadow-none` removes them). A screenshot test will notice. An app that wants the old greys declares
  `--primary` itself after the import. `--sidebar-primary` takes the same two values (it was
  neutral-900 in light and shadcn's blue in dark), and in dark its foreground is neutral-900, so a
  shell's active item matches the page's primary.
- **`--muted-foreground`, light theme only: neutral-600** (`#525252`), a full palette step darker
  than 0.6's neutral-500 (`#737373`). Muted text on muted surfaces moves from about 4.3:1 to about
  7:1, clearing WCAG 1.4.3. `text-muted-foreground`, `placeholder:text-muted-foreground` and every
  component that uses the role are darker; a screenshot test with a tight tolerance will notice.
  An app that wants the old grey declares `--muted-foreground` itself after the import.
- **`--destructive`: red-700 in light**, in place of the literal `#e60000`. Destructive ink on its
  own tint moves from 4.03:1 to 5.33:1. **In dark it is red-300**, in place of red-400
  (`oklch(0.704 0.191 22.216)`): a lighter, softer red, the step `success`, `warning` and `info`
  already take. The destructive hover is lighter in both themes (`/15` in light, `/25` in dark;
  it was `/20` and `/30`), so the hovered Badge link reads at least 4.5:1. An app that
  wants the old values declares `--destructive` itself after the import. `muted-foreground` is
  unchanged in dark.
- **The Slider is redrawn** (#297, the maintainer's *Fija*): one 32px row, where 0.6 drew a thin
  track and a 12px square thumb. A `muted` trough (a control's corners) holds a raised block, the
  filled range, in `background` (`foreground` at 15% over it in dark) with a hairline and the small
  drop shadow; a thin handle in `ring` at 45% sits 6px inside the block's end, firmer (65%) while
  the reader hovers, focuses, drags or touches, and longer on keyboard focus or a drag. The new
  `label` is written on the block and the value at the end of the row (section 1). A track of 12
  steps or fewer draws a dot per step. The range no longer fills with `primary`, nor with
  `selection`: neutral roles only. Focus is the field focus (a 1px `--focus-edge` line inside, the
  field halo outside), hover the fields' veil, `aria-invalid` a destructive edge. The handle is
  below the 3:1 of WCAG 1.4.11 by the maintainer's choice (1.82:1 and 1.61:1 at rest, 2.49:1 and
  2.00:1 while interacting); the value is always written as text. A keyboard step glides 150ms,
  nothing glides under reduced motion. Vertical, the label is on top, the value at the foot and the
  block rises from the bottom, 48px wide. A row holding a Slider grows to 32px (12px in 0.6), and a
  screenshot test will notice.
- **The destructive `Button` stays soft** (#298). It wears the classes it wore in 0.6,
  `bg-destructive/10 text-destructive hover:bg-destructive/20` (`/20` and `/30` in dark), with a
  destructive focus edge (`/40`) and ring (`/20`, `/40` in dark). What a 0.6 screen shows changes
  only through the roles and the focus: `--destructive` is red-700 in light and red-300 in dark
  (above), and the ring is the soft focus's 3px, where 0.6 drew 2px. The label reads 5.30:1 at
  rest and 4.38:1 on hover in light, 7.20:1 and 5.50:1 in dark. The light hover, and a count
  `Badge` inside the button (3.25:1 to 3.88:1), are under 4.5:1 by the maintainer's choice, the
  exceptions DESIGN lists under *Text contrast*. No edit is needed; a screenshot test of a
  focused destructive button will notice the wider ring. During 0.7 development the variant was
  briefly solid (#204), `bg-destructive text-destructive-foreground`; that look never shipped. An
  app that wants a solid destructive action writes it as a variant of its own, from the roles,
  which `Button` merges over its own classes:

  ```tsx
  import { Button } from "@robomous/ui-core";
  import type { ComponentProps } from "react";

  const SOLID =
    "bg-destructive text-destructive-foreground dark:bg-destructive " +
    "hover:bg-[color-mix(in_oklab,var(--destructive),var(--foreground)_12%)] " +
    "dark:hover:bg-[color-mix(in_oklab,var(--destructive),var(--foreground)_12%)]";

  export function SolidDestructiveButton({ className, ...props }: ComponentProps<typeof Button>) {
    return <Button {...props} variant="destructive" className={`${SOLID} ${className ?? ""}`} />;
  }
  ```

  `--destructive-foreground` stays, so the solid pair still reads 5.88:1 in light and 8.40:1 in
  dark. The Badge, the destructive menu item, the modal band and the toasts wear the same tint as
  the Button.
- **A count in a control is a `Badge variant="count"`** (#243). The new variant takes its colour
  from the control that holds it (its ink, over a 14% wash of that ink) and, as the control's last
  child, sits in a pocket at its trailing edge: a 20px box with 11px type, the same inset above,
  below and after it, a radius concentric with the host's. `Button`, `TabsTrigger`,
  `DropdownMenuItem`, `ContextMenuItem` and `SidebarMenuButton` give up their end padding for it
  (one `has-[>[data-slot=badge][data-variant=count]:last-child]` rule each), so no existing call
  site moves. Nothing is removed and `default` is still the default variant. What this fixes in
  a count written as `variant="default"` inside a Button: it was charcoal on a charcoal button
  and its text was erased in a highlighted menu item, because the item repaints every descendant
  with `accent-foreground`. Switch those sites to `count`; they keep working untouched, as the
  `default` Badge they are. One more change reaches an existing site: **a `link` Button that
  holds a Badge no longer underlines on hover** (the underline ran through the badge's text, and
  CSS cannot opt a child out of it); it dims to `text-primary/80` instead.
- **Progress fills with `--progress`** (#241), a new role: blue-600 in light, blue-400 in dark,
  in place of `primary`. It reads 4.82:1 on the muted track in light and 5.73:1 in dark. The fill
  now moves on a spring driven by the component, not a CSS transition, and a missing or `NaN`
  `value` draws an indeterminate loop (stripes) where 0.6 drew an empty track; `aria-valuenow` is
  absent in both, as before. A bare `<Progress value aria-label />` keeps its 4px track, its root
  and its `className`. A screenshot test will notice the colour; one that captures an
  indeterminate bar should emulate reduced motion, under which the loop holds still. An app that
  wants the old colour declares `--progress: var(--primary)` after the import.
- **Popups follow the page.** The content of `Select`, `Combobox`, `DropdownMenu` and `ContextMenu`
  (and their submenus) carried a literal `dark` class in 0.6, so on a light page they painted dark.
  They now paint on `popover` like `Popover`: light on a light page, dark on a dark one (#100). A
  screenshot test of an open menu on a light page will notice. An app that wants a dark menu adds
  `className="dark"` to the content part.
- **`InputGroup` has a new `variant`, and a segment is flat** (#264, #278). `variant` is
  `"outline"` (the default, the bordered box of 0.6) or `"filled"`, a new opt-in: a `muted` fill
  held by a 1px inset line of `--input`, with no border, a 2px inset and a control's corner, where a
  `variant="segment"` addon and a `ghost` `InputGroupButton` are inset pills. **The default does not
  change look**, with one exception: a `segment` addon in an `outline` group no longer has a tinted
  `muted` fill, so it reads as a flat piece closed off by the same 1px `--input` divider. The group
  now carries a `data-variant` attribute. No export, prop or `data-slot` was removed. A bare
  `InputGroup` is the surface `Input` and `Select` share; write `variant="filled"` for the pill
  look. `SearchInput`, `NumberStepper`, the `Combobox` input, the `Command` search field and
  `Composer` are outlined, as before.
- **A `ButtonGroup` that holds an `Input` is one outlined field** (#264, #278): the input drops its
  border, fill and ring, and the group takes the border of an `Input` (1px `--input`, the faint
  tint, a control's corner, no padding or gap). Its pieces are flat and split by a 1px `--input`
  line, `ButtonGroupText` is `muted-foreground`, an `outline` or `ghost` button loses its fill, and
  the field focus wraps the group. A click on a plain `ButtonGroupText` or on the field focuses
  the input. A group of buttons alone is unchanged. The ButtonGroup page no longer shows a
  separator welding a button to a menu chevron; that is `SplitButton`.
- **`Snippet` `inverted` is a soft surface** (#222). In 0.6 it was the foreground colour as a fill,
  near-black on a light page. It is now `bg-muted/60` with a `border-border/85` border and
  `text-foreground`, a step toward `muted` in both themes, so no snippet is a dark block. The value
  is still accepted and still means "the one command the page is about"; a screenshot test of an
  `inverted` snippet will notice. A site that wants the old fill writes
  `className="border-transparent bg-foreground text-background"`. New: `overflow="truncate-middle"`
  (section 3).
- **A Select's list opens beside its trigger** (#226). `SelectContent.position` defaults to
  `"popper"` (it was `"item-aligned"`) and `SelectContent.align` to `"start"` (it was `"center"`,
  which only a popper read), with `side="bottom"`, `sideOffset={6}` and `collisionPadding={12}`: the
  list opens below the trigger, at least as wide, and flips above it when there is no room. In 0.6
  it defaulted to `item-aligned` and laid the list over the trigger. It has no exit animation, and
  enters in 150ms. Items start 12px in (8px before) and their check sits 10px from the trailing
  edge; the chosen one takes medium weight, and the viewport pads the list 4px whether or not its
  items sit in a `SelectGroup` (`SelectGroup` lost its own `p-1`, so a list of one group is
  unchanged; two groups side by side lose the 8px between them, which a `SelectSeparator` gives
  back). A screenshot test of an open select will notice; ours (`select--overview-open`) changed. A
  select that should keep the old placement passes `position="item-aligned"`; one in a status bar
  passes `side="top"`, one at the end of a toolbar `align="end"`. The page-size select of a table's
  pagination (`DataTablePagination`, 0.6's `TablePagination`) now opens below its trigger, aligned
  to its end, instead of over it.
- **`CardFooter` is a muted band** (#221). In 0.6 it was a bare flex row inside the card's padding,
  and a call site added the gap, the rule and the alignment. It now paints `bg-muted/60` with a top
  hairline, bled to the card's edges, wraps, and puts its children at the end of the row; a
  `CardDescription` inside it takes the start and wraps above the actions in a narrow card. A
  `Card` whose footer is its last child (or the last child of a `form` inside it) drops its bottom
  padding, so the band reaches the rounded edge. A site that wrote `className="justify-end gap-2
  border-t"` on the footer keeps working and can drop all three. A site that wrapped the footer in a
  `form` with `gap-(--card-spacing)` now writes `className="contents"` there, or the band sits
  below a gap. A footer that is not the last child keeps the card's bottom padding below it. A
  screenshot test of a card with a footer will notice. No export, prop or `data-slot` changed.
- **Drawer, SearchInput, ScrollArea, CodeBlock, FilterParamsBar and the three compact controls**
  behave as section 1 describes, and none of them changes how it looks.

## 3. New

- **The Sidebar's brand row** (#232): **`SidebarBrand`** puts the collapse button at the end of
  the brand row in `SidebarHeader`, and collapsed to icons shows only its `logo`, which expands the
  panel. **`SidebarBrandTrigger`** is that logo as a button, shown only while the panel is collapsed
  on a desktop (in the page's header for `collapsible="offcanvas"`). **`SidebarEdgeTrigger`**, on a
  phone only, is a tab on the screen's edge that opens the Sheet, or inside `Sidebar` a knob on the
  Sheet's edge that closes it. `SidebarTrigger` is unchanged and still supported.
- **`FilterBar`** (#267), with **`useFilterBarParams`**, **`readFilterBarParams`**,
  **`writeFilterBarParams`**, **`resolveFilterBarDateRange`** and the types `FilterBarFilter`,
  `FilterBarOptionsFilter`, `FilterBarDateRangeFilter`, `FilterBarNumberRangeFilter`,
  `FilterBarOption`, `FilterBarDatePreset`, `FilterBarNumberPreset`, `FilterBarValues`,
  `FilterBarValue`, `FilterBarDateRange`, `FilterBarNumberRange` and `FilterBarParam`: a row of
  filters over a list, with options, date-range and number-range filters, a search field and a
  result count, kept in the URL by the hook or, under a router, by the two helpers. It replaces
  `FilterParamsBar` (section 1). The custom date range is chosen on a `Calendar` (#268).
- **`Calendar`** (#268), with the types `CalendarProps`, `CalendarSingleProps`,
  `CalendarRangeProps`, `CalendarRange` and `CalendarMarker`: a month grid that chooses one day or
  a range, as ISO dates, with the WAI-ARIA date picker keys and words from `Intl`. Its days are
  circles, today wears a ring, `markers` puts a dot under a day and adds its label to the day's
  name, and `weekdayFormat` writes the weekdays in one letter (`narrow`, the default) or
  abbreviated (`short`). It adds no dependency.
  FilterBar's custom date range uses it in place of two native date fields; its `values` and its
  URL format do not change, and `fromLabel` and `toLabel` now name the two ends of the range for a
  screen reader.
- **A bottom sheet on `Drawer`** (#223): `DrawerContent variant="sheet"`, with
  **`DrawerSizeControl`**, **`DrawerSheetBody`** and **`DrawerSheetSection`**, and
  `drawerContentVariants`. `Drawer` now documents and passes vaul's `snapPoints`, `fadeFromIndex`,
  `activeSnapPoint`, `setActiveSnapPoint` and `snapToSequentialPoint`, and an uncontrolled sheet
  opens at its first snap point every time. In the default variant, the content gains
  `data-variant="default"` and the grip `data-slot="drawer-handle"`; nothing else changes.
- **`SortableList`**, **`SortableListItem`**, **`SortableListHandle`**, **`SortableListRemove`**,
  and the types `SortableListAnnouncement`, `SortableListChangeDetails` and
  `SortableListChangeReason`: a list the reader puts in order by dragging or with the keyboard, on
  UI SDK's `createReorder`. The item itself follows the pointer, the others spring aside, and a
  drop settles with a small overshoot; nothing springs under reduced motion. With `handle` it is
  a `grid` of rows, one tab stop, and `SortableListRemove` is a row's round ×. Steps are announced
  through the polite live region. **Experimental:** it rests on a UI SDK beta, so a minor release
  may change its parts, props or `data-slot`s
  ([CONTRIBUTING, *Experimental components*](CONTRIBUTING.md#experimental-components)).
- **`ComboboxVirtualList`**: a `ComboboxList` that renders only the options in view, for a
  collection of thousands that the reader must be able to scroll through whole. Put `virtualized`
  and a flat `items` on `Combobox`; the arrow keys still reach every match, the highlighted option
  is scrolled into view and kept rendered, and each option carries `aria-posinset` and
  `aria-setsize`. Its rows are placed by UI SDK's `createVirtualizer`. **Experimental:** it rests on
  a UI SDK beta, so a minor release may change its props or `data-slot`s
  ([CONTRIBUTING, *Experimental components*](CONTRIBUTING.md#experimental-components)). The rest
  of `Combobox` is stable and unchanged; outside a virtual list, `ComboboxItem` renders as before.
  When the reader narrows the list by typing, `limit` on `Combobox` remains the simpler answer.
- **`NumberStepper`**, **`NumberStepperInput`**, **`NumberStepperDecrement`** and
  **`NumberStepperIncrement`**: a number field with minus and plus buttons over Base UI's
  `NumberField`, drawn as an `InputGroup`. It replaces a hand-rolled stepper made of two buttons
  and a native `<input type="number">`: the step, the bounds, the clamp, press-and-hold and a
  locale-aware parse come with it. The input is a text field, not `role="spinbutton"`, and the
  buttons are not tab stops; the arrow keys step.
- **`ResizeHandle`**, and the types `ResizeHandleChangeDetails` and `ResizeHandleChangeReason`: a
  window splitter for one edge of one panel, a focusable `role="separator"` dragged or moved with
  the arrow keys, sized in pixels (`value` / `defaultValue`, `onValueChange` per frame,
  `onValueCommit` once per drag or key, `min`, `max` as a number or a function, `resetValue`).
  It replaces a hand-rolled handle; the panel, its size style and its storage stay the caller's.
  A product that exports a `ResizeHandle` of its own resolves the name clash when it upgrades,
  for example by importing this one under another name. A grip marks the line at rest. With
  `collapsible`, a round button collapses the panel to a rail and restores its size, and so does
  Enter (`collapsed` / `defaultCollapsed` / `onCollapsedChange`, `collapseLabel`, `expandLabel`);
  without it, Enter resets. There is no panel group. While a drag runs, the stylesheet keeps the
  page's cursor through a `data-resize-handle-dragging` attribute on the root element.
- **`readFilterParams`** and **`writeFilterParams`**: pure functions on `URLSearchParams` that read
  and write only the named filter ids. With a router, keep the state in the router's search params
  and pass the result to `FilterParamsBar` as `values` and `onValuesChange`:

  ```tsx
  const [searchParams, setSearchParams] = useSearchParams();
  <FilterParamsBar
    filters={filters}
    values={readFilterParams(searchParams, ids)}
    onValuesChange={(next) =>
      setSearchParams((prev) => writeFilterParams(prev, next, ids), { replace: true })
    }
  />;
  ```

  `useFilterParams` is unchanged and still writes `window.history` itself, which a router does not
  observe; it is for apps without one. It is now safe to server-render: on the server and in the
  first render of a hydrating client it returns no filters, then the address's filters right after
  hydration, so a page that renders it with `renderToString` no longer risks a hydration mismatch.
  A client-only render is unchanged and shows the address's filters from its first render. No edit
  is needed, unless a test of yours reads the filters from server-rendered markup.
- **`Badge` `variant="count"`** (#243): a number or short word that belongs to the control it
  ends. Section 2 describes what it does and which parts adapt to it.
- **`Composer`**, **`ComposerTextarea`**, **`ComposerFooter`**, **`ComposerFormatting`**,
  **`ComposerCount`**, **`ComposerSubmit`** and the type `ComposerFormat` (#242): a textarea
  composer for notes and messages, composed from `InputGroup`, `Toggle`, `Button` and
  `DropdownMenu`. Its footer never wraps: it folds by its own width (the formatting tools become a
  menu under 380px, send keeps only its icon under 300px). Optional Markdown tools behind an "Aa"
  toggle, a count (ring and `current / max`) that is always visible and speaks only near and at the
  limit, and `onSubmit`. It replaces a hand-built `InputGroup` with a block-end addon for a counter
  and a send button; nothing existing changes.
- **Progress: `type`, `label`, `stages`, `announce`** (#241), all optional. `type` draws a `bar`
  (the default), `segments` (a cell per stage) or a `circle`; `label` is a visible caption that
  names the progressbar and brings the overall percent in a header; `stages` names equal steps,
  each with its own percent; `announce` speaks stage changes and completion in a polite live
  region beside the progressbar. `indeterminateLabel` ("Preparing") and `announcementLabel`
  translate the words, and the type `ProgressAnnouncement` describes what the latter receives. New
  `data-slot`s: `progress-header`, `progress-label`, `progress-value`, `progress-track`,
  `progress-stages`, `progress-stage`, `progress-segments`, `progress-ring` and `progress-status`.
  The role **`--progress`**, with its Tailwind colour `progress`, is new as well.
- **`--ring-soft`**, with its Tailwind colour `ring-soft`, and the **`focus-ring-soft`** utility:
  the role and the recipe of the soft focus (section 1, *Two focus recipes*). Both are additive;
  `--ring` and `focus-ring` are unchanged.
- **Result announcements in `Command` and `Combobox`.** `Command` now renders a visually hidden,
  polite status region (`data-slot="command-status"`, `role="status"`) that says how many items
  match, "No results", or that results are loading. It stays empty until the reader types or a
  `CommandLoading` mounts, and it speaks once the text has held still for half a second. No call
  site needs an edit; it takes no space, and a test that counts `[aria-live]` regions or
  `role="status"` elements inside a `Command` will see one more. New: **`CommandLoading`** (cmdk's
  `Command.Loading`: mount it while asynchronous items load, and the region says so), the optional
  `Command` props `resultsLabel` (`(count: number) => string`) and `loadingLabel` (`string`) to
  translate the words, and **`ComboboxStatus`** (Base UI's `Combobox.Status`: a polite live region
  whose text you write, for an asynchronous list; it takes no space while empty).
- **Props:** `Drawer` `autoFocus`; `aria-label` and `aria-labelledby` on `ScrollArea`,
  `AttachmentGroup` and `Snippet`; `Snippet` `onCopyError`, `copyLabel`, `copiedLabel` and
  `copyFailedLabel`; `CodeBlock` `copiedLabel` and `copyFailedLabel`; `fallbackFocus` on
  `DialogContent`, `SheetContent` and `DestructiveActionModal`; `resource` on
  `DestructiveActionModal`, which draws the resource as an object before the gate; and the words a part draws, each
  defaulting to the English it had: `rowsPerPageLabel`, `pageLabel`, `ofLabel`,
  `paginationLabel`, `firstPageLabel`, `previousPageLabel`, `nextPageLabel` and `lastPageLabel`,
  which 0.6's `TablePagination` lacked and `DataTablePagination` has;
  `Sidebar` `mobileTitle` and `mobileDescription`; and `label` on `SidebarTrigger` and
  `SidebarRail`. The same for the strings that remained: `closeLabel` on `DialogContent`,
  `DialogFooter` and `SheetContent` ("Close"); `triggerLabel` and `clearLabel` on `ComboboxInput`,
  `label` on `ComboboxTrigger` ("Show options"), and `removeLabel` on `ComboboxChip`;
  `label` on `PaginationEllipsis` ("More pages"), `BreadcrumbEllipsis` ("More") and `Spinner`
  ("Loading"); `clearLabel` on `SearchInput` ("Clear search"); `errorLabel`, `learnMoreLabel` and
  `newTabLabel` on `ErrorMessage`; `copyLabel`, `languageLabel`, `sourceLabel`, `lineLabel`,
  `addedLabel` and `removedLabel` on `CodeBlock`; and on `FilterParamsBar` `filterByLabel`,
  `searchPlaceholder`, `searchLabel`, `optionsLabel`, `noMatchesLabel`, `matchCountLabel`,
  `applyLabel`, `removeLabel`, `fixedLabel`, `filterSetLabel` and `filterRemovedLabel`.
- **`Slider` `label`, `format`, `locale`, `stepLabels`, `valueText` and `showValue`** (#249,
  #297): `label` is the name written inside the slider, which is also each thumb's accessible name
  (a passed `aria-labelledby` is read after it); `format` and `locale` write the value with
  `Intl.NumberFormat`, and each thumb's `aria-valuetext`; `stepLabels` names each step ("S–L" for a
  range) and `valueText` writes a value by hand (`` (v) => `${v} px` ``), both shown and announced,
  `valueText` first; `showValue` writes the value inside the row. `step` is now documented on the
  part (it was Radix's, same default).
- **`ScrollArea` `viewportRef` and `onViewportScroll`; `AccordionTrigger` `headingLevel`.**
  `ref` and `onScroll` on `ScrollArea` still go to the root, which does not scroll, and scroll
  events do not bubble from the viewport, so use `viewportRef` (a ref to the viewport, the
  element with `scrollTop`) and `onViewportScroll` for scroll-to-bottom, infinite scroll and
  position logic. `headingLevel` (1 to 6, default 3) sets the heading that wraps a trigger, so an
  accordion under an `<h3>` can use `4` and leave no gap in the outline. Both are optional and
  change nothing for existing call sites; the accordion's heading gains
  `data-slot="accordion-header"`.
- **`fallbackFocus`** names where focus goes on close when the element that opened the dialog has
  left the page, as when confirming removes the row whose button opened it. It takes a ref, or a
  function called as the dialog closes that returns the element, and it is used only when neither
  the opener nor the trigger of the menu it sat in is still there. Optional, so no call site needs
  an edit; a site that removes its opener and moved focus itself in `onCloseAutoFocus` can keep
  doing so or pass this instead:

  ```tsx
  <DestructiveActionModal
    // …
    fallbackFocus={() => listRef.current?.querySelector("button")}
  />
  ```
- **`Snippet` `overflow="truncate-middle"`** (and `expandLabel`): each line of a
  long command is cut in the middle so its start and its end both show, and an expand button opens
  it in place with a short height animation (no animation under reduced motion). The default,
  `overflow="scroll"`, is the 0.6 behaviour. The text stays whole in the DOM and nothing scrolls, so
  the mode takes no tab stop. The expand button keeps one name and `aria-expanded` carries the
  state.
- **Agent docs in the tarball.** `docs/generated/` ships: `llms.txt`, a Markdown reference per
  component and the component manifest, for the version installed. They also resolve as
  `@robomous/ui-core/llms.txt` and `@robomous/ui-core/components.manifest.json`; both are new
  `exports` entries, and the tarball grows from 125,047 B to 448,299 B (179 files to 256).
- **Dependencies.** `@ui-sdk/core` and `@ui-sdk/react` are runtime dependencies, pinned to the same
  exact version (`0.1.0-beta.24`; a beta, so a bump is a deliberate change here). Both are ESM-only,
  like this package. Only `SortableList` imports them, and `ComboboxVirtualList` imports
  `@ui-sdk/core`'s `createVirtualizer`: a bundle that imports `Button` carries no UI SDK and no
  `SortableList`, and one that imports the rest of `Combobox` carries no UI SDK (section 4).
  `@tanstack/react-table` (`^9.3.5`, TanStack Table v9) is a runtime dependency too, for DataTable
  (next); it brings `@tanstack/table-core` and its internal store, `@tanstack/react-store` (with
  `@tanstack/store`), as transitive dependencies. Only `DataTable`'s module imports it, and
  `sideEffects` lists only CSS, so a bundle that imports no DataTable part carries none of it
  (section 4). A consumer installs nothing for it. No router, data-fetching or state library was
  added, and none will be.
- **`DataTable`**, from the main entry, with **`DataTableToolbar`**, **`DataTableFilter`**,
  **`DataTableViewOptions`**, **`DataTableColumnHeader`**, **`DataTableFrame`**,
  **`DataTableFrameHeader`**, **`DataTableFrameTitle`**, **`DataTableContent`**,
  **`DataTablePagination`**, **`DataTableSelectionCount`**, **`createDataTableColumnHelper`**,
  **`useDataTable`** and the types `DataTableColumnDef`, `DataTableColumn`, `DataTableColumnMeta`,
  `DataTableFeatures`, `DataTableInstance`, `DataTableRow`, `DataTableSortingState`,
  `DataTableColumnFiltersState`, `DataTableVisibilityState`, `DataTableRowSelectionState` and
  `DataTablePaginationState`: the system's table, on TanStack Table v9, which replaces `Table`
  (section 1). It sorts, filters, hides columns, selects rows and pages, and `sortable={false}` with
  `paginated={false}` makes it a table the reader only reads; a column's `footer` writes a summary
  row, `caption` names the table, and `DataTableFrame` seats it under a title. The checkbox column
  and the first data column stay pinned while the table scrolls sideways, and its footer sits
  outside the scroller and compacts by the table's width (container queries). DataTable's own
  state is React state, a controlled pair or a `default…` value per slice, and every callback
  receives a value; `useDataTable` hands back TanStack's table instance (`DataTableInstance`), store
  included, which with `DataTableColumnDef` is the one exception to "no dependency type in an
  exported prop" (DESIGN, *DataTable is the maintainer's exception*). A DataTable bundle (DataTable,
  DataTableContent, DataTablePagination and the column helper; esbuild 0.28.2, React external) is
  276,252 B minified, 86,585 B gzip, of which TanStack Table is 62,718 B minified and 19,382 B
  gzip.

- **`CommandHighlight`**, **`CommandFooter`** and **`commandLoadingVariants`** (#227): the parts of
  a launcher palette. `CommandHighlight`, first inside `CommandList`, is one element behind the
  selected row that slides between rows only after the arrow keys; while it is mounted the rows
  paint no selected background of their own. `CommandFooter` lists the keys the palette answers to.
  `CommandLoading` takes `variant="skeleton"` and `rows` to draw placeholder rows. `CommandDialog`
  and `DialogContent` take `animated` (default `true`); `animated={false}` drops the open and close
  animation, scrim included. Inside a `CommandDialog`, rows are 32px tall and padded 12px, and the
  dialog is `max-w-xl` from the `sm` breakpoint (it was `max-w-md`). A `CommandItem` keeps room for
  its tick only when it carries `data-checked`, so a row that is never checked no longer ends in
  14px of empty space.

## 4. How "nothing removed" is checked, and the one removal

- **Exports.** `tests/docs/public-api.test.ts` compares `src/index.ts` with
  `docs/architecture/public-api-0.6.json`, and `pnpm test:package` compares the *packed* package
  with it: every 0.6 name still exported at runtime, and every name, as the same kind (value or
  type), in the shipped `dist/index.d.ts`. The one approved removal, Table's twelve parts (section
  1), is listed by name in `APPROVED_REMOVALS` (`scripts/public-api.ts`); both checks skip those
  names and nothing else, and a test fails if one is still exported or this guide does not name it.
  Result: 277 exports in 0.6, 265 present and the 12 approved removals gone; 91 added, 356 in all
  (`node scripts/public-api.ts` prints them). Among the added: DataTable's 24; `SortableList`,
  `SortableListHandle`, `SortableListItem`, `SortableListRemove`, `SortableListAnnouncement`,
  `SortableListChangeDetails`, `SortableListChangeReason`, `NumberStepper`, `NumberStepperInput`,
  `NumberStepperDecrement`, `NumberStepperIncrement`, `ResizeHandle`, `ResizeHandleChangeDetails`,
  `ResizeHandleChangeReason`, `readFilterParams`, `writeFilterParams`, `ComboboxVirtualList`;
  FilterBar's seventeen: `FilterBar`, `useFilterBarParams`, `readFilterBarParams`,
  `writeFilterBarParams`, `resolveFilterBarDateRange` and the twelve types section 3 lists; and
  Calendar's six: `Calendar`, `CalendarProps`, `CalendarSingleProps`, `CalendarRangeProps`,
  `CalendarRange` and `CalendarMarker`. `./icons` still re-exports all of lucide-react.
- **Props.** `tests/docs/props-compat.test.ts` compares the props every part declares (name, type,
  required, default), each `cva` variant, what each part extends and the `data-slot`s it renders
  with `docs/architecture/props-0.6.json`, written from the `v0.6.0` tag. Any removed prop, narrowed
  type, newly required prop or removed variant value fails unless this file names it; a changed
  default or a dropped `data-slot` must be named too. Result: the twelve parts of `Table` removed
  (the approved removal, section 1; the test lets those twelve and nothing else break); no other
  part, prop, variant value or base type removed; no type narrowed (one widened: `Snippet` `onCopy`, section 1); none became
  required; no default changed. Added: the `Drawer`, `ScrollArea`, `AttachmentGroup` and `Snippet`
  props above, the three `data-slot`s of section 1, the four `SortableList` parts, the four
  `NumberStepper` parts, `ResizeHandle`, `ComboboxVirtualList` and the optional
  props section 3 lists.
  `node scripts/props-compat.ts --against v0.6.0` reproduces it, and also compares every prop a
  part inherits (260 components), with the same result.
- **Package.** The packed consumer compiles `./styles.css` with Tailwind 4, finds no `@/` import in
  `dist/`, keeps `sideEffects` at `["**/*.css"]`, resolves UI SDK at its pin as ESM, and builds and
  renders a Vite + React Router Data Mode app that keeps a `FilterParamsBar` in `useSearchParams`.
  The Button-only bundle is 54,762 B minified (18,158 B gzip) with esbuild 0.28.2, against 53,831 B
  (17,609 B) in 0.6, and carries no TanStack Table (nor does a Vite build of it); only
  `components/data-table.js` reaches `@tanstack/react-table` in the built graph, and a DataTable
  bundle reports TanStack Table's share (section 3). A Combobox bundle carries no UI SDK; adding `ComboboxVirtualList` to it adds
  12,239 B minified (4,968 B gzip), the virtualizer and the part.
