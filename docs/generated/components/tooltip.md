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
| `Tooltip` | `tooltip` | — |
| `TooltipContent` | `tooltip-content` | — |
| `TooltipProvider` | `tooltip-provider` | — |
| `TooltipTrigger` | `tooltip-trigger` | — |

## API

### Tooltip

Accepts everything `React.ComponentProps<typeof TooltipPrimitive.Root>` does, plus:

No props of its own.

### TooltipContent

Accepts everything `React.ComponentProps<typeof TooltipPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sideOffset` | `number` | `0` | — |
| `className` | `string` | — | — |

### TooltipProvider

Accepts everything `React.ComponentProps<typeof TooltipPrimitive.Provider>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `delayDuration` | `number` | `0` | The duration from when the pointer enters the trigger until the tooltip gets opened. |

### TooltipTrigger

Accepts everything `React.ComponentProps<typeof TooltipPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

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
  Separator,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import {
  BoxIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ImageIcon,
  MaximizeIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@robomous/ui-core/icons";
import type { ReactNode } from "react";

function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** A frame viewer toolbar: every control is an icon, so each one gets a name on hover and focus. */
export default function Overview() {
  return (
    <TooltipProvider>
      <div className="w-full max-w-sm overflow-hidden rounded-lg border">
        <div
          role="toolbar"
          aria-label="Frame viewer"
          className="flex items-center gap-1 border-b p-1"
        >
          <Tip label="Previous frame">
            <Button variant="ghost" size="icon" aria-label="Previous frame">
              <ChevronLeftIcon />
            </Button>
          </Tip>
          <Tip label="Next frame">
            <Button variant="ghost" size="icon" aria-label="Next frame">
              <ChevronRightIcon />
            </Button>
          </Tip>
          <Separator orientation="vertical" className="mx-1 h-4" />
          <Tip label="Zoom out">
            <Button variant="ghost" size="icon" aria-label="Zoom out">
              <ZoomOutIcon />
            </Button>
          </Tip>
          <Tip label="Zoom in">
            <Button variant="ghost" size="icon" aria-label="Zoom in">
              <ZoomInIcon />
            </Button>
          </Tip>
          <Tip label="Fit to frame">
            <Button variant="ghost" size="icon" aria-label="Fit to frame">
              <MaximizeIcon />
            </Button>
          </Tip>
          <Separator orientation="vertical" className="mx-1 h-4" />
          <Tip label="Show boxes">
            <Button variant="ghost" size="icon" aria-label="Show boxes">
              <BoxIcon />
            </Button>
          </Tip>
        </div>
        <div className="flex aspect-video flex-col items-center justify-center gap-1 bg-muted text-muted-foreground">
          <ImageIcon className="size-6" />
          <span className="font-mono">frame-000184.jpg</span>
        </div>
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
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { BotIcon, HouseIcon, OctagonXIcon, PauseIcon } from "@robomous/ui-core/icons";

/** One provider above the group; each control keeps its own `aria-label` and the tooltip repeats it. */
export default function Default() {
  return (
    <TooltipProvider>
      <Item variant="outline" className="w-full max-w-md">
        <ItemMedia variant="icon">
          <BotIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <span className="font-mono">rb-07</span> Atlas
          </ItemTitle>
          <ItemDescription>Mission 0412 · 64%</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ButtonGroup aria-label="rb-07 controls">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Pause mission">
                  <PauseIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Pause mission</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Return to dock">
                  <HouseIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Return to dock</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Emergency stop">
                  <OctagonXIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Emergency stop</TooltipContent>
            </Tooltip>
          </ButtonGroup>
        </ItemActions>
      </Item>
    </TooltipProvider>
  );
}
```

#### Placement

`side` picks the edge the tooltip opens from, and the arrow and slide-in direction follow it. A
vertical tool palette opens to the `right`, away from the canvas it controls.

Demo `examples/catalog/src/demos/tooltip/side.tsx`:

```tsx
import {
  Button,
  ButtonGroup,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { BoxIcon, HandIcon, MousePointer2Icon } from "@robomous/ui-core/icons";

/** `side` picks which edge the content opens from; the arrow and slide-in direction follow. */
export default function Side() {
  return (
    <TooltipProvider>
      <div className="flex w-full max-w-sm items-start gap-3 rounded-lg border p-2">
        <ButtonGroup orientation="vertical" aria-label="Annotation tools">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Select">
                <MousePointer2Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Select</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Bounding box">
                <BoxIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Bounding box</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Pan">
                <HandIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Pan</TooltipContent>
          </Tooltip>
        </ButtonGroup>
        <div className="flex aspect-video flex-1 flex-col items-center justify-center gap-1 rounded-md bg-muted text-muted-foreground">
          <span className="font-mono">frame-000184.jpg</span>
          <span className="tabular-nums">6 boxes</span>
        </div>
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
import { CheckIcon, ImageIcon, SkipForwardIcon, XIcon } from "@robomous/ui-core/icons";

/** A Kbd inside TooltipContent restyles itself onto the dark surface: no prop to set. */
export default function WithKbd() {
  return (
    <TooltipProvider>
      <div className="flex w-full max-w-xs flex-col gap-3 rounded-lg border p-2">
        <div className="flex aspect-video flex-col items-center justify-center gap-1 rounded-md bg-muted text-muted-foreground">
          <ImageIcon className="size-6" />
          <span className="font-mono">frame-000731.jpg</span>
        </div>
        <div className="flex justify-center pb-1">
          <ButtonGroup aria-label="Review actions">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Approve">
                  <CheckIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Approve
                <Kbd>A</Kbd>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Reject">
                  <XIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Reject
                <Kbd>R</Kbd>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Skip">
                  <SkipForwardIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Skip
                <Kbd>S</Kbd>
              </TooltipContent>
            </Tooltip>
          </ButtonGroup>
        </div>
      </div>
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
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { CpuIcon, RocketIcon } from "@robomous/ui-core/icons";

/** A disabled button receives no pointer or focus events, so a focusable wrapper carries the tooltip. */
export default function Disabled() {
  return (
    <TooltipProvider>
      <Item variant="outline" className="w-full max-w-md">
        <ItemMedia variant="icon">
          <CpuIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="font-mono">detector-v3.2</ItemTitle>
          <ItemDescription className="tabular-nums">Evaluating · 62%</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                tabIndex={0}
                className="inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
              >
                <Button disabled size="sm">
                  <RocketIcon data-icon="inline-start" />
                  Deploy
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>Evaluation must finish before this model can deploy</TooltipContent>
          </Tooltip>
        </ItemActions>
      </Item>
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

const path = "s3://robomous-datasets/monterrey-dc2/pallet-detection/batch-0042/frames";

/** For text that is cut off, a slower `delayDuration` keeps the full value from flashing as the pointer passes. */
export default function Truncated() {
  return (
    <TooltipProvider delayDuration={500}>
      <div className="flex w-full max-w-xs items-baseline gap-3 rounded-lg border px-3 py-2">
        <span className="text-muted-foreground">Source</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={0} className="min-w-0 truncate font-mono outline-none">
              {path}
            </span>
          </TooltipTrigger>
          <TooltipContent className="font-mono break-all">{path}</TooltipContent>
        </Tooltip>
      </div>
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
