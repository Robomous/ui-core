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
| `DropdownMenu` | `dropdown-menu` | — |
| `DropdownMenuPortal` | `dropdown-menu-portal` | — |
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
| `DropdownMenuSub` | `dropdown-menu-sub` | — |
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
| `className` | `string` | — | — |

### DropdownMenuContent

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `"center" \| "start" \| "end"` | `"start"` | — |
| `sideOffset` | `number` | `4` | — |
| `className` | `string` | — | — |

### DropdownMenuGroup

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Group>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DropdownMenuLabel

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Label>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `className` | `string` | — | — |

### DropdownMenuItem

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `variant` | `"default" \| "destructive"` | `"default"` | — |
| `className` | `string` | — | — |

### DropdownMenuCheckboxItem

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `className` | `string` | — | — |

### DropdownMenuRadioGroup

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DropdownMenuRadioItem

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `className` | `string` | — | — |

### DropdownMenuSeparator

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DropdownMenuShortcut

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### DropdownMenuSub

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.Sub>` does, plus:

No props of its own.

### DropdownMenuSubTrigger

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `boolean` | — | — |
| `className` | `string` | — | — |

### DropdownMenuSubContent

Accepts everything `React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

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
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  toast,
} from "@robomous/ui-core";
import {
  ArchiveIcon,
  CopyIcon,
  DownloadIcon,
  EllipsisIcon,
  GitCompareIcon,
  Trash2Icon,
} from "@robomous/ui-core/icons";

/** A row's actions folded behind one icon: the primary action stays visible, the rest are a keystroke away. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg border py-3 pr-3 pl-4">
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-sm font-medium">detector-v3.2</span>
        <span className="text-muted-foreground tabular-nums">mAP 0.71 · 2.3% over production</span>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="success">Live</Badge>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Actions for detector-v3.2">
              <EllipsisIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem>
              <GitCompareIcon />
              Compare with production
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => toast("Copied detector-v3.2")}>
              <CopyIcon />
              Copy model ID
            </DropdownMenuItem>
            <DropdownMenuItem>
              <DownloadIcon />
              Download weights
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <ArchiveIcon />
              Archive
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive">
              <Trash2Icon />
              Delete model
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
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
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-lg border p-2 pl-3">
      <span className="text-sm font-medium">Robomous</span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            María López
            <ChevronDownIcon data-icon="inline-end" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-52" align="end">
          <DropdownMenuLabel>maria@robomous.example</DropdownMenuLabel>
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
    </div>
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";
import { Columns3Icon } from "@robomous/ui-core/icons";
import { useState } from "react";

const labels = {
  map: "mAP",
  loss: "Validation loss",
  gpu: "GPU node",
  duration: "Duration",
};

type Column = keyof typeof labels;

const runs = [
  { id: "run-0188", map: "0.71", loss: "0.214", gpu: "gpu-a100-01", duration: "2h 14m" },
  { id: "run-0187", map: "0.68", loss: "0.251", gpu: "gpu-a100-02", duration: "3h 02m" },
  { id: "run-0186", map: "0.12", loss: "1.482", gpu: "gpu-l4-01", duration: "0h 21m" },
] satisfies ({ id: string } & Record<Column, string>)[];

/** `onSelect` with `preventDefault` keeps the menu open, and "All columns" wears a dash when only some are on. */
export default function CheckboxItems() {
  const [columns, setColumns] = useState<Record<Column, boolean>>({
    map: true,
    loss: false,
    gpu: true,
    duration: false,
  });
  const values = Object.values(columns);
  const all = values.every(Boolean);
  const some = values.some(Boolean);
  const keepOpen = (event: Event) => event.preventDefault();

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Training runs</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Columns3Icon data-icon="inline-start" />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuLabel>Run columns</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={all ? true : some ? "indeterminate" : false}
              onCheckedChange={(checked) =>
                setColumns({
                  map: checked === true,
                  loss: checked === true,
                  gpu: checked === true,
                  duration: checked === true,
                })
              }
              onSelect={keepOpen}
            >
              All columns
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            {(Object.keys(labels) as Column[]).map((column) => (
              <DropdownMenuCheckboxItem
                key={column}
                checked={columns[column]}
                onCheckedChange={(checked) =>
                  setColumns((current) => ({ ...current, [column]: checked }))
                }
                onSelect={keepOpen}
              >
                {labels[column]}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Run</TableHead>
            {(Object.keys(labels) as Column[])
              .filter((column) => columns[column])
              .map((column) => (
                <TableHead key={column} className="text-right">
                  {labels[column]}
                </TableHead>
              ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {runs.map((run) => (
            <TableRow key={run.id}>
              <TableCell className="font-mono">{run.id}</TableCell>
              {(Object.keys(labels) as Column[])
                .filter((column) => columns[column])
                .map((column) => (
                  <TableCell key={column} className="text-right tabular-nums">
                    {run[column]}
                  </TableCell>
                ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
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
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import { BotIcon, MapPinIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const zones: Record<string, string> = {
  "aisle-14": "Aisle 14",
  "dock-b": "Dock B",
  "charging-bay": "Charging bay",
};

/** One choice from a few: the check marks the current value and the arrow keys move between rows. */
export default function RadioGroup() {
  const [zone, setZone] = useState("aisle-14");
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="icon">
        <BotIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <span className="font-mono">rb-07</span> Atlas
        </ItemTitle>
        <ItemDescription>{zones[zone]}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <MapPinIcon data-icon="inline-start" />
              Assign zone
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48" align="end">
            <DropdownMenuLabel>rb-07 "Atlas"</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup value={zone} onValueChange={setZone}>
              <DropdownMenuRadioItem value="aisle-14">Aisle 14</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dock-b">Dock B</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="charging-bay">Charging bay</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ItemActions>
    </Item>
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
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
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
  DatabaseIcon,
  DownloadIcon,
  PencilIcon,
} from "@robomous/ui-core/icons";

/** Related actions grouped behind one row: it opens on hover or the right arrow key. */
export default function Submenu() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="icon">
        <DatabaseIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="font-mono">pallet-detection</ItemTitle>
        <ItemDescription className="tabular-nums">18,204 frames · 41 batches</ItemDescription>
      </ItemContent>
      <ItemActions>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              Actions
              <ChevronDownIcon data-icon="inline-end" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-52" align="end">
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
                <DropdownMenuItem>COCO JSON</DropdownMenuItem>
                <DropdownMenuItem>YOLO</DropdownMenuItem>
                <DropdownMenuItem>Pascal VOC</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <ArchiveIcon />
              Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ItemActions>
    </Item>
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
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  DestructiveActionModal,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  toast,
} from "@robomous/ui-core";
import {
  ChevronDownIcon,
  DownloadIcon,
  RotateCwIcon,
  Trash2Icon,
  VideoIcon,
} from "@robomous/ui-core/icons";
import { useState } from "react";

/** A destructive item only opens the confirmation; the modal lives beside the menu, since the item unmounts on select. */
export default function Destructive() {
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <Item variant="outline" className="w-full max-w-md">
        <ItemMedia variant="icon">
          <VideoIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="font-mono">dock-cam-02</ItemTitle>
          <ItemDescription>Monterrey DC-2 · streaming</ItemDescription>
        </ItemContent>
        <ItemActions>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                Camera actions
                <ChevronDownIcon data-icon="inline-end" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52" align="end">
              <DropdownMenuItem>
                <RotateCwIcon />
                Restart stream
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DownloadIcon />
                Download last clip
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
                <Trash2Icon />
                Remove camera
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ItemActions>
      </Item>
      <DestructiveActionModal
        open={confirming}
        onOpenChange={setConfirming}
        title="Remove Camera"
        description={
          <>
            <b>dock-cam-02</b> stops streaming and its 30 days of footage is deleted.
          </>
        }
        irreversibleDescription="Removing dock-cam-02 cannot be undone."
        verificationPhrase="dock-cam-02"
        verificationLabel="camera name"
        confirmLabel="Remove Camera"
        onConfirm={() => {
          setConfirming(false);
          toast.success("dock-cam-02 removed");
        }}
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
import { ChevronDownIcon, HouseIcon, PauseIcon } from "@robomous/ui-core/icons";

/** `inset` pads a row to the icon column, so plain rows line up with the iconed ones above. */
export default function Inset() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-lg border p-2 pl-3">
      <span className="text-muted-foreground">Controlling</span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="flex-1 justify-between">
            rb-07 "Atlas"
            <ChevronDownIcon data-icon="inline-end" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-52" align="end">
          <DropdownMenuLabel inset>Mission controls</DropdownMenuLabel>
          <DropdownMenuItem>
            <PauseIcon />
            Pause mission
          </DropdownMenuItem>
          <DropdownMenuItem>
            <HouseIcon />
            Return to dock
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem inset>View telemetry</DropdownMenuItem>
          <DropdownMenuItem inset>Copy robot ID</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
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
