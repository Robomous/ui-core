# Command

> A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.

```tsx
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** cmdk, Radix Dialog
- **Source:** `src/components/command.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader finds and runs an action by typing, such as a command palette in a dialog or an inline list narrowed from a search field.

## When not to use

For choosing a value in a form, use Combobox or Select. For a short list of actions opened from a button, use DropdownMenu.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Command` | `command` | — |
| `CommandDialog` | — | — |
| `CommandInput` | `command-input-wrapper`, `command-input` | — |
| `CommandList` | `command-list` | — |
| `CommandEmpty` | `command-empty` | — |
| `CommandGroup` | `command-group` | — |
| `CommandItem` | `command-item` | — |
| `CommandShortcut` | `command-shortcut` | — |
| `CommandSeparator` | `command-separator` | — |

## API

### Command

Accepts everything `React.ComponentProps<typeof CommandPrimitive>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CommandDialog

Accepts everything `React.ComponentProps<typeof Dialog>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Command Palette"` | — |
| `description` | `string` | `"Search for a command to run..."` | — |
| `className` | `string` | — | — |
| `showCloseButton` | `boolean` | `false` | — |

### CommandInput

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Input>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CommandList

Accepts everything `React.ComponentProps<typeof CommandPrimitive.List>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CommandEmpty

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Empty>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CommandGroup

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Group>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CommandItem

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CommandShortcut

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CommandSeparator

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `Command`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.
- `CommandDialog`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.
- `CommandInput`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `cmdk`
- **Composes:** `Dialog`, `InputGroup`
- **`asChild`:** `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandSeparator`

## Guide

Demo `examples/catalog/src/demos/command/overview.tsx`:

```tsx
import {
  Badge,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@robomous/ui-core";
import { useState } from "react";

const ROBOTS = [
  { id: "rb-04", name: "Nova", site: "Monterrey DC-2", online: true },
  { id: "rb-07", name: "Atlas", site: "Monterrey DC-2", online: true },
  { id: "rb-12", name: "Kestrel", site: "Guadalajara DC-1", online: true },
  { id: "rb-15", name: "Vega", site: "Querétaro Hub", online: false },
  { id: "rb-19", name: "Orca", site: "Laredo Cross-dock", online: false },
];

/** Typing filters the list, arrows move the highlight, Enter selects; `keywords` lets a robot match by site. */
export default function Overview() {
  const [selected, setSelected] = useState<string | null>(null);
  const robot = ROBOTS.find((item) => item.id === selected);

  const renderGroup = (heading: string, online: boolean) => (
    <CommandGroup heading={heading}>
      {ROBOTS.filter((item) => item.online === online).map((item) => (
        <CommandItem
          key={item.id}
          value={item.id}
          keywords={[item.name, item.site]}
          data-checked={selected === item.id}
          onSelect={() => setSelected(item.id)}
        >
          <span className="font-mono text-muted-foreground">{item.id}</span>
          {item.name}
          <span className="flex-1 text-right text-muted-foreground group-data-[checked=true]/command-item:hidden">
            {item.site}
          </span>
        </CommandItem>
      ))}
    </CommandGroup>
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Command className="ring-1 ring-foreground/10">
        <CommandInput placeholder="Find a robot or a site" aria-label="Find a robot or a site" />
        <CommandList>
          <CommandEmpty>No robot matches.</CommandEmpty>
          {renderGroup("Online", true)}
          {renderGroup("Offline", false)}
        </CommandList>
      </Command>
      <p className="flex items-center justify-center gap-2 text-muted-foreground">
        {robot ? (
          <>
            Selected <span className="font-mono">{robot.id}</span>
            <Badge variant={robot.online ? "success" : "quiet"}>
              {robot.online ? "Online" : "Offline"}
            </Badge>
          </>
        ) : (
          "Nothing selected yet."
        )}
      </p>
    </div>
  );
}
```

### Usage

```tsx
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@robomous/ui-core";

export function QuickActions() {
  return (
    <Command>
      <CommandInput placeholder="Search a command" aria-label="Search a command" />
      <CommandList>
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandGroup heading="Datasets">
          <CommandItem value="new dataset">New dataset</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
```

> **Note: The value is what gets matched**
>
> `CommandItem`'s `value` drives the filter, not the text you render. Give it the words a reader
> might type, and add `keywords` for synonyms, such as a robot's site, that should match without
> being part of the value.

### Composition

```text
Command
├─ CommandInput
└─ CommandList
   ├─ CommandEmpty
   ├─ CommandGroup
   │  ├─ CommandItem
   │  │  └─ CommandShortcut
   │  └─ CommandItem
   └─ CommandSeparator

CommandDialog
└─ Command
   └─ … (as above)
```

### Examples

#### Actions with icons and shortcuts

The everyday shape: a field at the top, a scrolling list beneath it, nothing hidden behind a trigger.
Lead each action with an icon, show its key with `CommandShortcut`, and mark an action the reader
cannot take yet with `disabled`; it stays visible but is skipped by the arrows.

Demo `examples/catalog/src/demos/command/inline.tsx`:

```tsx
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@robomous/ui-core";
import {
  DatabaseIcon,
  HomeIcon,
  PlusIcon,
  RocketIcon,
  SettingsIcon,
} from "@robomous/ui-core/icons";

/** A menu of actions: icons say what kind, `CommandShortcut` shows the key, and `disabled` dims what is unavailable. */
export default function Inline() {
  return (
    <Command className="w-full max-w-sm ring-1 ring-foreground/10">
      <CommandInput placeholder="Search a command" aria-label="Search a command" />
      <CommandList>
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandGroup heading="Datasets">
          <CommandItem value="new dataset">
            <PlusIcon />
            New dataset
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem value="open pallet-detection">
            <DatabaseIcon />
            Open pallet-detection
            <CommandShortcut>⌘O</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Fleet">
          <CommandItem value="send rb-07 to dock">
            <HomeIcon />
            Send rb-07 Atlas to dock
          </CommandItem>
          <CommandItem value="edit zones">
            <SettingsIcon />
            Edit zones at Monterrey DC-2
            <CommandShortcut>⌘E</CommandShortcut>
          </CommandItem>
          <CommandItem value="deploy detector-v3.3" disabled>
            <RocketIcon />
            Deploy detector-v3.3 (needs approval)
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
```

#### In a popover

Put a `Command` in a `Popover` for a searchable picker where a `Select` would be too long to scan.
`data-checked` on a `CommandItem` draws the tick, so the current choice is visible when the list
opens. Close the popover in `onSelect`.

Demo `examples/catalog/src/demos/command/popover.tsx`:

```tsx
import {
  Button,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Field,
  FieldDescription,
  FieldLabel,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const MODELS = [
  { name: "detector-v3.2", map: "0.71" },
  { name: "detector-v3.1", map: "0.66" },
  { name: "detector-v3.3-rc", map: "0.68" },
  { name: "segmenter-v1.4", map: "0.59" },
  { name: "tracker-v0.9", map: "0.52" },
];

/** A searchable picker: `Command` inside a `Popover`, with `data-checked` drawing the tick on the current choice. */
export default function InPopover() {
  const [open, setOpen] = useState(false);
  const [model, setModel] = useState("detector-v3.2");

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="base-model-picker">Base model</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id="base-model-picker"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {model}
            <ChevronsUpDownIcon data-icon="inline-end" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
          <Command>
            <CommandInput placeholder="Search models" aria-label="Search models" />
            <CommandList>
              <CommandEmpty>No model found.</CommandEmpty>
              <CommandGroup>
                {MODELS.map((item) => (
                  <CommandItem
                    key={item.name}
                    value={item.name}
                    data-checked={model === item.name}
                    onSelect={() => {
                      setModel(item.name);
                      setOpen(false);
                    }}
                  >
                    {item.name}
                    <span className="ml-auto text-muted-foreground tabular-nums group-data-[checked=true]/command-item:hidden">
                      mAP {item.map}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <FieldDescription>run-0419 fine-tunes from these weights.</FieldDescription>
    </Field>
  );
}
```

#### Command palette

`CommandDialog` wraps a `Command` in a modal, and the app opens it from a button or Cmd/Ctrl+K.
Its `title` and `description` are `sr-only`: nobody sees them, but they name the dialog for a
screen reader in place of a visible heading. Close it in each item's `onSelect` once the command
has run.

Demo `examples/catalog/src/demos/command/dialog.tsx`:

```tsx
import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  Kbd,
  KbdGroup,
} from "@robomous/ui-core";
import {
  BrainIcon,
  DatabaseIcon,
  HomeIcon,
  KeyRoundIcon,
  PlusIcon,
  SearchIcon,
  UserPlusIcon,
} from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

const FRAMES = [
  { src: "/assets/frames/dock.svg", alt: "Loading dock A with staged pallets and two workers" },
  {
    src: "/assets/frames/dock-2.svg",
    alt: "Loading dock A from another angle, with a pallet jack and a blue crate",
  },
  {
    src: "/assets/frames/floor.svg",
    alt: "Overhead view of storage bays B11 and B12 with pallet slots and a forklift",
  },
];

/** Opened from a button or Cmd/Ctrl+K; its title and description are `sr-only`, naming the dialog with no visible heading. */
export default function Dialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const run = () => setOpen(false);

  return (
    <>
      <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-xl border">
        <div className="flex items-center justify-between gap-4 border-b p-3">
          <div className="flex min-w-0 flex-col">
            <span className="font-medium">pallet-detection</span>
            <span className="text-muted-foreground tabular-nums">18,204 frames · 41 batches</span>
          </div>
          <Button
            variant="outline"
            className="w-56 justify-start text-muted-foreground"
            onClick={() => setOpen(true)}
          >
            <SearchIcon data-icon="inline-start" />
            Search or run a command
            <KbdGroup data-icon="inline-end" className="ml-auto">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2 bg-muted/40 p-3">
          {FRAMES.map((frame) => (
            <img
              key={frame.src}
              src={frame.src}
              alt={frame.alt}
              loading="lazy"
              className="aspect-[8/5] w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
          ))}
        </div>
      </div>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command palette"
        description="Search for a command to run."
      >
        <Command>
          <CommandInput placeholder="Search a command" aria-label="Search a command" />
          <CommandList>
            <CommandEmpty>Nothing matches.</CommandEmpty>
            <CommandGroup heading="Create">
              <CommandItem value="new dataset" onSelect={run}>
                <PlusIcon />
                New dataset
                <CommandShortcut>⌘N</CommandShortcut>
              </CommandItem>
              <CommandItem value="start training run" onSelect={run}>
                <BrainIcon />
                Start a training run
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Go to">
              <CommandItem value="open forklift-night" onSelect={run}>
                <DatabaseIcon />
                forklift-night
              </CommandItem>
              <CommandItem value="monterrey dc-2 fleet" onSelect={run}>
                <HomeIcon />
                Monterrey DC-2 fleet
              </CommandItem>
              <CommandItem value="api keys" onSelect={run}>
                <KeyRoundIcon />
                API keys
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Team">
              <CommandItem value="invite member" onSelect={run}>
                <UserPlusIcon />
                Invite a member
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
```

### Guidelines

**Do**

- Group commands under short headings, and put the most-used group first.
- Write `value` in the words people type, and use `keywords` for aliases.
- Always render a `CommandEmpty`, so a search with no results says so.
- Close the dialog or popover in `onSelect` once the command has run.

**Don't**

- Don't use a command list for a short, fixed choice; use a `Select` or `RadioGroup`.
- Don't make the palette the only route to an action; it is a shortcut.
- Don't put form fields in the list; items run or choose, they don't edit.
- Don't hide `CommandInput`; the field is what the reader's focus lives in.

### Accessibility

cmdk renders the field as a `combobox` and the list as a `listbox` of `option`s, and keeps focus in
the field while the highlighted option moves through `aria-activedescendant`. `CommandDialog` is a
Radix Dialog, so focus is trapped and restored on close.

| Key | Action |
| --- | --- |
| Arrow Down / Arrow Up | Moves the highlight to the next or previous item. |
| Home / End | Jumps to the first or last item. |
| Alt+Arrow Down / Alt+Arrow Up | Jumps to the next or previous group. |
| Enter | Runs the highlighted item. |
| Escape | Closes the dialog or popover that holds the command list. |

## Related

- [Combobox](combobox.md): A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
