# Command

> A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.

```tsx
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandLoading,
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
| `CommandList` | `command-list` | cmdk writes `role="listbox"` after the props it spreads, so a caller cannot override it. A listbox must own an option or a group, and while no item matches it owns only the `CommandEmpty` message, so the role is taken off the element for as long as the list is empty (axe `aria-required-children`). Its `aria-label` goes with the role, because a name is not allowed on an element with none (axe `aria-prohibited-attr`), which a list that starts empty, like one fed by a search, would show. |
| `CommandEmpty` | `command-empty` | — |
| `CommandLoading` | `command-loading` | Shown while asynchronous items are on their way: mount it while loading and unmount it when the items arrive. The status region of the enclosing `Command` says `loadingLabel` for as long as it is mounted, so a screen reader hears that results are coming. Its children are the visible message; cmdk hides them from assistive technology and names the `progressbar` with `label`. |
| `CommandGroup` | `command-group` | — |
| `CommandItem` | `command-item` | — |
| `CommandShortcut` | `command-shortcut` | — |
| `CommandSeparator` | `command-separator` | — |

## API

### Command

Accepts everything `React.ComponentProps<typeof CommandPrimitive>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `resultsLabel` | `(count: number) => string` | — | The sentence the status region speaks for a result count, for another language or another word than "results". Receives the number of matching items, which is `0` when none match. Defaults to "No results", "1 result" and "N results". |
| `loadingLabel` | `string` | `"Loading results"` | What the status region says while a `CommandLoading` is mounted. |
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

### CommandLoading

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Loading>` does, plus:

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
- **`asChild`:** `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandLoading`, `CommandGroup`, `CommandItem`, `CommandSeparator`

## Guide

Demo `examples/catalog/src/demos/command/overview.tsx`:

```tsx
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@robomous/ui-core";

/** Typing filters the list; `keywords` lets an item match words that are not in its text. */
export default function Overview() {
  return (
    <Command className="w-full max-w-sm ring-1 ring-foreground/10">
      <CommandInput placeholder="Search items" aria-label="Search items" />
      <CommandList>
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandGroup heading="Fruits">
          <CommandItem value="apple" keywords={["fruit"]}>
            Apple
          </CommandItem>
          <CommandItem value="banana" keywords={["fruit"]}>
            Banana
          </CommandItem>
          <CommandItem value="cherry" keywords={["fruit"]}>
            Cherry
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Vegetables">
          <CommandItem value="carrot" keywords={["vegetable"]}>
            Carrot
          </CommandItem>
          <CommandItem value="spinach" keywords={["vegetable"]}>
            Spinach
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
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
        <CommandGroup heading="File">
          <CommandItem value="new file">New file</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
```

> **Note: The value is what gets matched**
>
> `CommandItem`'s `value` drives the filter, not the text you render. Give it the words a reader
> might type, and add `keywords` for synonyms, such as a category name, that should match without
> being part of the value.

### Composition

```text
Command
├─ CommandInput
└─ CommandList
   ├─ CommandEmpty
   ├─ CommandLoading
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
import { FilePlusIcon, FolderOpenIcon, SettingsIcon, UserIcon } from "@robomous/ui-core/icons";

/** Icons say what kind, `CommandShortcut` shows the key, and `disabled` dims what is unavailable. */
export default function Inline() {
  return (
    <Command className="w-full max-w-sm ring-1 ring-foreground/10">
      <CommandInput placeholder="Search a command" aria-label="Search a command" />
      <CommandList>
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandGroup heading="File">
          <CommandItem value="new file">
            <FilePlusIcon />
            New file
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem value="open file">
            <FolderOpenIcon />
            Open file
            <CommandShortcut>⌘O</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Account">
          <CommandItem value="profile">
            <UserIcon />
            Profile
          </CommandItem>
          <CommandItem value="settings">
            <SettingsIcon />
            Settings
            <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
          <CommandItem value="billing" disabled>
            <UserIcon />
            Billing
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
  FieldLabel,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const FRUITS = ["Apple", "Banana", "Blueberry", "Cherry", "Grape"];

/** A searchable picker: `Command` inside a `Popover`, with `data-checked` drawing the tick on the current choice. */
export default function InPopover() {
  const [open, setOpen] = useState(false);
  const [fruit, setFruit] = useState("Apple");

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="fruit-picker">Fruit</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id="fruit-picker"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {fruit}
            <ChevronsUpDownIcon data-icon="inline-end" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label="Fruit"
          className="w-(--radix-popover-trigger-width) p-0"
        >
          <Command>
            <CommandInput placeholder="Search fruit" aria-label="Search fruit" />
            <CommandList>
              <CommandEmpty>No fruit found.</CommandEmpty>
              <CommandGroup>
                {FRUITS.map((item) => (
                  <CommandItem
                    key={item}
                    value={item}
                    data-checked={fruit === item}
                    onSelect={() => {
                      setFruit(item);
                      setOpen(false);
                    }}
                  >
                    {item}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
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
  FilePlusIcon,
  FolderPlusIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
} from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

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
              <CommandItem value="new file" onSelect={run}>
                <FilePlusIcon />
                New file
                <CommandShortcut>⌘N</CommandShortcut>
              </CommandItem>
              <CommandItem value="new folder" onSelect={run}>
                <FolderPlusIcon />
                New folder
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Go to">
              <CommandItem value="profile" onSelect={run}>
                <UserIcon />
                Profile
              </CommandItem>
              <CommandItem value="settings" onSelect={run}>
                <SettingsIcon />
                Settings
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
```

#### Results loaded elsewhere

Pass `shouldFilter={false}` and render the items you fetched. Mount `CommandLoading` while the
request runs and unmount it when the items arrive; it is the visible message, and it tells the
status region inside `Command` that results are on their way. Nothing else is needed for a screen
reader: the region says "Loading results", then "3 results" or "No results". `loadingLabel` and
`resultsLabel` on `Command` change the words, for another language.

Demo `examples/catalog/src/demos/command/async-search.tsx`:

```tsx
import * as React from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
} from "@robomous/ui-core";

const PAGES = [
  "Getting started",
  "Installation",
  "Theming",
  "Tokens",
  "Typography",
  "Accessibility",
  "Migration guide",
];

/** A stand-in for a request: resolves with the pages whose title contains the query. */
const search = (query: string) =>
  new Promise<string[]>((resolve) =>
    setTimeout(
      () => resolve(PAGES.filter((p) => p.toLowerCase().includes(query.toLowerCase()))),
      600,
    ),
  );

/**
 * Results loaded elsewhere: `shouldFilter={false}` stops cmdk filtering, and `CommandLoading` is
 * mounted while the request runs. The status region inside `Command` does the announcing: it says
 * "Loading results" while `CommandLoading` is there, then the count when the items arrive, with no
 * code of your own.
 */
export default function AsyncSearch() {
  const [query, setQuery] = React.useState("");
  const [items, setItems] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!query) return;
    let current = true;
    const timer = setTimeout(() => {
      setLoading(true);
      search(query).then((found) => {
        if (!current) return;
        setItems(found);
        setLoading(false);
      });
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <Command shouldFilter={false} className="w-full max-w-sm ring-1 ring-foreground/10">
      <CommandInput
        placeholder="Search the docs"
        value={query}
        onValueChange={(value) => {
          setQuery(value);
          if (!value) setItems([]);
        }}
      />
      <CommandList>
        {loading && <CommandLoading label="Searching">Searching…</CommandLoading>}
        {!loading && query && items.length === 0 && <CommandEmpty>No pages found.</CommandEmpty>}
        {!loading && items.length > 0 && (
          <CommandGroup heading="Pages">
            {items.map((item) => (
              <CommandItem key={item} value={item}>
                {item}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  );
}
```

### Guidelines

**Do**

- Group commands under short headings, and put the most-used group first.
- Write `value` in the words people type, and use `keywords` for aliases.
- Always render a `CommandEmpty`, so a search with no results says so.
- Mount a `CommandLoading` while results are fetched, so the reader hears that they are coming.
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

`Command` holds a visually hidden live region (`role="status"`, polite) that says how many items
match, "No results", or `loadingLabel` while a `CommandLoading` is mounted. It stays empty until the
reader types or a load starts, so opening a palette does not speak, and it speaks once the text has
held still for half a second, not on every key. cmdk's own empty message is not a live region, so
this is what tells a screen reader that nothing matched.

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
