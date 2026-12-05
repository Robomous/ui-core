# ContextMenu

> A menu that opens on right-click or long-press over an area, with the same items as DropdownMenu. Neither surface plays an exit animation, so the next right-click always lands.

```tsx
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix ContextMenu
- **Source:** `src/components/context-menu.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader right-clicks or long-presses an object, such as a row, to reach actions on it as a shortcut, and the same actions are also on a visible control.

## When not to use

For a menu opened from a button, use DropdownMenu. For a form or long content, use Popover.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ContextMenu` | `context-menu` | — |
| `ContextMenuTrigger` | `context-menu-trigger` | — |
| `ContextMenuContent` | `context-menu-content` | — |
| `ContextMenuItem` | `context-menu-item` | — |
| `ContextMenuCheckboxItem` | `context-menu-checkbox-item` | — |
| `ContextMenuRadioItem` | `context-menu-radio-item` | — |
| `ContextMenuLabel` | `context-menu-label` | — |
| `ContextMenuSeparator` | `context-menu-separator` | — |
| `ContextMenuShortcut` | `context-menu-shortcut` | — |
| `ContextMenuGroup` | `context-menu-group` | — |
| `ContextMenuPortal` | `context-menu-portal` | — |
| `ContextMenuSub` | `context-menu-sub` | — |
| `ContextMenuSubContent` | `context-menu-sub-content` | — |
| `ContextMenuSubTrigger` | `context-menu-sub-trigger` | — |
| `ContextMenuRadioGroup` | `context-menu-radio-group` | — |

## API

### ContextMenu

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Root>` does, plus:

No props of its own.

### ContextMenuTrigger

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ContextMenuContent

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | — | — |
| `className` | `string` | — | — |

### ContextMenuItem

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `variant` | `"default" \| "destructive"` | `"default"` | — |
| `className` | `string` | — | — |

### ContextMenuCheckboxItem

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `className` | `string` | — | — |

### ContextMenuRadioItem

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.RadioItem>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `className` | `string` | — | — |

### ContextMenuLabel

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Label>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `className` | `string` | — | — |

### ContextMenuSeparator

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ContextMenuShortcut

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ContextMenuGroup

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Group>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ContextMenuPortal

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Portal>` does, plus:

No props of its own.

### ContextMenuSub

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Sub>` does, plus:

No props of its own.

### ContextMenuSubContent

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.SubContent>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ContextMenuSubTrigger

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.SubTrigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `className` | `string` | — | — |

### ContextMenuRadioGroup

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.RadioGroup>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `ContextMenu`: controlled with `open`; `onOpenChange` reports changes.
- `ContextMenuCheckboxItem`: controlled with `checked`, uncontrolled with `defaultChecked`; `onCheckedChange` reports changes.
- `ContextMenuSub`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.
- `ContextMenuRadioGroup`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/ContextMenu`
- **`asChild`:** `ContextMenuTrigger`, `ContextMenuContent`, `ContextMenuItem`, `ContextMenuCheckboxItem`, `ContextMenuRadioItem`, `ContextMenuLabel`, `ContextMenuSeparator`, `ContextMenuGroup`, `ContextMenuSubContent`, `ContextMenuSubTrigger`, `ContextMenuRadioGroup`

## Guide

Demo `examples/catalog/src/demos/context-menu/overview.tsx`:

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  toast,
} from "@robomous/ui-core";
import { CopyIcon, EyeIcon, ImageIcon, SendIcon, Trash2Icon } from "@robomous/ui-core/icons";

const frames = [
  { name: "frame-000184.jpg", detail: "dock-cam-02 · 6 boxes" },
  { name: "frame-000185.jpg", detail: "dock-cam-02 · 4 boxes" },
  { name: "frame-000731.jpg", detail: "aisle-cam-14 · 11 boxes" },
];

/** A review queue where every row carries its own menu: right-click it, or long-press on touch. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p className="text-muted-foreground">Right-click a frame for its actions.</p>
      <ItemGroup className="gap-2">
        {frames.map((frame) => (
          <ContextMenu key={frame.name}>
            <ContextMenuTrigger asChild>
              <Item variant="outline" size="sm">
                <ItemMedia variant="icon">
                  <ImageIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle className="font-mono">{frame.name}</ItemTitle>
                  <ItemDescription>{frame.detail}</ItemDescription>
                </ItemContent>
              </Item>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-52">
              <ContextMenuGroup>
                <ContextMenuItem>
                  <EyeIcon />
                  Open
                </ContextMenuItem>
                <ContextMenuItem onSelect={() => toast(`Copied link to ${frame.name}`)}>
                  <CopyIcon />
                  Copy link
                  <ContextMenuShortcut>⌘C</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem>
                  <SendIcon />
                  Send to review
                </ContextMenuItem>
              </ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuItem variant="destructive">
                <Trash2Icon />
                Delete frame
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        ))}
      </ItemGroup>
    </div>
  );
}
```

### Usage

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@robomous/ui-core";

export function FrameTile() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="rounded-lg border p-6">frame-000184.jpg</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Copy link</ContextMenuItem>
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
```

> **Warning: Mirror every action elsewhere**
>
> Nothing signals that a right-click menu exists, and not every reader can open one. Anything it
> offers should also be reachable from a visible control, such as a row's action menu.

### Composition

```text
ContextMenu
├─ ContextMenuTrigger           the area itself, not a button; select-none
└─ ContextMenuContent           portals itself; opens at the pointer
   ├─ ContextMenuLabel
   ├─ ContextMenuGroup
   │  └─ ContextMenuItem
   │     └─ ContextMenuShortcut
   ├─ ContextMenuCheckboxItem
   ├─ ContextMenuRadioGroup
   │  └─ ContextMenuRadioItem
   ├─ ContextMenuSeparator
   └─ ContextMenuSub
      ├─ ContextMenuSubTrigger
      └─ ContextMenuSubContent
         └─ ContextMenuItem
```

### Examples

#### A tile

The trigger is whatever area should answer a right-click, so it wraps real content rather than a
button. A label names the object, a group holds the common actions with their shortcuts, and the
destructive one comes last behind a separator.

Demo `examples/catalog/src/demos/context-menu/basic.tsx`:

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@robomous/ui-core";
import { CopyIcon, DownloadIcon, ImageIcon, Trash2Icon } from "@robomous/ui-core/icons";

/** The trigger is the area itself, not a button: right-click the tile and the menu opens at the pointer. */
export default function Basic() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ContextMenu>
        <ContextMenuTrigger className="flex flex-col gap-2 rounded-lg border p-2 select-none">
          <div className="flex aspect-video items-center justify-center rounded-md bg-muted text-muted-foreground">
            <ImageIcon className="size-6" />
          </div>
          <div className="flex items-center justify-between px-0.5 text-xs">
            <span className="font-mono">frame-000184.jpg</span>
            <span className="text-muted-foreground tabular-nums">412 KB</span>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuLabel>frame-000184.jpg</ContextMenuLabel>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuItem>
              <CopyIcon />
              Copy link
              <ContextMenuShortcut>⌘C</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>
              <DownloadIcon />
              Download
              <ContextMenuShortcut>⌘S</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">
            <Trash2Icon />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <span className="text-center text-muted-foreground">Right-click the frame</span>
    </div>
  );
}
```

#### At the pointer

When the action depends on where the reader clicked, record the position in the trigger's own
`onContextMenu` and read it back from the item. Radix still opens the menu; your handler only
runs first.

Demo `examples/catalog/src/demos/context-menu/canvas.tsx`:

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@robomous/ui-core";
import { BoxIcon, EraserIcon } from "@robomous/ui-core/icons";
import { useRef, useState } from "react";

/** The menu opens where the pointer was, so the trigger records that point first and the item reads it back. */
export default function Canvas() {
  const [boxes, setBoxes] = useState<{ id: number; x: number; y: number }[]>([]);
  const point = useRef({ x: 0, y: 0 });

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <ContextMenu>
        <ContextMenuTrigger
          className="relative aspect-video overflow-hidden rounded-lg border bg-muted"
          onContextMenu={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            point.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
          }}
        >
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-muted-foreground">
            Right-click to annotate
          </span>
          {boxes.map((box) => (
            <span
              key={box.id}
              className="pointer-events-none absolute size-12 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-primary bg-primary/10"
              style={{ left: box.x, top: box.y }}
            />
          ))}
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuItem
            onSelect={() =>
              setBoxes((current) => [
                ...current,
                { id: (current.at(-1)?.id ?? 0) + 1, ...point.current },
              ])
            }
          >
            <BoxIcon />
            Add bounding box here
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem disabled={boxes.length === 0} onSelect={() => setBoxes([])}>
            <EraserIcon />
            Clear all boxes
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <span className="text-muted-foreground tabular-nums">{boxes.length} boxes on this frame</span>
    </div>
  );
}
```

#### View options

Checkbox items suit toggles for how something is shown. Checked, unchecked and indeterminate sit on
the same axis as `DropdownMenuCheckboxItem`: the dash says an overlay is on for some zones, not
all of them.

Demo `examples/catalog/src/demos/context-menu/checkbox-items.tsx`:

```tsx
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@robomous/ui-core";
import { VideoIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** Checkbox items for view options; indeterminate says an overlay is on for some zones, not all. */
export default function CheckboxItems() {
  const [timestamp, setTimestamp] = useState(true);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ContextMenu>
        <ContextMenuTrigger className="flex flex-col gap-2 rounded-lg border p-2 select-none">
          <div className="flex aspect-video items-center justify-center rounded-md bg-muted text-muted-foreground">
            <VideoIcon className="size-6" />
          </div>
          <div className="flex items-center justify-between px-0.5 text-xs">
            <span className="font-mono">dock-cam-02</span>
            <span className="text-muted-foreground">Monterrey DC-2</span>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-60">
          <ContextMenuLabel>Feed overlays</ContextMenuLabel>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem checked={timestamp} onCheckedChange={setTimestamp}>
            Show timestamp
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked="indeterminate">
            Show zone overlays (2 of 3 zones)
          </ContextMenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
      <span className="text-center text-muted-foreground">Right-click the feed</span>
    </div>
  );
}
```

#### Submenu

A submenu can hold its own radio group, so a destination is chosen without leaving the card the
menu opened from. It opens on hover or the right arrow, and shares the parent's rule of no exit
animation.

Demo `examples/catalog/src/demos/context-menu/submenu.tsx`:

```tsx
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@robomous/ui-core";
import { BotIcon, MapPinIcon, PencilIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A submenu holding a radio group: one zone, chosen without leaving the card the menu opened from. */
export default function Submenu() {
  const [destination, setDestination] = useState("dock-b");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ContextMenu>
        <ContextMenuTrigger className="flex flex-col gap-2 rounded-lg border p-2 select-none">
          <div className="flex aspect-video items-center justify-center rounded-md bg-muted text-muted-foreground">
            <BotIcon className="size-6" />
          </div>
          <div className="flex items-center justify-between px-0.5 text-xs">
            <span className="font-mono">rb-12</span>
            <span className="text-muted-foreground">Nova · Dock B</span>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuItem>
            <PencilIcon />
            Rename
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <MapPinIcon />
              Reassign zone
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuRadioGroup value={destination} onValueChange={setDestination}>
                <ContextMenuRadioItem value="aisle-14">Aisle 14</ContextMenuRadioItem>
                <ContextMenuRadioItem value="dock-b">Dock B</ContextMenuRadioItem>
                <ContextMenuRadioItem value="charging-bay">Charging bay</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
      <span className="text-center text-muted-foreground">Right-click the robot</span>
    </div>
  );
}
```

### Guidelines

**Do**

- Use it as a shortcut to actions on the object under the pointer.
- Offer the same actions from a visible control, like a row's action menu.
- Keep the menu short and put the destructive item last, behind a separator.
- Label the object with a `ContextMenuLabel` when the menu covers more than one thing.

**Don't**

- Don't make it the only way to reach an action.
- Don't use it for a menu opened from a button; that is a DropdownMenu.
- Don't put it on text the reader may want to select or copy, since it replaces the browser's menu.
- Don't put forms or long content inside it.

### Accessibility

Radix gives the surface `role="menu"` and its items `menuitem`, `menuitemcheckbox` or
`menuitemradio`, and moves focus into the menu when it opens. Touch devices open it with a
long-press, and the browser's own menu is suppressed only over the trigger.

| Key | Action |
| --- | --- |
| ArrowDown / ArrowUp | Moves focus to the next or previous item. |
| ArrowRight | Opens a submenu from its trigger row. |
| ArrowLeft | Closes a submenu and returns to its trigger row. |
| Enter / Space | Selects the focused item. |
| Escape | Closes the menu. |

## Related

- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
- [SplitButton](split-button.md): One clear default action welded to a menu of its close variants. Only `default`, `secondary` and `outline` are offered, so a destructive button never hides in a dropdown.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
