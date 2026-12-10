# DropdownMenu

> A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.

```tsx
import {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix DropdownMenu
- **Source:** `src/components/dropdown-menu.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader opens a short list of actions on one object from a button, such as the menu at the end of a row.

## When not to use

For choosing a value in a form, use Select. For a form or long content, use Popover. For actions opened by right-click, use ContextMenu.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `DropdownMenu` | — | The root: holds the open state of a dropdown menu. Renders no element; `dropdown-menu` is not in the page. |
| `DropdownMenuPortal` | — | Moves the menu's content to the end of the body. Renders no element; `dropdown-menu-portal` is not in the page. |
| `DropdownMenuTrigger` | `dropdown-menu-trigger` | — |
| `DropdownMenuContent` | `dropdown-menu-content` | — |
| `DropdownMenuGroup` | `dropdown-menu-group` | — |
| `DropdownMenuLabel` | `dropdown-menu-label` | — |
| `DropdownMenuItem` | `dropdown-menu-item` | — |
| `DropdownMenuCheckboxItem` | `dropdown-menu-checkbox-item`, `dropdown-menu-checkbox-item-indicator` | — |
| `DropdownMenuRadioGroup` | `dropdown-menu-radio-group` | — |
| `DropdownMenuRadioItem` | `dropdown-menu-radio-item`, `dropdown-menu-radio-item-indicator` | — |
| `DropdownMenuSeparator` | `dropdown-menu-separator` | — |
| `DropdownMenuShortcut` | `dropdown-menu-shortcut` | — |
| `DropdownMenuSub` | — | The root of a submenu: holds its open state. Renders no element; `dropdown-menu-sub` is not in the page. |
| `DropdownMenuSubTrigger` | `dropdown-menu-sub-trigger` | — |
| `DropdownMenuSubContent` | `dropdown-menu-sub-content` | — |

## API

### DropdownMenu

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Root>` does, plus:

No props of its own.

### DropdownMenuPortal

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Portal>` does, plus:

No props of its own.

### DropdownMenuTrigger

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuContent

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `"start" \| "center" \| "end"` | `"start"` | How the surface lines up with its trigger along the edge it opens from. |
| `sideOffset` | `number` | `4` | The gap, in px, between the trigger and the surface. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuGroup

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Group>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuLabel

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Label>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuItem

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `variant` | `"default" \| "destructive"` | `"default"` | `destructive` draws the item in the destructive colour, for an action that removes something. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuCheckboxItem

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuRadioGroup

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuRadioItem

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuSeparator

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuShortcut

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuSub

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Sub>` does, plus:

No props of its own.

### DropdownMenuSubTrigger

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | Adds the left padding of an entry that has an icon or a check, so entries without one line up with those that do. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DropdownMenuSubContent

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `DropdownMenu`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.
- `DropdownMenuCheckboxItem`: controlled with `checked`, uncontrolled with `defaultChecked`; `onCheckedChange` reports changes.
- `DropdownMenuRadioGroup`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.
- `DropdownMenuSub`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/DropdownMenu`
- **`asChild`:** `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`

## Guide

Demo `examples/catalog/src/demos/dropdown-menu/overview.tsx`:

```tsx
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import {
  ArchiveIcon,
  CopyIcon,
  EllipsisIcon,
  PencilIcon,
  Trash2Icon,
} from "@robomous/ui-core/icons";

/** A short list of actions folded behind one icon button. */
export default function Overview() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Actions">
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuItem>
          <PencilIcon />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CopyIcon />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <ArchiveIcon />
          Archive
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Trash2Icon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Usage

```tsx
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import { EllipsisIcon } from "@robomous/ui-core/icons";

export function RowActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Row actions">
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

> **Note: Choosing an item closes the menu**
>
> Every item closes the menu on select. To keep it open, as for a set of checkboxes, call
> `event.preventDefault()` in `onSelect`. To open a dialog from an item, keep the dialog's `open`
> in state outside the menu and set it from `onSelect`.

### Composition

```text
DropdownMenu
├─ DropdownMenuTrigger
└─ DropdownMenuContent          portals itself; min-w-32 is a floor, not the trigger's width
   ├─ DropdownMenuLabel
   ├─ DropdownMenuGroup
   │  └─ DropdownMenuItem
   │     └─ DropdownMenuShortcut
   ├─ DropdownMenuCheckboxItem
   ├─ DropdownMenuRadioGroup
   │  └─ DropdownMenuRadioItem
   ├─ DropdownMenuSeparator
   └─ DropdownMenuSub
      ├─ DropdownMenuSubTrigger
      └─ DropdownMenuSubContent
         └─ DropdownMenuItem
```

### Examples

#### An account menu

A label naming who is signed in, a group of destinations, a separator and a sign-out. Icons and
`DropdownMenuShortcut` hints are optional per row. In a header the trigger sits on the trailing edge,
so `align="end"` lines the menu up with its right edge.

Demo `examples/catalog/src/demos/dropdown-menu/basic.tsx`:

```tsx
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import {
  ChevronDownIcon,
  CreditCardIcon,
  LogOutIcon,
  SettingsIcon,
  UserIcon,
} from "@robomous/ui-core/icons";

/** An account menu: a label over a group, a separator, and shortcut hints on the rows that have them. */
export default function Basic() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          Alex Morgan
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52" align="start">
        <DropdownMenuLabel>alex@example.com</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <UserIcon />
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CreditCardIcon />
            Billing
          </DropdownMenuItem>
          <DropdownMenuItem>
            <SettingsIcon />
            Settings
            <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### Checkbox items

Independent toggles that the reader flips in one visit, such as table columns. Prevent the default
on `onSelect` so the menu stays open between clicks. The `All columns` row shows the third state:
checked, unchecked, or a dash when only some are on.

Demo `examples/catalog/src/demos/dropdown-menu/checkbox-items.tsx`:

```tsx
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import { Columns3Icon } from "@robomous/ui-core/icons";
import { useState } from "react";

const LABELS = { name: "Name", status: "Status", role: "Role", email: "Email" };

type Column = keyof typeof LABELS;

const COLUMNS = Object.keys(LABELS) as Column[];

/** `onSelect` with `preventDefault` keeps the menu open, and "All columns" wears a dash when only some are on. */
export default function CheckboxItems() {
  const [columns, setColumns] = useState<Record<Column, boolean>>({
    name: true,
    status: true,
    role: false,
    email: false,
  });
  const all = COLUMNS.every((column) => columns[column]);
  const some = COLUMNS.some((column) => columns[column]);
  const keepOpen = (event: Event) => event.preventDefault();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <Columns3Icon data-icon="inline-start" />
          Columns
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52" align="start">
        <DropdownMenuLabel>Columns</DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          checked={all ? true : some ? "indeterminate" : false}
          onCheckedChange={(checked) =>
            setColumns({
              name: checked === true,
              status: checked === true,
              role: checked === true,
              email: checked === true,
            })
          }
          onSelect={keepOpen}
        >
          All columns
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        {COLUMNS.map((column) => (
          <DropdownMenuCheckboxItem
            key={column}
            checked={columns[column]}
            onCheckedChange={(checked) =>
              setColumns((current) => ({ ...current, [column]: checked }))
            }
            onSelect={keepOpen}
          >
            {LABELS[column]}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### Radio group

One choice from a short list, with the check marking the current value. The group is one tab stop
and the arrow keys move between its rows, as they do in a standalone `RadioGroup`.

Demo `examples/catalog/src/demos/dropdown-menu/radio-group.tsx`:

```tsx
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import { ArrowUpDownIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** One choice from a few: the check marks the current value and the arrow keys move between rows. */
export default function RadioGroup() {
  const [sort, setSort] = useState("name");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <ArrowUpDownIcon data-icon="inline-start" />
          Sort by
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-44" align="start">
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### Submenu

Group related actions behind one row so the top level stays short. A submenu opens on hover or the
right arrow, and follows the same no-exit-animation rule as its parent.

Demo `examples/catalog/src/demos/dropdown-menu/submenu.tsx`:

```tsx
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import {
  ArchiveIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  PencilIcon,
} from "@robomous/ui-core/icons";

/** Related actions grouped behind one row: it opens on hover or the right arrow key. */
export default function Submenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          Actions
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52" align="start">
        <DropdownMenuItem>
          <PencilIcon />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CopyIcon />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <DownloadIcon />
            Export as
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>PDF</DropdownMenuItem>
            <DropdownMenuItem>CSV</DropdownMenuItem>
            <DropdownMenuItem>JSON</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <ArchiveIcon />
          Archive
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### Destructive item

`variant="destructive"` colours a row's text and icon before focus lands, and it is the only item
variant that carries a status colour. Put it last behind a separator, and have it open a
[DestructiveActionModal](/components/destructive-action-modal) rather than act on select.

Demo `examples/catalog/src/demos/dropdown-menu/destructive.tsx`:

```tsx
import {
  Button,
  DestructiveActionModal,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import { ChevronDownIcon, CopyIcon, Trash2Icon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A destructive item only opens the confirmation; the modal lives beside the menu, since the item unmounts on select. */
export default function Destructive() {
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            Actions
            <ChevronDownIcon data-icon="inline-end" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-44" align="start">
          <DropdownMenuItem>
            <CopyIcon />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DestructiveActionModal
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete File"
        description={
          <>
            <b>report.pdf</b> will be permanently deleted.
          </>
        }
        irreversibleDescription="Deleting report.pdf cannot be undone."
        verificationPhrase="report.pdf"
        verificationLabel="file name"
        confirmLabel="Delete File"
        onConfirm={() => setConfirming(false)}
      />
    </>
  );
}
```

#### Inset items

`inset` pads a label or an item to the icon column, so a menu that mixes iconed and plain rows
still reads as one aligned column.

Demo `examples/catalog/src/demos/dropdown-menu/inset.tsx`:

```tsx
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import { ChevronDownIcon, CopyIcon, PencilIcon } from "@robomous/ui-core/icons";

/** `inset` pads a row to the icon column, so plain rows line up with the iconed ones above. */
export default function Inset() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          Options
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52" align="start">
        <DropdownMenuLabel inset>Edit</DropdownMenuLabel>
        <DropdownMenuItem>
          <PencilIcon />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CopyIcon />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem inset>View details</DropdownMenuItem>
        <DropdownMenuItem inset>Copy link</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Guidelines

**Do**

- Use it for actions on one object, and give an icon-only trigger an `aria-label`.
- Order items by frequency, with destructive ones last behind a separator.
- Open a confirmation from a destructive item instead of acting immediately.
- Use `align="end"` for triggers at the trailing edge of a row or toolbar.

**Don't**

- Don't use it to choose a form value; a Select is built for that.
- Don't put forms or long content inside; use a Popover.
- Don't nest submenus more than one level deep.
- Don't hide the only way to do something in a menu a reader may never open.

### Accessibility

Radix gives the trigger `aria-haspopup="menu"` and `aria-expanded`, the surface `role="menu"` and
its items `menuitem`, `menuitemcheckbox` or `menuitemradio`. Focus moves into the menu on open,
and typing a letter jumps to the next matching item.

| Key | Action |
| --- | --- |
| Enter / Space / ArrowDown | Opens the menu from its trigger. |
| ArrowDown / ArrowUp | Moves focus to the next or previous item. |
| ArrowRight | Opens a submenu from its trigger row. |
| ArrowLeft | Closes a submenu and returns to its trigger row. |
| Enter / Space | Selects the focused item. |
| Escape | Closes the menu and returns focus to the trigger. |

## Related

- [ContextMenu](context-menu.md): A menu that opens on right-click or long-press over an area, with the same items as DropdownMenu. Neither surface plays an exit animation, so the next right-click always lands.
- [SplitButton](split-button.md): One clear default action welded to a menu of its close variants. Only `default`, `secondary` and `outline` are offered, so a destructive button never hides in a dropdown.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
