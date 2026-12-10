# Popover

> A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.

```tsx
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix Popover
- **Source:** `src/components/popover.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader does a small, optional task in place, such as renaming something or changing one setting, without leaving the page.

## When not to use

For a decision that blocks the page, use Dialog. For a list of actions, use DropdownMenu. For a label or a hint, use Tooltip.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Popover` | — | The root: holds the open state of a popover. Renders no element; `popover` is not in the page. |
| `PopoverAnchor` | `popover-anchor` | — |
| `PopoverContent` | `popover-content` | — |
| `PopoverDescription` | `popover-description` | — |
| `PopoverHeader` | `popover-header` | — |
| `PopoverTitle` | `popover-title` | The heading that names the popover: an `h2` whose id the content points `aria-labelledby` at. |
| `PopoverTrigger` | `popover-trigger` | — |

## API

### Popover

Accepts everything `React.ComponentProps<typeof PopoverPrimitive.Root>` does, plus:

No props of its own.

### PopoverAnchor

Accepts everything `React.ComponentProps<typeof PopoverPrimitive.Anchor>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PopoverContent

Accepts everything `React.ComponentProps<typeof PopoverPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `"start" \| "center" \| "end"` | `"center"` | How the surface lines up with its trigger along the edge it opens from. |
| `sideOffset` | `number` | `4` | The gap, in px, between the trigger and the surface. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PopoverDescription

Accepts everything `React.ComponentProps<"p">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PopoverHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PopoverTitle

Accepts everything `React.ComponentProps<"h2">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PopoverTrigger

Accepts everything `React.ComponentProps<typeof PopoverPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Popover`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Popover`
- **`asChild`:** `PopoverAnchor`, `PopoverContent`, `PopoverTrigger`

## Guide

Demo `examples/catalog/src/demos/popover/overview.tsx`:

```tsx
import {
  Button,
  Field,
  FieldLabel,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";

/** A small task the reader starts and finishes in place; a click away or Escape closes it. */
export default function Overview() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Open popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the width of the layer.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel htmlFor="popover-overview-width">Width</FieldLabel>
          <Input id="popover-overview-width" defaultValue="100%" />
        </Field>
      </PopoverContent>
    </Popover>
  );
}
```

### Usage

```tsx
import {
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";

export function Rename() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Rename</Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Rename item</PopoverTitle>
          <PopoverDescription>Choose a new name.</PopoverDescription>
        </PopoverHeader>
        <Input defaultValue="Untitled" aria-label="Name" />
        <Button size="sm">Save</Button>
      </PopoverContent>
    </Popover>
  );
}
```

> **Note: There is no PopoverClose**
>
> Nothing inside the content closes it on its own. To close from a Save or Cancel button, keep
> `open` in state and set it to `false`. A click outside or Escape still dismisses it.

### Composition

```text
Popover
├─ PopoverTrigger
├─ PopoverAnchor              optional; positions the content against another element
└─ PopoverContent             w-72 by default; portals itself
   ├─ PopoverHeader           optional layout
   │  ├─ PopoverTitle
   │  └─ PopoverDescription
   └─ …your content
```

### Examples

#### Rename

The classic: a single field, opened from the thing it changes. `PopoverContent` is free-form beyond
the optional header, so a form drops straight in. With no `PopoverClose`, the demo owns `open` and
closes it on save.

Demo `examples/catalog/src/demos/popover/rename.tsx`:

```tsx
import {
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  toast,
} from "@robomous/ui-core";
import { useState } from "react";

/** There is no PopoverClose, so own `open`: Save and Cancel close it, and so does a click away. */
export default function Rename() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("Untitled");
  const [draft, setDraft] = useState(saved);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(saved);
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline">Rename</Button>
      </PopoverTrigger>
      <PopoverContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(draft.trim());
            setOpen(false);
            toast.success(`Renamed to ${draft.trim()}`);
          }}
        >
          <PopoverHeader>
            <PopoverTitle>Rename item</PopoverTitle>
            <PopoverDescription>Choose a new name.</PopoverDescription>
          </PopoverHeader>
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Name"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={!draft.trim()}>
              Save
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
```

#### Choosing several options

A popover stays open while the reader interacts with it, so it suits a multi-select that a menu
would close after every pick. Show the result on the trigger, here as a count, so the choice is
visible once the popover is gone.

Demo `examples/catalog/src/demos/popover/labels.tsx`:

```tsx
import {
  Button,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
import { useState } from "react";

const options = ["Option 1", "Option 2", "Option 3"];

/** A multi-select that stays open while the reader ticks several options, and shows the count on its trigger. */
export default function Labels() {
  const [selected, setSelected] = useState(["Option 1"]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <span className="tabular-nums">Options · {selected.length}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Options</PopoverTitle>
          <PopoverDescription>The popover stays open while you choose.</PopoverDescription>
        </PopoverHeader>
        <FieldGroup className="gap-2">
          {options.map((option) => (
            <Field key={option} orientation="horizontal">
              <Checkbox
                id={`popover-labels-${option}`}
                checked={selected.includes(option)}
                onCheckedChange={(checked) =>
                  setSelected((current) =>
                    checked ? [...current, option] : current.filter((item) => item !== option),
                  )
                }
              />
              <FieldLabel htmlFor={`popover-labels-${option}`} className="font-normal">
                {option}
              </FieldLabel>
            </Field>
          ))}
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
```

#### Aligned to an edge

`align` sets which edge of the trigger the content lines up with: `start`, `center` (the default)
or `end`. A trigger on the trailing edge of a card opens with `align="end"`, so the popover grows
inward. `side` and `sideOffset` work the same way.

Demo `examples/catalog/src/demos/popover/align.tsx`:

```tsx
import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";

const aligns = ["start", "center", "end"] as const;

/** `align` lines the content up with the start, center or end edge of the trigger. */
export default function Align() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {aligns.map((align) => (
        <Popover key={align}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="capitalize">
              {align}
            </Button>
          </PopoverTrigger>
          <PopoverContent align={align}>
            <PopoverHeader>
              <PopoverTitle>Align {align}</PopoverTitle>
              <PopoverDescription>Lined up with the {align} of the trigger.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
```

#### Anchored elsewhere

`PopoverAnchor` positions the content against a different element than the one that opens it. Here
the popover hangs from the label rather than the info button beside it.

Demo `examples/catalog/src/demos/popover/anchor.tsx`:

```tsx
import {
  Button,
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
import { InfoIcon } from "@robomous/ui-core/icons";

/** PopoverAnchor positions the content against a different element than the one that opens it. */
export default function Anchor() {
  return (
    <Popover>
      <div className="flex items-center gap-2">
        <PopoverAnchor asChild>
          <span className="font-medium">Anchor</span>
        </PopoverAnchor>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="More information">
            <InfoIcon />
          </Button>
        </PopoverTrigger>
      </div>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Anchored</PopoverTitle>
          <PopoverDescription>Positioned against the label, not the button.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
```

### Guidelines

**Do**

- Use a popover for a small, optional task the reader starts and finishes in place.
- Show the current value on the trigger so the setting is readable while the popover is closed.
- Align to the edge nearest the screen border with `align="end"` or `align="start"`.
- Own `open` in state when a Save or Cancel button needs to close it.

**Don't**

- Don't use a popover for a decision that blocks the page; that is a Dialog.
- Don't put a list of actions in one; a DropdownMenu has the right keyboard model.
- Don't use it for a label or a hint; a Tooltip is lighter.
- Don't nest long, scrolling content in it; a Sheet has room.

### Accessibility

The trigger carries `aria-haspopup="dialog"` and `aria-expanded`, and the content is a
`role="dialog"` surface that Radix focuses on open and returns focus from on close. Unlike a
Dialog, the page behind stays interactive.

`PopoverTitle` is an `h2`, and the content is named by it through `aria-labelledby`; a
`PopoverDescription` describes it the same way. A popover with no title needs an `aria-label` on
`PopoverContent`, or a screen reader announces an unnamed dialog.

| Key | Action |
| --- | --- |
| Enter / Space | Opens the popover from its trigger, and closes it again. |
| Tab | Moves focus through the controls inside the popover. |
| Shift+Tab | Moves focus backwards through the controls. |
| Escape | Closes the popover and returns focus to the trigger. |

## Related

- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [HoverCard](hover-card.md): A preview that appears when the pointer rests on its trigger. It is a pointer enhancement, so it must never be the only route to what it shows.
- [Tooltip](tooltip.md): A short label that appears near its trigger on hover or focus. `TooltipProvider` owns the shared `delayDuration`, which defaults to `0` here, and the content inverts with the page.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
