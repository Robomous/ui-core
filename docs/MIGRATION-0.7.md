# Migrating to @robomous/ui-core 0.7

No export was removed or renamed, no prop type was narrowed, no prop became required and no
default variant changed: 0.6 code still type-checks. Two things can need an edit. The package is
consumed from client components only, which 0.6 never stated, and `className` on `Switch`,
`Checkbox` and `RadioGroupItem` now lands on a different element. Section 1 lists what can need
an edit; section 2 is what changes without one; section 3 is what is new; section 4 is how the
claim above is checked.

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

### Smaller edges

- **`ScrollArea` and `AttachmentGroup` are keyboard-scrollable and nameable.** Both take
  `aria-label` or `aria-labelledby`, which make the scroller a `region`. On `ScrollArea` the name
  now lands on the viewport, the element that takes focus; in 0.6 a name on the root sat on a
  role-less `div` and was ignored. While the container overflows and holds nothing Tab already
  reaches, it is a tab stop, so a page that counted its tab stops gains one per such container.
  `AttachmentGroup` gains a focus ring and no longer shows its edge fade while focused.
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
- **`FilterParamsBar`.** Focus lands in the search box when the popover opens and after another
  filter is picked, not on the "Filter by" select, where a letter changed the filter. Options
  carry `aria-checked`; applying or removing a filter is announced; Enter on a filter in the
  picker no longer also applies an option of the previous filter; the pressed Remove or
  suggestion button hands focus to Add filter instead of dropping it to `body`. In
  `useFilterParams`, `?site=` (empty) now reads as `undefined` where it used to read as `""`. Both
  are falsy, so no pill changes.

## 2. Visual and token changes, no edit needed

- **`--muted-foreground`, light theme only: neutral-600** (`#525252`), a full palette step darker
  than 0.6's neutral-500 (`#737373`). Muted text on muted surfaces moves from about 4.3:1 to about
  7:1, clearing WCAG 1.4.3. `text-muted-foreground`, `placeholder:text-muted-foreground` and every
  component that uses the role are darker; a screenshot test with a tight tolerance will notice.
  An app that wants the old grey declares `--muted-foreground` itself after the import.
- **`--destructive`: red-700 in light**, in place of the literal `#e60000`. Destructive ink on its
  own tint moves from 4.03:1 to 5.33:1. **In dark it is red-300**, in place of red-400
  (`oklch(0.704 0.191 22.216)`): a lighter, softer red, the step `success`, `warning` and `info`
  already take. The destructive hover is lighter in both themes (`/15` in light, `/25` in dark;
  it was `/20` and `/30`), so the hovered Button and Badge link read at least 4.5:1. An app that
  wants the old values declares `--destructive` itself after the import. `muted-foreground` is
  unchanged in dark.
- **Drawer, SearchInput, ScrollArea, CodeBlock, FilterParamsBar and the three compact controls**
  behave as section 1 describes, and none of them changes how it looks.

## 3. New

- **`SortableList`**, **`SortableListItem`**, **`SortableListHandle`**, and the types
  `SortableListAnnouncement`, `SortableListChangeDetails` and `SortableListChangeReason`: a list
  the reader puts in order by dragging or with the keyboard, on UI SDK's `createReorder`.
  **Experimental:** it rests on a UI SDK beta, so a minor release may change its parts, props or
  `data-slot`s
  ([CONTRIBUTING, *Experimental components*](CONTRIBUTING.md#experimental-components)).
- **`NumberStepper`**, **`NumberStepperInput`**, **`NumberStepperDecrement`** and
  **`NumberStepperIncrement`**: a number field with minus and plus buttons over Base UI's
  `NumberField`, drawn as an `InputGroup`. It replaces a hand-rolled stepper made of two buttons
  and a native `<input type="number">`: the step, the bounds, the clamp, press-and-hold and a
  locale-aware parse come with it. The input is a text field, not `role="spinbutton"`, and the
  buttons are not tab stops; the arrow keys step.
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
- **Props:** `Drawer` `autoFocus`, and `aria-label` and `aria-labelledby` on `ScrollArea` and
  `AttachmentGroup`.
- **Agent docs in the tarball.** `docs/generated/` ships: `llms.txt`, a Markdown reference per
  component and the component manifest, for the version installed. They also resolve as
  `@robomous/ui-core/llms.txt` and `@robomous/ui-core/components.manifest.json`; both are new
  `exports` entries, and the tarball grows from about 125 KB to about 370 KB.
- **Dependencies.** `@ui-sdk/core` and `@ui-sdk/react` are runtime dependencies, pinned to the same
  exact version (`0.1.0-beta.24`; a beta, so a bump is a deliberate change here). Both are ESM-only,
  like this package. Only `SortableList` imports them: a bundle that imports `Button` carries no
  UI SDK and no `SortableList` (section 4). No router, data-fetching or state library was added,
  and none will be.

## 4. How "nothing removed" is checked

- **Exports.** `tests/docs/public-api.test.ts` compares `src/index.ts` with
  `docs/architecture/public-api-0.6.json`, and `pnpm test:package` compares the *packed* package
  with it: every 0.6 name still exported at runtime, and every name, as the same kind (value or
  type), in the shipped `dist/index.d.ts`. Result: 277 exports in 0.6, all present; 8 added
  (`SortableList`, `SortableListHandle`, `SortableListItem`, `SortableListAnnouncement`,
  `SortableListChangeDetails`, `SortableListChangeReason`, `readFilterParams`,
  `writeFilterParams`). `./icons` still re-exports all of lucide-react.
- **Props.** `tests/docs/props-compat.test.ts` compares the props every part declares (name, type,
  required, default), each `cva` variant, what each part extends and the `data-slot`s it renders
  with `docs/architecture/props-0.6.json`, written from the `v0.6.0` tag. Any removed prop, narrowed
  type, newly required prop or removed variant value fails unless this file names it; a changed
  default or a dropped `data-slot` must be named too. Result: no part, prop, variant value or base
  type removed; no type narrowed; none became required; no default changed. Added: the `Drawer` and
  `aria-label` props above, the three `data-slot`s of section 1 and the three `SortableList` parts.
  `node scripts/props-compat.ts --against v0.6.0` reproduces it, and also compares every prop a
  part inherits (260 components), with the same result.
- **Package.** The packed consumer compiles `./styles.css` with Tailwind 4, finds no `@/` import in
  `dist/`, keeps `sideEffects` at `["**/*.css"]`, resolves UI SDK at its pin as ESM, and builds and
  renders a Vite + React Router Data Mode app that keeps a `FilterParamsBar` in `useSearchParams`.
  The Button-only bundle is 52,721 B minified (17,659 B gzip) with esbuild 0.28.2, against 53,831 B
  (17,609 B) in 0.6.
