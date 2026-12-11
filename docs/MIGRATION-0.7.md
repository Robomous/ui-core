# Migrating to @robomous/ui-core 0.7

No export was removed or renamed, no prop type was narrowed, no prop became required and no
default variant changed: 0.6 code still type-checks, except code that reads a `FilterValues` entry
as a plain string, because a filter can now hold a list. Three things can need an edit. The
package is consumed from client components only, which 0.6 never stated; `className` on `Switch`,
`Checkbox` and `RadioGroupItem` now lands on a different element; and `FilterParamsBar` is one row
of one token per filter, whose `FilterValues` may hold a list. Several behaviours also moved
in a way a test, a script or a screen reader can notice: the keys of a vertical `Tabs`, what a
`Snippet` or `Table` scroller is called, the focus ring, how `DestructiveActionModal` blocks and
where focus goes when a Dialog or Sheet closes. Section 1 lists what can need an edit; section 2
is what changes without one; section 3 is what is new; section 4 is how the claim above is
checked.

## 1. Check these

### Client components only

The package is for client components. React Server Components are not supported in 0.7.0, and no
component has been tested on the server beyond `renderToString`: that renders, and a hydrating
client takes over. In a framework with a server-component boundary, import the package from a
module that begins with `"use client"`, or from one that a client module imports; do not render
one of its components from a server component. Server-component support is not planned for 0.7.0.

The pure helpers `readFilterParams` and `writeFilterParams` are the exception: they touch no
browser global and have no client boundary, so a loader, an action or a server module may import
them.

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

### Tabs: a vertical list uses Up and Down

`Tabs` forwards `orientation` to Radix; 0.6 only drew it. A `Tabs orientation="vertical"` now
announces `aria-orientation="vertical"` on the list and moves with ArrowUp and ArrowDown, not
ArrowLeft and ArrowRight, as the WAI-ARIA tabs pattern asks. Home and End are unchanged. A site or
a test that drove a vertical list with the horizontal arrows now uses the vertical ones. A
horizontal list is unchanged.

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
  border is about 2.5:1 on the page in light. DESIGN records the measured values.
- **The opaque focus**, on every other focusable part (Checkbox, Switch, Radio, Slider, Tabs,
  Accordion, Breadcrumb, Sidebar, Attachment, ScrollArea, Table, CodeBlock, Item, FilterParams,
  Toast): a 2px band of `--ring`, the `focus-ring` utility, `ring-2 ring-ring!`. These parts have
  no border to carry focus, so the ring alone does, at 3:1 or more.

What changes for an app:

- **`--ring` and `--sidebar-ring` are neutral-500 in the light theme**, from neutral-400. The dark
  theme already used neutral-500. An app that declares its own `--ring` or `--ring-soft` after the
  import keeps it.
- **The opaque ring's colour is `!important`.** A `className` such as
  `focus-visible:ring-primary` on one of those parts can no longer recolour the ring, and a status
  variant cannot dim it. To remove a ring on a part you own, write `focus-visible:ring-0` under
  the same variant. `Button`'s destructive variant and the `Badge` status variants lost their own
  faint `ring-destructive/20`-style rings and focus with the soft one.
- **An invalid field is red and nothing else.** An `aria-invalid` field draws its destructive
  border and no ring at rest; on focus its soft ring turns destructive
  (`aria-invalid:focus-visible:ring-destructive/30`), so a red border is never framed by a grey
  ring. `FieldLabel` no longer turns red inside an invalid `Field`: the label and the value keep
  their own colour, and only `FieldError` is red. An invalid Checkbox, Switch or Radio, which has
  no border to carry this, keeps its destructive ring at rest and the opaque ring on focus. A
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

### FilterParamsBar: one token per filter, and `FilterValues` may hold a list

The maintainer approved this redesign in the #213 review (#244). The bar is now one row that never
wraps: one token per applied filter, a "+n" chip for the tokens that do not fit (or past five),
and a Filter menu that lists the filters, then a filter's values. A filter can hold several
values with `multiple: true`.

**The type.** `FilterValues` widened from `Record<string, string | undefined>` to
`Record<string, string | string[] | undefined>`. A filter without `multiple` still holds a string,
and the bar still emits a string for it, so a call site that passes `values` through, or compares
an entry with `===`, is unchanged. What no longer type-checks is code that reads an entry as a
string, or a callback typed with the old shape:

| Before | After |
| --- | --- |
| `const site: string \| undefined = values.site;` | `const [site] = filterValueList(values.site);` |
| `useState<Record<string, string \| undefined>>()` | `useState<FilterValues>()` |
| `values.status?.toUpperCase()` | `filterValueList(values.status).map((v) => v.toUpperCase())` |

`filterValueList` reads either shape as a list. Nothing in the URL changes for a filter without
`multiple`: `readFilterParams` and `useFilterParams` read it as one string, commas included. A
`multiple` filter is named in their new last argument, `{ multiple: ["status"] }`, and is read and
written as one comma-separated parameter, `?status=running,paused`.

**The behaviour.** `FilterParamsBar.addLabel` defaults to "Filter" (it was "Add filter"); pass
`addLabel="Add filter"` to keep the old word. The "Filter by" select is gone: `filterByLabel` now
names the Filter menu's search and its list of filters, and `searchPlaceholder` is that search's
placeholder, by default "Filter by" and the first three filters' labels. The row is an APG toolbar
named "Filters": it takes one tab stop, the arrow keys move between its parts, and a token's ×
button is out of the tab order, because Delete or Backspace on the focused token does the same.
Picking a value of a single filter still closes the menu and returns focus to Filter; a
`multiple` filter keeps it open. Removing a token moves focus to its neighbour, not to Filter.
Every part renders the `data-slot`s it did (`filter-params-bar`, `filter-params-pill`,
`filter-params-suggestion`), and the bar's root is the `role="toolbar"` element. A test that
tabbed between pills, queried the "Filter by" combobox or the "Add filter" button, or read a
pill's text with `getByText` (each token is also drawn, hidden and inert, in the ruler that
measures it) queries by role instead: a token is a button named for what it shows, then every value in full
when it shortened them ("Site Monterrey DC-2", "Zone A, B: A · Inbound, B · Picking").

**Sites in this repository.** The demos `examples/catalog/src/demos/filter-params/overview.tsx`,
`url.tsx` (now a `multiple` status, read with `filterValueList`) and the new `overflow.tsx`;
`uncontrolled.tsx`, `suggestions.tsx` and `readonly.tsx` needed no edit. The tests
`tests/components/filter-params.test.tsx`, `kit.test.tsx` and `localizable-labels.test.tsx`
query the new menu and tokens by role; `tests/browser/filter-params.spec.ts` and the
FilterParams entries of `tests/browser/a11y.spec.ts` open the new menu and the "+n" list;
`tests/docs/api-extractor.test.ts` expects `Drawer` among what the file composes and the new
`FilterParamsOptions` type. `tests/package/router-spa.ts` reads and writes single values and
needed no edit. Consumer sites outside this repository were not searched; grep for
`FilterValues`, `useFilterParams`, `readFilterParams` and `"Add filter"`.

### Smaller edges

- **`ScrollArea` and `AttachmentGroup` are keyboard-scrollable and nameable.** Both take
  `aria-label` or `aria-labelledby`, which make the scroller a `region`. On `ScrollArea` the name
  now lands on the viewport, the element that takes focus; in 0.6 a name on the root sat on a
  role-less `div` and was ignored. While the container overflows and holds nothing Tab already
  reaches, it is a tab stop, so a page that counted its tab stops gains one per such container.
  `AttachmentGroup` gains a focus ring and no longer shows its edge fade while focused.
- **`Snippet` and `Table` scrollers are keyboard-scrollable and named.** While the command, or a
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
- **`FilterParamsBar`.** Besides the redesign above: focus lands in the search box when a menu
  opens. Options carry `aria-checked`; applying or removing a filter is announced. In
  `useFilterParams`, `?site=` (empty) now reads as `undefined` where it used to read as `""`. Both
  are falsy, so no token changes.

## 2. Visual and token changes, no edit needed

- **`--primary` is a charcoal** (#206): `oklch(0.25 0.009 286)` in light, in place of neutral-900,
  and `oklch(0.92 0.004 286)` in dark, in place of neutral-200. `--primary-foreground` is
  unchanged. Every part that paints the role moves with it: the default Button, a checked Checkbox,
  Switch and Radio, the Slider range, the Progress bar, the default Badge and `text-primary` links.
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
- **The destructive `Button` is solid** (#204). In 0.6 it wore the status tint, red ink on
  `/10` of itself (`/20` in dark), like the destructive `Badge`. It now wears that pair swapped:
  `bg-destructive text-destructive-foreground`, red-700 under red-50 in light and red-300 under
  red-950 in dark, with a hover that mixes the role 12% toward `foreground`. The text reads
  5.88:1 in light and 8.40:1 in dark. `--destructive-foreground` changed to make that hold: it was
  a literal in both themes, and the dark one read 2.49:1 on `--destructive`. The Badge, the
  destructive menu item, the modal band and the toasts keep the tint. No edit is needed; a
  screenshot test of a destructive button will notice. There is no tinted button variant: a
  product that needs one opens an issue rather than overriding the class.
- **Popups follow the page.** The content of `Select`, `Combobox`, `DropdownMenu` and `ContextMenu`
  (and their submenus) carried a literal `dark` class in 0.6, so on a light page they painted dark.
  They now paint on `popover` like `Popover`: light on a light page, dark on a dark one (#100). A
  screenshot test of an open menu on a light page will notice. An app that wants a dark menu adds
  `className="dark"` to the content part.
- **Drawer, SearchInput, ScrollArea, CodeBlock, FilterParamsBar and the three compact controls**
  behave as section 1 describes, and none of them changes how it looks.

## 3. New

- **`SortableList`**, **`SortableListItem`**, **`SortableListHandle`**, and the types
  `SortableListAnnouncement`, `SortableListChangeDetails` and `SortableListChangeReason`: a list
  the reader puts in order by dragging or with the keyboard, on UI SDK's `createReorder`.
  **Experimental:** it rests on a UI SDK beta, so a minor release may change its parts, props or
  `data-slot`s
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
  for example by importing this one under another name. Enter resets instead of collapsing, and
  there is no panel group. While a drag runs, the stylesheet keeps the page's cursor through a
  `data-resize-handle-dragging` attribute on the root element.
- **Filters that hold several values.** `FilterDefinition.multiple` and `FilterOption.short`
  (what a token shows for an option when it lists several), the helper **`filterValueList`**, the
  type **`FilterParamsOptions`** (`{ multiple?: readonly string[] }`, the new last argument of
  `useFilterParams` and `readFilterParams`), and on `FilterParamsBar` `resultSummary`, a result
  count announced politely once it settles. See section 1, *FilterParamsBar*.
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
  `DialogContent`, `SheetContent` and `DestructiveActionModal`; and the words a part draws, each
  defaulting to the English it had: `TablePagination` `rowsPerPageLabel`, `pageLabel`, `ofLabel`,
  `paginationLabel`, `firstPageLabel`, `previousPageLabel`, `nextPageLabel` and `lastPageLabel`;
  `Sidebar` `mobileTitle` and `mobileDescription`; and `label` on `SidebarTrigger` and
  `SidebarRail`. The same for the strings that remained: `closeLabel` on `DialogContent`,
  `DialogFooter` and `SheetContent` ("Close"); `triggerLabel` and `clearLabel` on `ComboboxInput`,
  `label` on `ComboboxTrigger` ("Show options"), and `removeLabel` on `ComboboxChip`;
  `label` on `PaginationEllipsis` ("More pages"), `BreadcrumbEllipsis` ("More") and `Spinner`
  ("Loading"); `clearLabel` on `SearchInput` ("Clear search"); `errorLabel`, `learnMoreLabel` and
  `newTabLabel` on `ErrorMessage`; `copyLabel`, `languageLabel`, `sourceLabel`, `lineLabel`,
  `addedLabel` and `removedLabel` on `CodeBlock`; and on `FilterParamsBar` `filterByLabel`,
  `searchPlaceholder`, `searchLabel`, `optionsLabel`, `noMatchesLabel`, `matchCountLabel`,
  `applyLabel`, `removeLabel`, `fixedLabel`, `filterSetLabel`, `filterRemovedLabel`, `editLabel`,
  `editHint`, `touchHint`, `moreLabel`, `hiddenLabel`, `removeAllLabel`, `clearLabel`,
  `clearedLabel`, `backLabel`, `clearFilterLabel`, `anyLabel`, `pickOneLabel` and
  `pickAnyLabel`, and a default `aria-label` ("Filters") on its toolbar.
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
- **Agent docs in the tarball.** `docs/generated/` ships: `llms.txt`, a Markdown reference per
  component and the component manifest, for the version installed. They also resolve as
  `@robomous/ui-core/llms.txt` and `@robomous/ui-core/components.manifest.json`; both are new
  `exports` entries, and the tarball grows from 125,047 B to 448,299 B (179 files to 256).
- **Dependencies.** `@ui-sdk/core` and `@ui-sdk/react` are runtime dependencies, pinned to the same
  exact version (`0.1.0-beta.24`; a beta, so a bump is a deliberate change here). Both are ESM-only,
  like this package. Only `SortableList` imports them, and `ComboboxVirtualList` imports
  `@ui-sdk/core`'s `createVirtualizer`: a bundle that imports `Button` carries no UI SDK and no
  `SortableList`, and one that imports the rest of `Combobox` carries no UI SDK (section 4). No
  router, data-fetching or state library was added, and none will be.

## 4. How "nothing removed" is checked

- **Exports.** `tests/docs/public-api.test.ts` compares `src/index.ts` with
  `docs/architecture/public-api-0.6.json`, and `pnpm test:package` compares the *packed* package
  with it: every 0.6 name still exported at runtime, and every name, as the same kind (value or
  type), in the shipped `dist/index.d.ts`. Result: 277 exports in 0.6, all present; 18 added, 295
  in all (`SortableList`, `SortableListHandle`, `SortableListItem`, `SortableListAnnouncement`,
  `SortableListChangeDetails`, `SortableListChangeReason`, `NumberStepper`,
  `NumberStepperInput`, `NumberStepperDecrement`, `NumberStepperIncrement`, `ResizeHandle`,
  `ResizeHandleChangeDetails`, `ResizeHandleChangeReason`, `readFilterParams`,
  `writeFilterParams`, `filterValueList`, `FilterParamsOptions`, `ComboboxVirtualList`). `./icons` still re-exports all of lucide-react.
- **Props.** `tests/docs/props-compat.test.ts` compares the props every part declares (name, type,
  required, default), each `cva` variant, what each part extends and the `data-slot`s it renders
  with `docs/architecture/props-0.6.json`, written from the `v0.6.0` tag. Any removed prop, narrowed
  type, newly required prop or removed variant value fails unless this file names it; a changed
  default or a dropped `data-slot` must be named too. Result: no part, prop, variant value or base
  type removed; no type narrowed (two widened: `Snippet` `onCopy` and `FilterValues`, section 1);
  none became required; one default changed, `FilterParamsBar.addLabel` (section 1). Added: the `Drawer`, `ScrollArea`, `AttachmentGroup` and `Snippet`
  props above, the three `data-slot`s of section 1, the three `SortableList` parts, the four
  `NumberStepper` parts, `ResizeHandle`, `ComboboxVirtualList` and the optional props section 3
  lists.
  `node scripts/props-compat.ts --against v0.6.0` reproduces it, and also compares every prop a
  part inherits (260 components), with the same result.
- **Package.** The packed consumer compiles `./styles.css` with Tailwind 4, finds no `@/` import in
  `dist/`, keeps `sideEffects` at `["**/*.css"]`, resolves UI SDK at its pin as ESM, and builds and
  renders a Vite + React Router Data Mode app that keeps a `FilterParamsBar` in `useSearchParams`.
  The Button-only bundle is 52,589 B minified (17,638 B gzip) with esbuild 0.28.2, against 53,831 B
  (17,609 B) in 0.6. A Combobox bundle carries no UI SDK; adding `ComboboxVirtualList` to it adds
  12,239 B minified (4,968 B gzip), the virtualizer and the part.
