# ResizeHandle

> A window splitter for one edge of one panel. A focusable separator the reader drags, or moves with the arrow keys, to set the panel's size in pixels.

```tsx
import { ResizeHandle } from "@robomous/ui-core";
import type { ResizeHandleChangeDetails, ResizeHandleChangeReason } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** WAI-ARIA Window Splitter pattern (custom)
- **Source:** `src/components/resize-handle.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A detail pane, an inspector or a console beside or below the main content, whose width or height the reader sets and the product may remember.

## When not to use

For the app's navigation, use Sidebar, which has its own rail. For a choice of a value on a scale, use Slider. A multi-pane, IDE-style layout is not what it is for, and a textarea has the native resize.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ResizeHandle` | `resize-handle`, `resize-handle-line`, `resize-handle-grip`, `resize-handle-seam`, `resize-handle-collapse` | A window splitter for one edge of one panel: a focusable `role="separator"` that the reader drags, or moves with the arrow keys, to set the panel's size in pixels. The caller owns the panel, its size style, where the size is stored and any animation; the handle owns the interaction and announces the size through `aria-valuenow` and `aria-valuetext`. It is not a panel group: there are no percentages and no nesting. A grip on the line says it moves. Enter and a double click reset to `resetValue`. With `collapsible`, a 24px button at the head of the line collapses the panel to a rail and brings it back at the size it had, and Enter does the same, as in the WAI-ARIA Window Splitter; the caller draws the rail. Size and collapse work controlled (`value`, `collapsed`) or uncontrolled (`defaultValue`, `defaultCollapsed`). A collapsible handle and its button sit in a seam (`data-slot="resize-handle-seam"`) that takes the handle's place in the layout; `className` and the other props still go to the handle, so a class that places or hides it goes on an element around it. While a drag is in progress the handle carries `data-dragging`, and the page keeps the resize cursor and selects no text. |

Also exported: `ResizeHandleChangeDetails`, `ResizeHandleChangeReason`.

## API

### ResizeHandle

Accepts everything `Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "aria-label" | "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `controls` (required) | `string` | — | The `id` of the panel this handle resizes. It becomes `aria-controls`. |
| `"aria-label"` (required) | `string` | — | The accessible name, such as "Resize details". Required: the handle has no text of its own. |
| `value` | `number` | — | The panel's size in pixels, when the parent owns it. Use with `onValueChange`. |
| `defaultValue` | `number` | — | The size in pixels the handle starts from when it owns the value. Without `value` or `defaultValue`, the handle measures the panel named by `controls` once it mounts. |
| `onValueChange` | `(value: number, details: ResizeHandleChangeDetails) => void` | — | Called with each new size: once per animation frame while dragging, and once per key press. Apply it to the panel. Writing it to the element's style directly, rather than through state, keeps a heavy panel from re-rendering on every frame. |
| `onValueCommit` | `(value: number, details: ResizeHandleChangeDetails) => void` | — | Called once when a size settles: at the end of a drag, after each key press and after a reset. Persist the size here. |
| `min` | `number` | `0` | The smallest size in pixels. It wins over a ceiling that falls below it. |
| `max` | `number \| (() => number)` | — | The largest size in pixels, or a function that returns it, read when a drag starts, on every key press, on focus and when the window resizes, so a ceiling that depends on the layout stays current. Defaults to the viewport's width (or height, for a horizontal handle). |
| `step` | `number` | `16` | How far one arrow key press moves, in pixels. |
| `largeStep` | `number` | `64` | How far an arrow key press with Shift held moves, in pixels. |
| `resetValue` | `number` | — | The size Enter and a double click go back to. Defaults to `defaultValue`; with neither, Enter and double click do nothing. |
| `side` | `"start" \| "end"` | `"end"` | Which edge of the panel the handle sits on, in the writing direction: `"start"` for a panel after the handle (a detail pane on the right in a left-to-right page), `"end"` for a panel before it. Dragging and the arrow keys move the edge the way they point, mirrored in a right-to-left page. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | `"vertical"` for an upright handle that resizes a width (Left and Right arrows), `"horizontal"` for a lying one that resizes a height (Up and Down arrows). |
| `getValueText` | `(value: number, state: { collapsed: boolean }) => string` | — | The text a screen reader reads for a size. Defaults to "N pixels", and to "Collapsed" while the panel is collapsed. |
| `disabled` | `boolean` | `false` | Stops the handle from responding to pointer and keys and takes it out of the tab order. |
| `collapsible` | `boolean` | `false` | Adds a 24px button at the head of the line that collapses the panel to a rail and brings it back at the size it had. Enter toggles it too, instead of resetting. The panel is yours: draw its rail while it is collapsed. |
| `collapsed` | `boolean` | — | Whether the panel is collapsed, when the parent owns it. Use with `onCollapsedChange`. |
| `defaultCollapsed` | `boolean` | `false` | Whether the panel starts collapsed, when the handle owns it. |
| `onCollapsedChange` | `(collapsed: boolean) => void` | — | Called when the button or Enter collapses the panel (`true`) or restores it (`false`). |
| `collapseLabel` | `string` | `"Collapse panel"` | The collapse button's name while the panel is open, such as "Collapse details". |
| `expandLabel` | `string` | `"Expand panel"` | The collapse button's name while the panel is collapsed, such as "Expand details". |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `ResizeHandle`: controlled with `collapsed`, uncontrolled with `defaultCollapsed`; `onCollapsedChange` reports changes.
- `ResizeHandle`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Tooltip`

## Guide

Demo `examples/catalog/src/demos/resize-handle/overview.tsx`:

```tsx
import { useRef, useState } from "react";
import { ResizeHandle } from "@robomous/ui-core";

const files = ["annotations.json", "frames.csv", "labels.txt", "readme.md"];

/** A detail pane beside a list. The handle sits on the pane's start edge: drag it, or focus it and use the arrows, Home, End and Enter. */
export default function Overview() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(240);

  return (
    <div ref={rowRef} className="flex h-64 w-full overflow-hidden rounded-lg border">
      <ul aria-label="Files" className="min-w-0 flex-1 overflow-auto p-5">
        {files.map((file) => (
          <li key={file} className="truncate py-1.5 font-mono text-sm">
            {file}
          </li>
        ))}
      </ul>
      <ResizeHandle
        controls="rh-overview-details"
        aria-label="Resize details"
        side="start"
        value={width}
        onValueChange={setWidth}
        min={160}
        max={() => (rowRef.current?.clientWidth ?? Infinity) - 160}
        resetValue={240}
      />
      <aside
        id="rh-overview-details"
        aria-label="Details"
        style={{ width }}
        className="flex shrink-0 flex-col gap-1 bg-muted/40 p-5"
      >
        <p className="font-medium">annotations.json</p>
        <p className="text-muted-foreground tabular-nums">This pane is {width} pixels wide.</p>
      </aside>
    </div>
  );
}
```

### Usage

```tsx
import { ResizeHandle } from "@robomous/ui-core";

export function DetailLayout() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);

  return (
    <div ref={rowRef} className="flex">
      <main className="min-w-0 flex-1">…</main>
      <ResizeHandle
        controls="details"
        aria-label="Resize details"
        side="start"
        value={width}
        onValueChange={setWidth}
        onValueCommit={(next) => savePreference("details-width", next)}
        min={320}
        max={() => (rowRef.current?.clientWidth ?? Infinity) - 460}
        resetValue={560}
      />
      <aside id="details" style={{ width }}>
        …
      </aside>
    </div>
  );
}
```

> **Note: The panel is yours**
>
> The handle owns the interaction and the announcement, nothing else. The panel, its `width` or
> `height` style, where the size is stored and any open or close animation stay with the caller.
> `controls` is the panel's `id`, and `aria-label` is required: the handle has no text of its own.

### Composition

```text
row (flex)
├── region before the handle
├── ResizeHandle              role="separator"
│   ├── line                  data-slot="resize-handle-line", aria-hidden
│   └── grip                  data-slot="resize-handle-grip", aria-hidden
└── region after the handle
```

With `collapsible`, the separator and its collapse button sit in a seam that takes no room either:

```text
seam                          data-slot="resize-handle-seam"
├── ResizeHandle              role="separator"
└── collapse button           data-slot="resize-handle-collapse", aria-expanded, aria-controls
```

`ResizeHandle` is one part with no children. Put it between the panel and its neighbour, and say
which edge of the panel it sits on with `side`: `"start"` when the panel comes after it, `"end"`
when the panel comes before it. Dragging and the arrow keys move the edge the way they point, so
the panel grows or shrinks to match, mirrored in a right-to-left page.

The handle's box is 24 pixels across the axis, the minimum target size, and takes no room in the
layout: it reaches 4 pixels over the edge before it and 20 pixels into the region after it. That
keeps the scrollbar of a scrolling region before the handle, which sits on that edge, reachable.
Give the content of the region after it 20 pixels of padding on that side (`p-5`), so the handle
covers none of it. It draws the dividing line itself, so neither panel needs a border on that edge,
and a short grip at the middle of the line, there at rest, that says the edge moves.

- **Size:** `value` or `defaultValue`, in pixels. Without either, the handle measures the panel
  named by `controls` when it mounts.
- **Callbacks:** `onValueChange(value, { reason })` once per animation frame while dragging and
  once per key press; `onValueCommit(value, { reason })` once at the end of a drag, after each key
  press and after a reset. `reason` is `"drag"`, `"keyboard"`, `"reset"` or `"cancel"` (Escape
  during a drag).
- **Range:** `min`, and `max` as a number or a function. A function is read when a drag starts, on
  every key press, on focus and when the window resizes, so a ceiling that depends on the layout
  stays current. Without `max`, the ceiling is the viewport. A ceiling below `min` gives way to it.
- **Keys:** `step` (16) and `largeStep` (64), and `resetValue` for Enter and double click, which
  defaults to `defaultValue`.
- **Axis and text:** `orientation` (`"vertical"` resizes a width, `"horizontal"` a height) and
  `getValueText(value, { collapsed })`, which defaults to "N pixels", and to "Collapsed".
- **Collapse:** `collapsible`, then `collapsed` with `onCollapsedChange(collapsed)`, or
  `defaultCollapsed`; `collapseLabel` and `expandLabel` name the button, "Collapse panel" and
  "Expand panel" by default.

### Examples

#### Persisting the width

Save the size in `onValueCommit`, which fires once per drag or key press rather than on every
frame, and read it back after the page mounts so the server and the first client render agree.

Demo `examples/catalog/src/demos/resize-handle/persist-width.tsx`:

```tsx
import { useEffect, useRef, useState } from "react";
import { ResizeHandle } from "@robomous/ui-core";

const STORAGE_KEY = "rh-demo-inspector-width";

/** The width survives a reload: read it once the page has mounted, and save it in `onValueCommit`, once per drag or key press rather than on every frame. */
export default function PersistWidth() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(280);

  // Storage is read after mounting, so the server and the first client render agree.
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(STORAGE_KEY));
      if (saved > 0) setWidth(saved);
    } catch {
      // Storage can be unavailable (a private window, blocked site data): keep the default.
    }
  }, []);

  return (
    <div ref={rowRef} className="flex h-56 w-full overflow-hidden rounded-lg border">
      <div className="min-w-0 flex-1 p-5">
        <p className="font-medium">Canvas</p>
        <p className="text-muted-foreground">Resize the inspector, then reload the page.</p>
      </div>
      <ResizeHandle
        controls="rh-persist-inspector"
        aria-label="Resize inspector"
        side="start"
        value={width}
        onValueChange={setWidth}
        onValueCommit={(next) => {
          try {
            window.localStorage.setItem(STORAGE_KEY, String(next));
          } catch {
            // Nothing to do: the width still applies for this visit.
          }
        }}
        min={200}
        max={() => (rowRef.current?.clientWidth ?? Infinity) - 200}
        resetValue={280}
      />
      <aside
        id="rh-persist-inspector"
        aria-label="Inspector"
        style={{ width }}
        className="shrink-0 bg-muted/40 p-5"
      >
        <p className="font-medium">Inspector</p>
        <p className="text-muted-foreground tabular-nums">{width} pixels</p>
      </aside>
    </div>
  );
}
```

#### A panel before the handle, and a heavy panel

With the panel first, the handle sits on its end edge: `side="end"`. This one is uncontrolled, and
`onValueChange` writes the width to the panel's style directly. A panel that is costly to render
does the same, so a drag does not re-render it on every frame; keep the size in state only from
`onValueCommit` if anything else needs it.

Demo `examples/catalog/src/demos/resize-handle/side-end.tsx`:

```tsx
import { useRef } from "react";
import { ResizeHandle } from "@robomous/ui-core";

const folders = ["Inbox", "Datasets", "Models", "Exports", "Archive"];

/** A panel before the handle: `side="end"`. Uncontrolled, and the width is written to the panel's style directly, so nothing re-renders while dragging. */
export default function SideEnd() {
  const navRef = useRef<HTMLElement>(null);

  return (
    <div className="flex h-56 w-full overflow-hidden rounded-lg border">
      <nav
        ref={navRef}
        id="rh-side-end-folders"
        aria-label="Folders"
        style={{ width: 200 }}
        className="shrink-0 overflow-auto bg-muted/40 p-3"
      >
        <ul>
          {folders.map((folder) => (
            <li key={folder} className="truncate px-2 py-1.5">
              {folder}
            </li>
          ))}
        </ul>
      </nav>
      <ResizeHandle
        controls="rh-side-end-folders"
        aria-label="Resize folders"
        side="end"
        defaultValue={200}
        onValueChange={(next) => {
          if (navRef.current) navRef.current.style.width = `${next}px`;
        }}
        min={140}
        max={360}
      />
      <div className="min-w-0 flex-1 p-5">
        <p className="font-medium">Inbox</p>
        <p className="text-muted-foreground">Drag the edge to the right to widen the folders.</p>
      </div>
    </div>
  );
}
```

#### Collapsing to a rail

`collapsible` puts a 24px button at the head of the line. It collapses the panel and brings it
back at the size it had, and Enter on the handle does the same, as in the WAI-ARIA Window Splitter.
The size is not touched: `value` keeps the width to come back to. What the collapsed panel shows
is yours: here, a rail of icon buttons that open it again. While collapsed, the handle reports the
bottom of its range with the text "Collapsed", takes no drag, no arrow and no double click, and
lets the pointer through to the rail it overlaps. Name the button after the panel with
`collapseLabel` and `expandLabel`.

The button is centred on the line, 8 pixels below its head, so it covers the top of a scrollbar in
the region before the handle; start that region's scrolling content below it, or keep its
scrollbar elsewhere. The handle and its button sit in a seam that takes the handle's place in the
layout, and `className` still styles the handle: a class that places or hides it goes on an element
around it. When the rail's own controls open the panel, as here, move focus into it, or it is lost
with the control that took it.

Demo `examples/catalog/src/demos/resize-handle/collapse.tsx`:

```tsx
import { useEffect, useRef, useState } from "react";
import { Button, ResizeHandle } from "@robomous/ui-core";
import { HistoryIcon, InfoIcon } from "@robomous/ui-core/icons";

const files = ["annotations.json", "frames.csv", "labels.txt", "readme.md"];

/** `collapsible` puts a round button at the head of the line: it collapses the details to a rail and brings them back at the width they had. Enter on the handle does the same. */
export default function Collapse() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(240);
  const [collapsed, setCollapsed] = useState(false);
  // A rail button that opens the panel leaves with the rail: focus goes to the handle instead.
  const [reopened, setReopened] = useState(false);
  useEffect(() => {
    if (!reopened) return;
    document.getElementById("rh-collapse-handle")?.focus();
    setReopened(false);
  }, [reopened]);
  const open = () => {
    setCollapsed(false);
    setReopened(true);
  };

  return (
    <div ref={rowRef} className="flex h-64 w-full overflow-hidden rounded-lg border">
      <ul aria-label="Files" className="min-w-0 flex-1 overflow-auto p-5">
        {files.map((file) => (
          <li key={file} className="truncate py-1.5 font-mono text-sm">
            {file}
          </li>
        ))}
      </ul>
      <ResizeHandle
        id="rh-collapse-handle"
        controls="rh-collapse-details"
        aria-label="Resize details"
        side="start"
        value={width}
        onValueChange={setWidth}
        min={160}
        max={() => (rowRef.current?.clientWidth ?? Infinity) - 160}
        resetValue={240}
        collapsible
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        collapseLabel="Collapse details"
        expandLabel="Expand details"
      />
      <aside
        id="rh-collapse-details"
        aria-label="Details"
        style={{ width: collapsed ? undefined : width }}
        className="flex shrink-0 flex-col gap-1 bg-muted/40 p-5 data-collapsed:w-12 data-collapsed:items-center data-collapsed:px-0"
        data-collapsed={collapsed ? "" : undefined}
      >
        {collapsed ? (
          <>
            <Button variant="ghost" size="icon" aria-label="Show file info" onClick={open}>
              <InfoIcon />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Show history" onClick={open}>
              <HistoryIcon />
            </Button>
          </>
        ) : (
          <>
            <p className="font-medium">annotations.json</p>
            <p className="text-muted-foreground tabular-nums">This pane is {width} pixels wide.</p>
          </>
        )}
      </aside>
    </div>
  );
}
```

#### Height

`orientation="horizontal"` lays the handle down to resize a height, with Up and Down. A horizontal
handle does not mirror in a right-to-left page. `getValueText` says what the number means.

Demo `examples/catalog/src/demos/resize-handle/horizontal.tsx`:

```tsx
import { useRef, useState } from "react";
import { ResizeHandle } from "@robomous/ui-core";

/** `orientation="horizontal"` resizes a height, with Up and Down. The console sits after the handle, so `side="start"`. */
export default function Horizontal() {
  const columnRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(112);

  return (
    <div ref={columnRef} className="flex h-72 w-full flex-col overflow-hidden rounded-lg border">
      <div className="min-h-0 flex-1 p-5">
        <p className="font-medium">Editor</p>
        <p className="text-muted-foreground">The console below keeps the height you give it.</p>
      </div>
      <ResizeHandle
        orientation="horizontal"
        side="start"
        controls="rh-horizontal-console"
        aria-label="Resize console"
        value={height}
        onValueChange={setHeight}
        min={64}
        max={() => (columnRef.current?.clientHeight ?? Infinity) - 64}
        resetValue={112}
        getValueText={(size) => `${size} pixels tall`}
      />
      <section
        id="rh-horizontal-console"
        aria-label="Console"
        style={{ height }}
        className="shrink-0 overflow-auto bg-muted/40 p-5 font-mono text-sm"
      >
        <p>build finished in 1.2 s</p>
      </section>
    </div>
  );
}
```

#### Disabled

A disabled handle keeps its line, takes no pointer and no focus, and is `aria-disabled`.

Demo `examples/catalog/src/demos/resize-handle/disabled.tsx`:

```tsx
import { ResizeHandle } from "@robomous/ui-core";

/** A disabled handle keeps its line but takes no pointer and no focus, and says so with `aria-disabled`. */
export default function Disabled() {
  return (
    <div className="flex h-40 w-full overflow-hidden rounded-lg border">
      <div className="min-w-0 flex-1 p-5">
        <p className="font-medium">Preview</p>
        <p className="text-muted-foreground">The layout is locked while the export runs.</p>
      </div>
      <ResizeHandle
        controls="rh-disabled-details"
        aria-label="Resize details"
        side="start"
        disabled
        defaultValue={220}
        min={160}
        max={400}
      />
      <aside
        id="rh-disabled-details"
        aria-label="Details"
        style={{ width: 220 }}
        className="shrink-0 bg-muted/40 p-5"
      >
        <p className="font-medium">Details</p>
      </aside>
    </div>
  );
}
```

### Behaviour that differs from what you might expect

- **Enter resets, unless the panel can collapse.** The APG's splitter collapses the pane on Enter.
  A handle without `collapsible` resizes a pane that never collapses, so Enter and a double click go
  back to `resetValue`, and do nothing without one. With `collapsible`, Enter collapses and
  restores, and a double click still resets.
- **The value is in pixels.** `aria-valuenow`, `aria-valuemin` and `aria-valuemax` are pixels, not
  a percentage, and `aria-valuetext` says so in words.
- **Escape during a drag puts the size back** to where the drag started, reports it with
  `reason: "cancel"` and commits nothing; a Dialog or Popover around the handle does not also close.
  Outside a drag, Escape is left alone, so the Dialog closes on it as usual.
- **Keys with Alt, Control or Meta are not claimed**, so a browser or page shortcut on an arrow
  still works with the handle focused.
- **A cancelled pointer keeps its size.** When the browser cancels the pointer (`pointercancel`),
  the drag ends where it was and is committed.
- **The page keeps the resize cursor** while a drag is in progress, and no text is selected. The
  handle marks the root element with `data-resize-handle-dragging` for that time, and the package
  stylesheet does the rest.
- **The window can shrink below the value.** The handle does not change the size on its own when
  the ceiling drops; it reports the clamped size in `aria-valuenow`, and the next key or drag moves
  from there. Cap the panel with a `max-width` if it must never overflow.

### Guidelines

**Do**

- Give the panel an `id` and pass it as `controls`, and name the handle after what it resizes.
- Compute `max` from the row, so the neighbour always keeps a readable width.
- Persist the size in `onValueCommit`, never in `onValueChange`.
- Write the size to a heavy panel's style directly, so dragging does not re-render it.

**Don't**

- Don't use it for the app's navigation; Sidebar has its own rail.
- Don't build a multi-pane, IDE-style layout from several handles; it has no panel group.
- Don't give the panel a border on the handle's edge; the handle draws the line.
- Don't put a control within 20 pixels of the handle in the region after it.

### Accessibility

The pattern is the WAI-ARIA Window Splitter: a focusable `role="separator"` with
`aria-orientation`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, an `aria-valuetext` from
`getValueText`, `aria-controls` pointing at the panel, and the name from `aria-label`. The value is
in pixels, a decision above, and Enter collapses only a `collapsible` handle. Its collapse button is
a separate tab stop after the handle: a named button with `aria-expanded` and `aria-controls`, and
a tooltip with its name.

The handle is one tab stop. Focus draws the opaque ring around the line and turns it to the ring
colour, so the change is a shape as well as a colour. Hover is quieter: after a short delay, so
that passing over it does not flash it, the line darkens a fifth of the way from the border toward
the text, and the grip darkens with it; dragging does the same at once. Under reduced motion the
transition collapses. The target is 24 pixels across, and the pointer can leave it during a drag:
the handle captures the pointer, so the drag follows it anywhere on the page.

| Key | Action |
| --- | --- |
| Arrow Left / Arrow Right | Moves a vertical handle by one step, the way the arrow points. |
| Arrow Up / Arrow Down | Moves a horizontal handle by one step. |
| Shift + Arrow | Moves by the large step. |
| Home | Gives the panel its smallest size. |
| End | Gives the panel its largest size, the ceiling read at that moment. |
| Enter | Resets the size to resetValue; with collapsible, collapses or restores the panel. |
| Escape | During a drag, puts the size back to where the drag started. |

## Related

- [Separator](separator.md): A one-pixel rule between two blocks of content or two inline items, decorative by default so a screen reader skips straight over it.
- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
- [ScrollArea](scroll-area.md): A scroll region with its own thin, themeable scrollbar. The viewport inside it is the actual scroll container, not the root element you size.
- [Slider](slider.md): A value, or a range of them, set in one row that names it, shows it and says it. Each thumb, the element a screen reader announces, carries its own name.
