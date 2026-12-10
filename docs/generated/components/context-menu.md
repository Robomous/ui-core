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
| `ContextMenu` | — | The root: holds the open state of a context menu. Renders no element; `context-menu` is not in the page. |
| `ContextMenuTrigger` | `context-menu-trigger` | — |
| `ContextMenuContent` | `context-menu-content` | — |
| `ContextMenuItem` | `context-menu-item` | — |
| `ContextMenuCheckboxItem` | `context-menu-checkbox-item` | — |
| `ContextMenuRadioItem` | `context-menu-radio-item` | — |
| `ContextMenuLabel` | `context-menu-label` | — |
| `ContextMenuSeparator` | `context-menu-separator` | — |
| `ContextMenuShortcut` | `context-menu-shortcut` | — |
| `ContextMenuGroup` | `context-menu-group` | — |
| `ContextMenuPortal` | — | Moves the menu's content to the end of the body. Renders no element; `context-menu-portal` is not in the page. |
| `ContextMenuSub` | — | The root of a submenu: holds its open state. Renders no element; `context-menu-sub` is not in the page. |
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
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuContent

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | — | Which side of the pointer the menu prefers. It moves to the other side when it does not fit. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuItem

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `variant` | `"default" \| "destructive"` | `"default"` | `destructive` draws the item in the destructive colour, for an action that removes something. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuCheckboxItem

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuRadioItem

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.RadioItem>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuLabel

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Label>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuSeparator

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuShortcut

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuGroup

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.Group>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuSubTrigger

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.SubTrigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ContextMenuRadioGroup

Accepts everything `React.ComponentProps<typeof ContextMenuPrimitive.RadioGroup>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
} from "@robomous/ui-core";
import { CopyIcon, EyeIcon, SendIcon, Trash2Icon } from "@robomous/ui-core/icons";

/** Right-click the area, or long-press on touch, and the menu opens at the pointer. */
export default function Overview() {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex h-36 w-full max-w-xs items-center justify-center rounded-lg border border-dashed text-muted-foreground outline-none select-none focus-visible:focus-ring"
      >
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuGroup>
          <ContextMenuItem>
            <EyeIcon />
            Open
          </ContextMenuItem>
          <ContextMenuItem>
            <CopyIcon />
            Copy link
            <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <SendIcon />
            Share
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2Icon />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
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

export function FileTile() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="rounded-lg border p-6">report.pdf</ContextMenuTrigger>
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
> offers should also be reachable from a visible control, such as a row's action menu or a toolbar
> button.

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
destructive one comes last behind a separator. A small target like this one takes `tabIndex={0}`
and a `focus-visible:focus-ring`, so the keyboard reaches it and focus has somewhere to return to
after Escape.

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
import { CopyIcon, DownloadIcon, FileIcon, Trash2Icon } from "@robomous/ui-core/icons";

/** The trigger is the area itself, not a button: right-click the tile and the menu opens at the pointer. */
export default function Basic() {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex h-36 w-full max-w-xs flex-col items-center justify-center gap-2 rounded-lg border border-dashed outline-none select-none focus-visible:focus-ring"
      >
        <FileIcon className="size-6 text-muted-foreground" />
        <span>report.pdf</span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuLabel>report.pdf</ContextMenuLabel>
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
  );
}
```

#### At the pointer

When the action depends on where the reader clicked, record the position in the trigger's own
`onContextMenu` and read it back from the item. Radix still opens the menu; your handler only
runs first. A large area like this one is left out of the tab order, so the button beside it
reaches the same action.

Demo `examples/catalog/src/demos/context-menu/canvas.tsx`:

```tsx
import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@robomous/ui-core";
import { MapPinIcon } from "@robomous/ui-core/icons";
import { useRef, useState } from "react";

/**
 * The menu opens where the pointer was, so the trigger records that point first and the item reads
 * it back. A large area is not a tab stop; the button beside it reaches the same action.
 */
export default function Canvas() {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const point = useRef({ x: 0, y: 0 });
  const area = useRef<HTMLSpanElement>(null);

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ContextMenu>
        <ContextMenuTrigger
          ref={area}
          className="flex h-36 items-center justify-center rounded-lg border border-dashed text-muted-foreground select-none"
          onContextMenu={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            point.current = {
              x: Math.round(event.clientX - rect.left),
              y: Math.round(event.clientY - rect.top),
            };
          }}
        >
          Right-click anywhere
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuItem onSelect={() => setPosition(point.current)}>
            <MapPinIcon />
            Show position
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <div className="flex items-center justify-between gap-2">
        <p className="text-muted-foreground tabular-nums">
          {position ? `Position ${position.x}, ${position.y}` : "No position yet"}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const rect = area.current?.getBoundingClientRect();
            setPosition({
              x: Math.round((rect?.width ?? 0) / 2),
              y: Math.round((rect?.height ?? 0) / 2),
            });
          }}
        >
          <MapPinIcon />
          Show center
        </Button>
      </div>
    </div>
  );
}
```

#### View options

Checkbox items suit toggles for how something is shown. Checked, unchecked and indeterminate sit on
the same axis as `DropdownMenuCheckboxItem`: the dash says an option is on for some items, not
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
import { useState } from "react";

/** Checkbox items for view options; `indeterminate` says an option is on for some items, not all. */
export default function CheckboxItems() {
  const [labels, setLabels] = useState(true);

  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex h-36 w-full max-w-xs items-center justify-center rounded-lg border border-dashed text-muted-foreground outline-none select-none focus-visible:focus-ring"
      >
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuLabel>View</ContextMenuLabel>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked={labels} onCheckedChange={setLabels}>
          Show labels
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked="indeterminate">
          Show grid (2 of 3)
        </ContextMenuCheckboxItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
```

#### Submenu

A submenu can hold its own radio group, so a choice is made without leaving the area the menu
opened from. It opens on hover or the right arrow, and shares the parent's rule of no exit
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
import { FolderIcon, PencilIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A submenu holding a radio group: one choice, made without leaving the area the menu opened from. */
export default function Submenu() {
  const [folder, setFolder] = useState("inbox");

  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex h-36 w-full max-w-xs items-center justify-center rounded-lg border border-dashed text-muted-foreground outline-none select-none focus-visible:focus-ring"
      >
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem>
          <PencilIcon />
          Rename
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <FolderIcon />
            Move to
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup value={folder} onValueChange={setFolder}>
              <ContextMenuRadioItem value="inbox">Inbox</ContextMenuRadioItem>
              <ContextMenuRadioItem value="drafts">Drafts</ContextMenuRadioItem>
              <ContextMenuRadioItem value="archive">Archive</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
```

### Guidelines

**Do**

- Use it as a shortcut to actions on the object under the pointer.
- Offer the same actions from a visible control, like a row's action menu or a toolbar button.
- Give a small trigger `tabIndex={0}` and a visible focus ring.
- Keep the menu short and put the destructive item last, behind a separator.
- Label the object with a `ContextMenuLabel` when the menu covers more than one thing.

**Don't**

- Don't make it the only way to reach an action.
- Don't make a large area, like a canvas, a tab stop; give it an alternative path instead.
- Don't use it for a menu opened from a button; that is a DropdownMenu.
- Don't put it on text the reader may want to select or copy, since it replaces the browser's menu.
- Don't put forms or long content inside it.

### Accessibility

Radix gives the surface `role="menu"` and its items `menuitem`, `menuitemcheckbox` or
`menuitemradio`, and moves focus into the menu when it opens. Touch devices open it with a
long-press, and the browser's own menu is suppressed only over the trigger.

A context menu is never the only way to an action. `ContextMenuTrigger` renders a `span` that is
not focusable, and it stays that way by default, since a canvas or a long list would otherwise
become a tab stop. Choose per target:

- **A small target** (a tile, a chip, a row): pass `tabIndex={0}` and a focus ring such as
  `outline-none focus-visible:focus-ring`. The keyboard reaches it, and when the menu closes with
  Escape focus returns to the trigger. Enter and Space do nothing on it. Whether the Menu key or
  Shift+F10 opens the menu depends on the platform (Chromium on macOS does not send `contextmenu`
  for a key), so never rely on it.
- **A large area** (a canvas, a map, a document): leave it out of the tab order and give the same
  actions an alternative path, such as a toolbar button or a "More" `DropdownMenu`. Without a
  trigger to return to, focus after Escape falls to the page.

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
