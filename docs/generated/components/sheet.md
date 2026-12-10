# Sheet

> A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.

```tsx
import {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix Dialog
- **Source:** `src/components/sheet.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Work needs more room than a dialog, such as details about a row the reader can still see behind it, in a panel from the edge of the screen.

## When not to use

For a short yes or no question, use Dialog. For a touch-first panel from the bottom that is dragged shut, use Drawer.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Sheet` | — | The root: holds the open state of a sheet. Renders no element; `sheet` is not in the page. |
| `SheetTrigger` | `sheet-trigger` | — |
| `SheetClose` | `sheet-close` | — |
| `SheetContent` | `sheet-content`, `sheet-close` | — |
| `SheetHeader` | `sheet-header` | — |
| `SheetFooter` | `sheet-footer` | — |
| `SheetTitle` | `sheet-title` | — |
| `SheetDescription` | `sheet-description` | — |

## API

### Sheet

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Root>` does, plus:

No props of its own.

### SheetTrigger

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SheetClose

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Close>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SheetContent

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"right"` | The edge the sheet slides in from. |
| `showCloseButton` | `boolean` | `true` | Shows the close button in the corner. |
| `closeLabel` | `string` | `"Close"` | The accessible name of the corner close button: its text is `sr-only`, the button holds only an icon. |
| `fallbackFocus` | `React.RefObject<HTMLElement \| null> \| (() => HTMLElement \| null \| undefined)` | — | Where focus goes on close when the element that opened the sheet has left the page, as when an action inside it removes the row that opened it. A ref, or a function called at close time that returns the element. Used only then: while the opener is still there, focus goes back to it. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SheetHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SheetFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SheetTitle

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Title>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SheetDescription

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Description>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Sheet`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Dialog`
- **Composes:** `Button`
- **`asChild`:** `SheetTrigger`, `SheetClose`, `SheetContent`, `SheetTitle`, `SheetDescription`

## Guide

Demo `examples/catalog/src/demos/sheet/overview.tsx`:

```tsx
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@robomous/ui-core";
import { useState } from "react";

const people = ["Alex Morgan", "Sam Rivera", "Jordan Lee"];

/** One sheet serves every row: `open` is owned, and the row that was chosen sets the title. */
export default function Overview() {
  const [open, setOpen] = useState(false);
  const [person, setPerson] = useState(people[0]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {people.map((name) => (
          <Button
            key={name}
            variant="outline"
            onClick={() => {
              setPerson(name);
              setOpen(true);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{person}</SheetTitle>
            <SheetDescription>Details for the row you chose.</SheetDescription>
          </SheetHeader>
          <SheetFooter className="flex-row justify-end border-t">
            <SheetClose asChild>
              <Button variant="outline">Close</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
```

### Usage

```tsx
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";

export function Filters() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Filters</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the results shown.</SheetDescription>
        </SheetHeader>
        <SheetFooter className="flex-row justify-end border-t">
          <SheetClose asChild>
            <Button>Apply</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
```

> **Note: The body has no padding of its own**
>
> `SheetHeader` and `SheetFooter` carry `p-6`, but whatever you put between them does not. Give
> your body `px-6` so it lines up with the header, and `flex-1 overflow-y-auto` if it can grow.

### Composition

```text
Sheet
├─ SheetTrigger
└─ SheetContent               portals itself with its overlay; side="right" by default
   ├─ SheetHeader
   │  ├─ SheetTitle
   │  └─ SheetDescription
   ├─ …your body
   ├─ SheetFooter
   │  └─ SheetClose
   └─ (corner close button)   showCloseButton, on by default
```

### Examples

#### Sides

`side` picks the edge the panel slides from. `top` and `bottom` span the full width and size to
their content; `left` and `right` run the full height at three quarters of the viewport, capped at
`sm:max-w-sm`. Right suits details about something in view, left suits navigation, the others
suit short, transient input.

Demo `examples/catalog/src/demos/sheet/sides.tsx`:

```tsx
import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";

const sides = ["top", "right", "bottom", "left"] as const;

/** `side` picks the edge the sheet slides from; right is the default. */
export default function Sides() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button variant="outline" className="capitalize">
              {side}
            </Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Sheet</SheetTitle>
              <SheetDescription>Opens from the {side} edge.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}
```

#### Filters

Use a sheet for a form that is too big for a popover but should leave the page in view behind it.
`SheetClose` on Apply dismisses it, while Reset leaves it open so the reader can start over.

Demo `examples/catalog/src/demos/sheet/filters.tsx`:

```tsx
import {
  Button,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";

/** Header and footer frame the panel; the body between them is free-form, and Apply closes it. */
export default function Filters() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Filters</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the results shown.</SheetDescription>
        </SheetHeader>
        <FieldGroup className="px-6">
          <Field>
            <FieldLabel htmlFor="sheet-filters-keyword">Keyword</FieldLabel>
            <Input id="sheet-filters-keyword" />
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="sheet-filters-archived" />
            <FieldLabel htmlFor="sheet-filters-archived" className="font-normal">
              Include archived
            </FieldLabel>
          </Field>
        </FieldGroup>
        <SheetFooter className="flex-row justify-end border-t">
          <Button variant="outline">Reset</Button>
          <SheetClose asChild>
            <Button>Apply</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
```

#### Long content

The panel is a full-height flex column, so a body with `flex-1 overflow-y-auto` scrolls on its own
between a header and footer that stay put. Reach for it when the content is a log, a list or a
long form. A sheet is capped at the viewport height and scrolls as a whole when its content is
taller, which is what a top or bottom sheet does on a short screen.

Demo `examples/catalog/src/demos/sheet/scrolling.tsx`:

```tsx
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";

const items = Array.from({ length: 40 }, (_, index) => `Item ${index + 1}`);

/** The panel is a full-height flex column, so a `flex-1 overflow-y-auto` body scrolls between a fixed header and footer. */
export default function Scrolling() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Long content</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Items</SheetTitle>
          <SheetDescription>The header and footer stay put.</SheetDescription>
        </SheetHeader>
        <ul className="flex-1 overflow-y-auto border-t px-6 py-2">
          {items.map((item) => (
            <li key={item} className="border-b border-dashed py-2 last:border-b-0">
              {item}
            </li>
          ))}
        </ul>
        <SheetFooter className="flex-row justify-end border-t">
          <SheetClose asChild>
            <Button>Done</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
```

#### Without the corner button

`showCloseButton={false}` removes the corner X when the footer already says how to leave, as with
Cancel and Export. Escape and a click on the overlay still dismiss it.

Demo `examples/catalog/src/demos/sheet/no-close-button.tsx`:

```tsx
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";

/** `showCloseButton={false}`: the footer's own buttons are the only way out besides Escape. */
export default function NoCloseButton() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Export</Button>
      </SheetTrigger>
      <SheetContent showCloseButton={false}>
        <SheetHeader>
          <SheetTitle>Export data</SheetTitle>
          <SheetDescription>Choose Cancel or Export to leave.</SheetDescription>
        </SheetHeader>
        <SheetFooter className="flex-row justify-end border-t">
          <SheetClose asChild>
            <Button variant="outline">Cancel</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button>Export</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
```

### Guidelines

**Do**

- Use `right` for details about a row or object the reader can still see behind it.
- Pair a scrolling body with a fixed `SheetFooter` so the primary action never scrolls away.
- Give every sheet a `SheetTitle`; it is the panel's accessible name.
- Close the sheet from the footer action when the work is done, with `SheetClose`.

**Don't**

- Don't use a sheet for a short yes/no question; that is a Dialog.
- Don't stack sheets or open a dialog from one for the same decision.
- Don't put the page's primary navigation in a `right` sheet; keep it on the left.
- Don't forget `px-6` on the body; unpadded content sits against the edge.

### Accessibility

It is a Radix Dialog underneath: `role="dialog"`, labelled by `SheetTitle` and described by
`SheetDescription`, with focus trapped inside and returned on close to whatever opened it: the
trigger, or the control that set `open` when there is no `SheetTrigger`. When an action in the
sheet removed that control, such as deleting the row that opened it, `fallbackFocus` on
`SheetContent` names where focus goes instead, as it does on
[Dialog](/components/dialog#accessibility).

The corner button holds only an icon, so it is named "Close" by `sr-only` text. `closeLabel` on
`SheetContent` changes that word for another language.

| Key | Action |
| --- | --- |
| Enter / Space | Opens the sheet from its trigger. |
| Tab | Moves focus to the next control, wrapping at the end. |
| Shift+Tab | Moves focus to the previous control. |
| Escape | Closes the sheet and returns focus to whatever opened it. |

## Related

- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [Drawer](drawer.md): A panel that slides in and can be dragged shut, built on vaul rather than Radix. `direction` picks the edge it opens from, and only the bottom drawer gets a drag handle.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
