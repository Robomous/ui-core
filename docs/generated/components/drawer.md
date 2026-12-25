# Drawer

> A panel that slides in and can be dragged shut, built on vaul rather than Radix. `direction` picks the edge it opens from, and only the bottom drawer gets a drag handle.

```tsx
import {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  DrawerSizeControl,
  DrawerSheetBody,
  DrawerSheetSection,
  drawerContentVariants,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** vaul
- **Source:** `src/components/drawer.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

A touch-first flow needs a panel that slides in from an edge, usually the bottom where a thumb reaches, and can be dragged shut.

## When not to use

For a desktop-first screen, use Sheet or Dialog. For a long scrolling form, use Sheet.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Drawer` | — | A panel that slides in from an edge and can be dragged shut, on vaul. Opening it moves focus to the first focusable control inside the content, or to the content itself when it has none, as a Dialog and a Sheet do. vaul leaves this off; here it is on. The root renders no element: it holds the open state of the drawer and, when it has `snapPoints`, the size it is at. Renders no element; `drawer` is not in the page. |
| `DrawerPortal` | — | Moves the drawer's overlay and content to the end of the body. Renders no element; `drawer-portal` is not in the page. |
| `DrawerOverlay` | `drawer-overlay` | — |
| `DrawerTrigger` | `drawer-trigger` | — |
| `DrawerClose` | `drawer-close` | — |
| `DrawerContent` | `drawer-portal`, `drawer-content`, `drawer-handle`, `drawer-body` | — |
| `DrawerHeader` | `drawer-header` | — |
| `DrawerFooter` | `drawer-footer` | — |
| `DrawerTitle` | `drawer-title` | — |
| `DrawerDescription` | `drawer-description` | — |
| `DrawerSizeControl` | `drawer-size-control` | Moves a bottom sheet between its snap points without dragging it: one toggle per size, so a keyboard, a switch or a screen reader can resize it. Renders nothing in a drawer with no `snapPoints`. |
| `DrawerSheetBody` | `drawer-sheet-body` | The body of a bottom sheet, under its header. It scrolls only at the last snap point: below that, the sheet shows what fits and a drag on the body moves the sheet instead of the content. |
| `DrawerSheetSection` | `drawer-sheet-section` | A part of a bottom sheet's body that only a large enough size shows. Below that size it is dimmed and `inert`, so Tab never lands on a control the sheet is not showing; it lights up as the sheet settles on a size that shows it. |

Also exported: `drawerContentVariants`.

## API

### Drawer

Accepts everything `Omit< React.ComponentProps<typeof DrawerPrimitive.Root>, | "snapPoints" | "fadeFromIndex" | "activeSnapPoint" | "setActiveSnapPoint" | "snapToSequentialPoint" >` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `autoFocus` | `boolean` | `true` | Whether opening the drawer moves focus into it. Pass `false` for a drawer whose first field would raise an unwanted on-screen keyboard on a phone; focus then stays on the trigger. |
| `snapPoints` | `SnapPoint[]` | — | The sizes a bottom sheet settles at, smallest first. A number is a fraction of the window's height (`0.5`, `1`); a string is pixels (`"220px"`), measured as vaul does: from the bottom of the window as if the content filled it, so a sheet that stops short of the top shows that much less. Use with `DrawerContent variant="sheet"`. |
| `fadeFromIndex` | `number` | — | The index in `snapPoints` from which the overlay dims the page. Below it the page behind the sheet stays clear. |
| `activeSnapPoint` | `SnapPoint \| null` | — | The snap point the sheet is at, for a controlled size. Leave it out and the drawer keeps the size itself, opening at the first snap point every time. |
| `setActiveSnapPoint` | `(snapPoint: SnapPoint \| null) => void` | — | Called with the snap point the reader moved the sheet to, by drag or by `DrawerSizeControl`. |
| `snapToSequentialPoint` | `boolean` | `false` | Moves one snap point per flick, however fast, so a hard flick down from the largest size lands on the next one rather than closing the sheet. |

### DrawerPortal

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Portal>` does, plus:

No props of its own.

### DrawerOverlay

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Overlay>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerTrigger

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerClose

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Close>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerContent

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "sheet"` | `"default"` | `default` is a panel sized by its content from any edge, whose body scrolls and opts out of the drag. `sheet` is a bottom sheet for a drawer with `snapPoints`: as tall as the window less a 4rem gap, it rises to each snap point, drags from anywhere that is not scrolling, and holds `DrawerSizeControl` and `DrawerSheetBody` directly. |
| `fallbackFocus` | `React.RefObject<HTMLElement \| null> \| (() => HTMLElement \| null \| undefined)` | — | Where focus goes on close when the element that opened the drawer has left the page. A ref, or a function called at close time that returns the element. Used only then: while the opener is still there, focus goes back to it. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerTitle

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Title>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerDescription

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Description>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerSizeControl

Accepts everything `Omit<React.ComponentProps<"div">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` (required) | `string[]` | — | The name of each size, in the order of `snapPoints`: `["Peek", "Half", "Full"]`. |
| `label` | `string` | `"Size"` | The accessible name of the group of sizes. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerSheetBody

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DrawerSheetSection

Accepts everything `React.ComponentProps<"section">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `from` (required) | `number` | — | The index in `snapPoints` of the smallest size that shows this section. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Drawer`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `vaul`
- **Composes:** `ToggleGroup`
- **`asChild`:** `DrawerOverlay`, `DrawerTrigger`, `DrawerClose`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`

## Guide

Demo `examples/catalog/src/demos/drawer/overview.tsx`:

```tsx
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";

/** The default drawer: a bottom panel with a drag handle, dismissed by dragging or any DrawerClose. */
export default function Overview() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Open drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Drawer</DrawerTitle>
            <DrawerDescription>Drag the handle down, or press Close.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="outline">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
```

### Usage

```tsx
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";

export function ReportProblem() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Report a problem</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Report a problem</DrawerTitle>
          <DrawerDescription>Tell us what went wrong.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Send report</Button>
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

> **Note: Hydrate it on the client only**
>
> vaul reads the viewport to position itself and has nothing meaningful to render on the server.
> In Astro, use `client:only="react"` for any island that contains a Drawer, as every demo on this
> page does.

### Composition

```text
Drawer                        direction="bottom" by default
├─ DrawerTrigger
└─ DrawerContent              portals itself with its overlay; handle only when bottom
   ├─ DrawerHeader
   │  ├─ DrawerTitle
   │  └─ DrawerDescription
   ├─ …your body
   └─ DrawerFooter
      └─ DrawerClose
```

A bottom sheet puts its snap points on the root and its sizing parts in the content:

```text
Drawer                        snapPoints={["220px", 0.56, 1]}, fadeFromIndex, snapToSequentialPoint
└─ DrawerContent              variant="sheet": grip, no scroller of its own
   ├─ DrawerHeader
   │  ├─ DrawerTitle
   │  ├─ DrawerDescription
   │  └─ DrawerClose
   ├─ DrawerSizeControl       labels={["Peek", "Half", "Full"]}
   └─ DrawerSheetBody         scrolls only at the last snap point
      ├─ DrawerSheetSection   from={1}: inert below Half
      └─ DrawerSheetSection   from={2}: inert below Full
```

### Examples

#### A form in a bottom drawer

The default direction, and the one for phones. A drag handle sits above the content so the panel
can be pulled shut by gesture, and any `DrawerClose` dismisses it as well. Wrap the content in a
`max-w-sm` column so it stays readable when the drawer spans a wide screen.

Demo `examples/catalog/src/demos/drawer/bottom.tsx`:

```tsx
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  FieldLabel,
  Textarea,
} from "@robomous/ui-core";

/** The default direction: a drag handle sits above the content, and any DrawerClose dismisses it. */
export default function Bottom() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Report</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Report a problem</DrawerTitle>
            <DrawerDescription>Tell us what went wrong.</DrawerDescription>
          </DrawerHeader>
          <Field className="px-4">
            <FieldLabel htmlFor="drawer-bottom-notes">What happened</FieldLabel>
            <Textarea id="drawer-bottom-notes" />
          </Field>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button>Send report</Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
```

#### A picker

A choice list is a natural fit: the options land under the thumb, and wrapping each row in
`DrawerClose` means choosing also dismisses. Keep the selection in state and mark the current row
with `aria-current`.

Demo `examples/catalog/src/demos/drawer/picker.tsx`:

```tsx
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";
import { CheckIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const options = ["Option 1", "Option 2", "Option 3"];

/** On a phone a picker belongs at the thumb: each row is a DrawerClose, so choosing also dismisses. */
export default function Picker() {
  const [selected, setSelected] = useState(options[0]);

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">{selected}</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col pb-4">
          <DrawerHeader>
            <DrawerTitle>Choose an option</DrawerTitle>
            <DrawerDescription>Choosing a row closes the drawer.</DrawerDescription>
          </DrawerHeader>
          <ul className="flex flex-col gap-1 px-2">
            {options.map((option) => (
              <li key={option}>
                <DrawerClose asChild>
                  <button
                    type="button"
                    onClick={() => setSelected(option)}
                    aria-current={option === selected ? "true" : undefined}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left outline-none hover:bg-muted focus-visible:focus-ring aria-[current=true]:bg-muted/60"
                  >
                    {option}
                    {option === selected && <CheckIcon className="size-4" />}
                  </button>
                </DrawerClose>
              </li>
            ))}
          </ul>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
```

#### Directions

`direction` opens the drawer from any edge. Only `bottom` shows the drag handle; the other three are
a panel like a Sheet that can also be swiped shut toward its edge.

Demo `examples/catalog/src/demos/drawer/directions.tsx`:

```tsx
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";

const directions = ["top", "right", "bottom", "left"] as const;

/** `direction` picks the edge the drawer opens from; only the bottom direction gets a drag handle. */
export default function Directions() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {directions.map((direction) => (
        <Drawer key={direction} direction={direction}>
          <DrawerTrigger asChild>
            <Button variant="outline" className="capitalize">
              {direction}
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Drawer</DrawerTitle>
              <DrawerDescription>Opens from the {direction} edge.</DrawerDescription>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
```

#### A bottom sheet: Peek, Half, Full

`variant="sheet"` on `DrawerContent` and `snapPoints` on `Drawer` make the size a state. The sheet
rises to the first snap point; a drag on the grip, or anywhere on a body that is not scrolling,
moves it, a flick picks the next size, and a slower drag settles on the nearest one.
`snapToSequentialPoint` keeps it to one size per flick, so a hard flick down from Full lands on
Half and only a flick down from Peek closes it. `fadeFromIndex` leaves the page behind clear at
Peek and dims it from Half.

The body shows more as the sheet grows. Each `DrawerSheetSection` names the smallest size that
shows it (`from`, an index in `snapPoints`); below it the section is dimmed and `inert`, so Tab
never lands on a control the sheet is not showing. `DrawerSheetBody` scrolls only at the last size,
so below it a drag on the body moves the sheet rather than the content.

`DrawerSizeControl` gives the same sizes to the keyboard and to assistive technology, so resizing
never depends on the drag. An uncontrolled sheet opens at its first size every time; pass
`activeSnapPoint` and `setActiveSnapPoint` to own it.

The sheet stops 4rem short of the top of the window. vaul measures a pixel snap point as if the
content filled the window, so `"220px"` shows 156px of sheet; add the space the home indicator
takes on a phone (`env(safe-area-inset-bottom)`) when Peek must clear it.

Demo `examples/catalog/src/demos/drawer/bottom-sheet.tsx`:

```tsx
import {
  Badge,
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerSheetBody,
  DrawerSheetSection,
  DrawerSizeControl,
  DrawerTitle,
  Progress,
} from "@robomous/ui-core";
import { BatteryMediumIcon, CrosshairIcon, PauseIcon, XIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/**
 * Peek shows the grip, the header and the size control. A pixel snap point counts the 4rem gap
 * the sheet leaves above itself, so 220px shows 156px of sheet.
 */
const snapPoints = ["220px", 0.56, 1];

const telemetry = [
  ["Speed", "1.4 m/s"],
  ["Payload", "18 kg"],
  ["Uptime", "6 h 12 min"],
  ["Odometer", "12.8 km"],
];

const events = [
  ["09:41:12", "Picked SKU 88-201 at B-12-03"],
  ["09:40:47", "Arrived at aisle B-12"],
  ["09:39:58", "Yielded to amr-03 at crossing C4"],
  ["09:38:30", "Picked SKU 41-077 at A-07-11"],
  ["09:37:02", "Picked SKU 41-019 at A-07-02"],
  ["09:35:44", "Route recalculated: aisle A-09 blocked"],
  ["09:34:10", "Picked SKU 12-550 at A-03-08"],
  ["09:32:51", "Started pick list PL-2291"],
];

/**
 * A bottom sheet over a map: it rises to Peek, and grows to Half and Full by a drag on the grip,
 * a flick, or the size control. Each size shows more; what it cannot show is inert, and the body
 * scrolls only at Full. A flick down from Peek closes it.
 */
export default function BottomSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Show amr-07
      </Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        snapPoints={snapPoints}
        // The page behind stays clear at Peek and dims from Half.
        fadeFromIndex={1}
        // One size per flick: a hard flick down from Full lands on Half, not on closed.
        snapToSequentialPoint
      >
        <DrawerContent variant="sheet">
          <DrawerHeader className="flex-row items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <DrawerTitle className="font-mono text-base font-semibold">amr-07</DrawerTitle>
                <Badge variant="success">On mission</Badge>
              </div>
              <DrawerDescription className="truncate">
                Aisle B-12 · <span className="tabular-nums">78%</span> battery
              </DrawerDescription>
            </div>
            <DrawerClose asChild>
              <Button variant="ghost" size="icon-lg" aria-label="Close" className="-mt-1 -mr-1">
                <XIcon />
              </Button>
            </DrawerClose>
          </DrawerHeader>
          <DrawerSizeControl labels={["Peek", "Half", "Full"]} label="Sheet size" />
          <DrawerSheetBody>
            <DrawerSheetSection from={1} aria-label="Mission">
              <div className="flex flex-col gap-2 rounded-lg border p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">
                    Pick list <span className="font-mono">PL-2291</span>
                  </span>
                  <span className="text-muted-foreground tabular-nums">ETA 4 min</span>
                </div>
                <Progress value={(14 / 22) * 100} aria-label="Mission progress" />
                <p className="text-muted-foreground tabular-nums">
                  14 of 22 picks · to <span className="font-mono">Dock 3</span>
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" className="h-11 flex-col gap-0.5">
                  <PauseIcon />
                  Pause
                </Button>
                <Button variant="outline" className="h-11 flex-col gap-0.5">
                  <BatteryMediumIcon />
                  Send to dock
                </Button>
                <Button variant="outline" className="h-11 flex-col gap-0.5">
                  <CrosshairIcon />
                  Locate
                </Button>
              </div>
            </DrawerSheetSection>
            <DrawerSheetSection from={2} aria-label="Telemetry and events">
              <dl className="grid grid-cols-2 gap-2">
                {telemetry.map(([term, value]) => (
                  <div
                    key={term}
                    className="flex flex-col gap-0.5 rounded-lg bg-muted/50 px-3 py-2"
                  >
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="font-mono text-sm tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="font-medium">Events</h3>
              <ol className="flex flex-col divide-y rounded-lg border">
                {events.map(([time, text]) => (
                  <li key={time} className="flex gap-3 px-3 py-2">
                    <span className="font-mono text-muted-foreground tabular-nums">{time}</span>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
            </DrawerSheetSection>
          </DrawerSheetBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
```

#### A required choice

`dismissible={false}` disables dragging, Escape and outside clicks, for a decision the reader must
make. vaul then also ignores `DrawerClose`, so own `open` and close it from your buttons, as here.

Demo `examples/catalog/src/demos/drawer/required.tsx`:

```tsx
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";
import { useState } from "react";

/** `dismissible={false}` turns off dragging, Escape and outside clicks; own `open` and close it from the buttons. */
export default function Required() {
  const [open, setOpen] = useState(false);

  return (
    <Drawer dismissible={false} open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline">Required choice</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Choose how to continue</DrawerTitle>
            <DrawerDescription>
              Dragging, Escape and outside clicks do nothing; pick an option.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <Button onClick={() => setOpen(false)}>Continue</Button>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Go back
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
```

### Guidelines

**Do**

- Use a bottom drawer for touch-first flows where the controls should sit within thumb reach.
- Cap the content width with a `mx-auto max-w-sm` column so wide screens don't stretch it.
- Put the primary action first in `DrawerFooter`; the buttons stack and fill the width.
- Offer a visible `DrawerClose` as well as the drag, since dragging is not discoverable.
- Give a bottom sheet a `DrawerSizeControl`, and put what only a larger size shows in a `DrawerSheetSection`.

**Don't**

- Don't use a drawer on a desktop-first screen where a Sheet or Dialog fits better.
- Don't make it `dismissible={false}` without giving the reader a button that closes it.
- Don't put a long scrolling form in it; the drag gesture competes with the scroll.
- Don't render it on the server; keep it on the client.

### Accessibility

vaul builds on the Radix Dialog, so the drawer has `role="dialog"`, is labelled by `DrawerTitle`
and described by `DrawerDescription`, and traps focus. On close, focus goes back to whatever
opened the drawer, a `DrawerTrigger` or a button that set `open`; if that element has left the
page, it goes to `fallbackFocus` on `DrawerContent`. Dragging is an enhancement; every drawer needs
a button or Escape as well, and a bottom sheet needs `DrawerSizeControl` to change size without a
drag. Its sizes are a radio group: arrows move between them and Space or Enter picks one.

The content is capped at 80% of the viewport height for a drawer from the top or bottom, and what
it holds scrolls inside it. The scroller opts out of dragging (`data-vaul-no-drag`), so a swipe on
the body scrolls it and the handle is what drags the drawer.

Opening the drawer moves focus to its first focusable control, or to the content itself when it has
none, as a Dialog and a Sheet do. vaul leaves this off by default; `Drawer` turns it on. Pass
`autoFocus={false}` on `Drawer` for one whose first field would raise an unwanted on-screen
keyboard on a phone: focus then stays on the trigger, and the reader reaches the drawer with Tab.

| Key | Action |
| --- | --- |
| Enter / Space | Opens the drawer from its trigger. |
| Tab | Moves focus to the next control inside the drawer. |
| Shift+Tab | Moves focus to the previous control. |
| Escape | Closes the drawer, unless it is `dismissible={false}`. |
| Arrow keys | Move between the sizes of a bottom sheet's `DrawerSizeControl`. |
| Space / Enter | Moves the bottom sheet to the focused size. |

## Related

- [Sheet](sheet.md): A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.
- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
