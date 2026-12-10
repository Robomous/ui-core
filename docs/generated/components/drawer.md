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
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** vaul
- **Source:** `src/components/drawer.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A touch-first flow needs a panel that slides in from an edge, usually the bottom where a thumb reaches, and can be dragged shut.

## When not to use

For a desktop-first screen, use Sheet or Dialog. For a long scrolling form, use Sheet.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Drawer` | — | A panel that slides in from an edge and can be dragged shut, on vaul. Opening it moves focus to the first focusable control inside the content, or to the content itself when it has none, as a Dialog and a Sheet do. vaul leaves this off; here it is on. The root renders no element: it holds the open state of the drawer. Renders no element; `drawer` is not in the page. |
| `DrawerPortal` | — | Moves the drawer's overlay and content to the end of the body. Renders no element; `drawer-portal` is not in the page. |
| `DrawerOverlay` | `drawer-overlay` | — |
| `DrawerTrigger` | `drawer-trigger` | — |
| `DrawerClose` | `drawer-close` | — |
| `DrawerContent` | `drawer-portal`, `drawer-content`, `drawer-body` | — |
| `DrawerHeader` | `drawer-header` | — |
| `DrawerFooter` | `drawer-footer` | — |
| `DrawerTitle` | `drawer-title` | — |
| `DrawerDescription` | `drawer-description` | — |

## API

### Drawer

Accepts everything `React.ComponentProps<typeof DrawerPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `autoFocus` | `boolean` | `true` | Whether opening the drawer moves focus into it. Pass `false` for a drawer whose first field would raise an unwanted on-screen keyboard on a phone; focus then stays on the trigger. |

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

## Variants

None.

## State

- `Drawer`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `vaul`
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

**Don't**

- Don't use a drawer on a desktop-first screen where a Sheet or Dialog fits better.
- Don't make it `dismissible={false}` without giving the reader a button that closes it.
- Don't put a long scrolling form in it; the drag gesture competes with the scroll.
- Don't render it on the server; keep it on the client.

### Accessibility

vaul builds on the Radix Dialog, so the drawer has `role="dialog"`, is labelled by `DrawerTitle`
and described by `DrawerDescription`, traps focus and restores it on close. Dragging is an
enhancement; every drawer needs a button or Escape as well.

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

## Related

- [Sheet](sheet.md): A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.
- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
