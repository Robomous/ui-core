# Tooltip

> A short label that appears near its trigger on hover or focus. `TooltipProvider` owns the shared `delayDuration`, which defaults to `0` here, and the content inverts with the page.

```tsx
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix Tooltip
- **Source:** `src/components/tooltip.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

An icon-only control or an abbreviation needs a few words of label on hover or focus.

## When not to use

For links, buttons or other interactive content, use Popover. For a richer preview on hover, use HoverCard.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Tooltip` | — | The root: holds the open state of a tooltip. Renders no element; `tooltip` is not in the page. |
| `TooltipContent` | `tooltip-content` | — |
| `TooltipProvider` | — | Shares the open delay between the tooltips below it. Renders no element; `tooltip-provider` is not in the page. |
| `TooltipTrigger` | `tooltip-trigger` | — |

## API

### Tooltip

Accepts everything `React.ComponentProps<typeof TooltipPrimitive.Root>` does, plus:

No props of its own.

### TooltipContent

Accepts everything `React.ComponentProps<typeof TooltipPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sideOffset` | `number` | `0` | The gap, in px, between the trigger and the surface. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TooltipProvider

Accepts everything `React.ComponentProps<typeof TooltipPrimitive.Provider>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `delayDuration` | `number` | `0` | The duration from when the pointer enters the trigger until the tooltip gets opened. |

### TooltipTrigger

Accepts everything `React.ComponentProps<typeof TooltipPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Tooltip`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Tooltip`
- **`asChild`:** `TooltipContent`, `TooltipTrigger`

## Guide

Demo `examples/catalog/src/demos/tooltip/overview.tsx`:

```tsx
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@robomous/ui-core/icons";

const tools = [
  { label: "Bold", icon: BoldIcon },
  { label: "Italic", icon: ItalicIcon },
  { label: "Underline", icon: UnderlineIcon },
];

/** Every control is an icon, so each one gets a name on hover and on keyboard focus. */
export default function Overview() {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-1">
        {tools.map(({ label, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={label}>
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
```

### Usage

```tsx
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@robomous/ui-core";
import { ZoomInIcon } from "@robomous/ui-core/icons";

export function ZoomControl() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Zoom in">
            <ZoomInIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Zoom in</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
```

> **Note: A tooltip describes; it does not name**
>
> The tooltip is announced as the trigger's description. An icon-only button still needs its own
> `aria-label`, and anything the reader must know to proceed belongs in the page, not in a tooltip.

### Composition

```text
TooltipProvider                shared delayDuration, 0 by default; mount once near the root
└─ Tooltip
   ├─ TooltipTrigger
   └─ TooltipContent           inverted surface with an arrow; a Kbd inside restyles itself
```

### Examples

#### Naming icon buttons

The most common use. Wrap the group in one `TooltipProvider`, give each button its `aria-label`
and repeat it as the tooltip text. Because `delayDuration` is `0`, moving along the row shows
each name at once.

Demo `examples/catalog/src/demos/tooltip/default.tsx`:

```tsx
import {
  Button,
  ButtonGroup,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { PencilIcon, PlusIcon, Trash2Icon } from "@robomous/ui-core/icons";

const actions = [
  { label: "Add", icon: PlusIcon },
  { label: "Edit", icon: PencilIcon },
  { label: "Delete", icon: Trash2Icon },
];

/** One provider above the group; each control keeps its own `aria-label` and the tooltip repeats it. */
export default function Default() {
  return (
    <TooltipProvider>
      <ButtonGroup aria-label="Actions">
        {actions.map(({ label, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label={label}>
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </ButtonGroup>
    </TooltipProvider>
  );
}
```

#### Placement

`side` picks the edge the tooltip opens from, and the arrow and slide-in direction follow it. A
vertical tool palette opens to the `right`, away from the content it controls.

Demo `examples/catalog/src/demos/tooltip/side.tsx`:

```tsx
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";

const sides = ["top", "right", "bottom", "left"] as const;

/** `side` picks which edge the content opens from; the arrow and slide-in direction follow. */
export default function Side() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-2">
        {sides.map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger asChild>
              <Button variant="outline" className="capitalize">
                {side}
              </Button>
            </TooltipTrigger>
            <TooltipContent side={side}>Opens on the {side}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
```

#### Keyboard shortcuts

Put a `Kbd` after the label to teach the shortcut where the reader is already looking. It
restyles itself onto the tooltip's surface, so there is nothing to configure.

Demo `examples/catalog/src/demos/tooltip/with-kbd.tsx`:

```tsx
import {
  Button,
  ButtonGroup,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { RedoIcon, SaveIcon, UndoIcon } from "@robomous/ui-core/icons";

const actions = [
  { label: "Save", keys: "⌘S", icon: SaveIcon },
  { label: "Undo", keys: "⌘Z", icon: UndoIcon },
  { label: "Redo", keys: "⇧⌘Z", icon: RedoIcon },
];

/** A Kbd inside TooltipContent restyles itself onto the dark surface: no prop to set. */
export default function WithKbd() {
  return (
    <TooltipProvider>
      <ButtonGroup aria-label="Shortcuts">
        {actions.map(({ label, keys, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label={label}>
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {label}
              <Kbd>{keys}</Kbd>
            </TooltipContent>
          </Tooltip>
        ))}
      </ButtonGroup>
    </TooltipProvider>
  );
}
```

#### Explaining a disabled button

A disabled button fires no pointer or focus events, so a tooltip on it never opens. Wrap it in a
focusable element and put the trigger on the wrapper, so the reader learns why the action is
unavailable.

Demo `examples/catalog/src/demos/tooltip/disabled.tsx`:

```tsx
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";

/** A disabled button receives no pointer or focus events, so a focusable wrapper carries the tooltip. */
export default function Disabled() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            className="inline-flex rounded-md outline-none focus-visible:focus-ring"
          >
            <Button disabled>Submit</Button>
          </span>
        </TooltipTrigger>
        <TooltipContent>Complete the form to submit</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
```

#### Truncated text

A tooltip can reveal the full value behind an ellipsis. Raise `delayDuration` on the provider for
this, so a pointer crossing text does not make tooltips flash, and give the trigger `tabIndex={0}`
so keyboard users can reach it.

Demo `examples/catalog/src/demos/tooltip/truncated.tsx`:

```tsx
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@robomous/ui-core";

const text = "A long value that does not fit on one line and is cut off with an ellipsis";

/** For text that is cut off, a slower `delayDuration` keeps the full value from flashing as the pointer passes. */
export default function Truncated() {
  return (
    <TooltipProvider delayDuration={500}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={0} className="block w-48 truncate outline-none focus-visible:focus-ring">
            {text}
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
```

### Guidelines

**Do**

- Keep it to a few words; a tooltip is a label, not a paragraph.
- Pair an icon-only button's `aria-label` with the same text in the tooltip.
- Add a `Kbd` when the action has a shortcut worth learning.
- Wrap a disabled control in a focusable element so the reason can be shown.

**Don't**

- Don't put links, buttons or any interactive content inside; use a Popover.
- Don't hide required information in one; touch users never see it.
- Don't repeat a visible label; a button that already says "Save" needs no tooltip.
- Don't nest multiple `TooltipProvider` components unless you need a different delay.

### Accessibility

Radix links the content to the trigger through `aria-describedby` and renders it with
`role="tooltip"`. It opens on hover and on keyboard focus, and it stays open while the pointer
moves onto its content.

| Key | Action |
| --- | --- |
| Tab | Focuses the trigger and shows the tooltip. |
| Shift+Tab | Moves focus away and hides the tooltip. |
| Escape | Dismisses the tooltip while the trigger keeps focus. |

## Related

- [HoverCard](hover-card.md): A preview that appears when the pointer rests on its trigger. It is a pointer enhancement, so it must never be the only route to what it shows.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
- [Kbd](kbd.md): A real `<kbd>` for a single keystroke, with `KbdGroup` holding several keys together as one chord.
