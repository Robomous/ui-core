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
  CommandHighlight,
  CommandFooter,
  commandLoadingVariants,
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
| `CommandDialog` | — | A `Command` in a modal dialog: the command palette. Its rows are a little taller and wider than inline ones. A palette toggled from the keyboard many times a day should pass `animated={false}`, so it opens and closes on the frame the key is pressed. |
| `CommandInput` | `command-input-wrapper`, `command-input` | — |
| `CommandList` | `command-list` | cmdk writes `role="listbox"` after the props it spreads, so a caller cannot override it. A listbox must own an option or a group, and while no item matches it owns only the `CommandEmpty` message, so the role is taken off the element for as long as the list is empty (axe `aria-required-children`). Its `aria-label` goes with the role, because a name is not allowed on an element with none (axe `aria-prohibited-attr`), which a list that starts empty, like one fed by a search, would show. |
| `CommandEmpty` | `command-empty` | — |
| `CommandLoading` | `command-loading`, `command-loading-row` | Shown while asynchronous items are on their way: mount it while loading and unmount it when the items arrive. The status region of the enclosing `Command` says `loadingLabel` for as long as it is mounted, so a screen reader hears that results are coming. Its children are the visible message, or the heading over the `skeleton` rows; cmdk hides them from assistive technology and names the `progressbar` with `label`. |
| `CommandGroup` | `command-group` | — |
| `CommandItem` | `command-item` | — |
| `CommandShortcut` | `command-shortcut` | — |
| `CommandSeparator` | `command-separator` | — |
| `CommandHighlight` | `command-highlight` | One element behind the selected row, in place of each row painting its own background. It slides to the next row (140ms, a transition, so a held arrow key retargets it mid-flight) only when a navigation key moved the selection; a pointer, a keystroke in the search or results that arrive move it on the same frame. Put it first inside `CommandList`, so it scrolls with the rows. It is decoration, hidden from assistive technology: `aria-selected` on the row says which is selected. |
| `CommandFooter` | `command-footer` | A band across the foot of a palette that lists the keys it answers to: the arrows, Enter and Escape, each with its word. Put it after `CommandList`. Its children follow the three, for a key of your own such as the shortcut that toggles the palette. |

Also exported: `commandLoadingVariants`.

## API

### Command

Accepts everything `React.ComponentProps<typeof CommandPrimitive>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `resultsLabel` | `(count: number) => string` | — | The sentence the status region speaks for a result count, for another language or another word than "results". Receives the number of matching items, which is `0` when none match. Defaults to "No results", "1 result" and "N results". |
| `loadingLabel` | `string` | `"Loading results"` | What the status region says while a `CommandLoading` is mounted. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandDialog

Accepts everything `React.ComponentProps<typeof Dialog>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Command Palette"` | The dialog's title. It is `sr-only`: nobody sees it, but it names the dialog for assistive technology. |
| `description` | `string` | `"Search for a command to run..."` | The dialog's description, `sr-only` like the title. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |
| `showCloseButton` | `boolean` | `false` | Shows the dialog's close button; a palette closes with Escape or a choice, so it is off by default. |
| `animated` | `boolean` | `true` | Plays the dialog's open and close animation, on the surface and on the scrim behind it. Turn it off for a palette toggled with a shortcut such as Cmd/Ctrl+K: it then appears and leaves on the frame the key is pressed, however soon it is pressed again. |

### CommandInput

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Input>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandList

Accepts everything `React.ComponentProps<typeof CommandPrimitive.List>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandEmpty

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Empty>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandLoading

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Loading>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"text" \| "skeleton"` | `"text"` | `text` shows its children as a centred message. `skeleton` draws `rows` placeholder rows shaped like the items on their way, under its children set as a group heading, so the list keeps its shape while it loads. |
| `rows` | `number` | `3` | How many placeholder rows the `skeleton` variant draws. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandGroup

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Group>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandItem

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandShortcut

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandSeparator

Accepts everything `React.ComponentProps<typeof CommandPrimitive.Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandHighlight

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CommandFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigateLabel` | `string` | `"Navigate"` | The word beside the arrow keys. |
| `selectLabel` | `string` | `"Select"` | The word beside Enter: what choosing a row does, such as "Open" or "Run". |
| `closeLabel` | `string \| null` | `"Close"` | The word beside Escape. `null` leaves the key out, for a list that Escape does not close. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `CommandLoading` `variant`: `text` (default), `skeleton`

## State

- `Command`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.
- `CommandDialog`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.
- `CommandInput`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `cmdk`
- **Composes:** `Dialog`, `InputGroup`, `Kbd`, `Skeleton`
- **`asChild`:** `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandLoading`, `CommandGroup`, `CommandItem`, `CommandSeparator`

## Guide

Demo `examples/catalog/src/demos/command/overview.tsx`:

```tsx
import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandHighlight,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandSeparator,
  CommandShortcut,
  Kbd,
  KbdGroup,
} from "@robomous/ui-core";
import {
  BotIcon,
  FolderKanbanIcon,
  type LucideIcon,
  PauseIcon,
  PlayIcon,
  RocketIcon,
  ScanLineIcon,
  ScrollTextIcon,
  SearchIcon,
  SearchXIcon,
  ServerIcon,
  WorkflowIcon,
} from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

type Kind = "project" | "robot" | "flow" | "environment";

const KIND: Record<Kind, { label: string; icon: LucideIcon }> = {
  project: { label: "Project", icon: FolderKanbanIcon },
  robot: { label: "Robot", icon: BotIcon },
  flow: { label: "Flow", icon: WorkflowIcon },
  environment: { label: "Environment", icon: ServerIcon },
};

const RECORDS: { id: string; kind: Kind; label: string; meta: string }[] = [
  { id: "almacen-norte", kind: "project", label: "almacen-norte", meta: "12 flows · 14 robots" },
  { id: "almacen-sur", kind: "project", label: "almacen-sur", meta: "8 flows · 9 robots" },
  { id: "AMR-07", kind: "robot", label: "AMR-07", meta: "almacen-norte · Aisle 4" },
  { id: "AMR-17", kind: "robot", label: "AMR-17", meta: "almacen-norte · Aisle 9" },
  { id: "AGV-05", kind: "robot", label: "AGV-05", meta: "almacen-sur · Outbound" },
  {
    id: "pallet-recount",
    kind: "flow",
    label: "pallet-recount-v3",
    meta: "almacen-norte · v3.4.1",
  },
  { id: "dock-replenish", kind: "flow", label: "dock-replenish", meta: "almacen-sur · v1.9.0" },
  { id: "production", kind: "environment", label: "production", meta: "us-east-1 · 23 robots" },
];

const RECENT = ["AMR-07", "almacen-norte", "pallet-recount"];

const ACTIONS: { id: string; label: string; icon: LucideIcon; keys: string[]; words: string }[] = [
  { id: "deploy", label: "Deploy flow", icon: RocketIcon, keys: ["⌘", "D"], words: "release ship" },
  { id: "pause", label: "Pause robot", icon: PauseIcon, keys: ["⌘", "⇧", "P"], words: "stop halt" },
  { id: "resume", label: "Resume robot", icon: PlayIcon, keys: ["⌘", "⇧", "R"], words: "start" },
  { id: "logs", label: "Open logs", icon: ScrollTextIcon, keys: ["⌘", "L"], words: "errors trace" },
  {
    id: "inspect",
    label: "Start inspection batch",
    icon: ScanLineIcon,
    keys: ["⌘", "I"],
    words: "scan recount",
  },
];

/** Every word of the query appears somewhere in the text. */
const matches = (query: string, text: string) =>
  query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.toLowerCase().includes(word));

/** A stand-in for the records endpoint: actions filter at once, records come back after 450ms. */
function useRecordSearch(query: string) {
  const [state, setState] = useState({ query: "", results: [] as typeof RECORDS });
  useEffect(() => {
    if (!query.trim()) return;
    const timer = setTimeout(() => {
      const results = RECORDS.filter((r) => matches(query, `${r.label} ${r.meta} ${r.kind}`));
      setState({ query, results });
    }, 450);
    return () => clearTimeout(timer);
  }, [query]);
  const searching = query.trim() !== "";
  const loading = searching && state.query !== query;
  return { loading, results: searching && !loading ? state.results : [] };
}

function Record({ record, onSelect }: { record: (typeof RECORDS)[number]; onSelect: () => void }) {
  const { icon: Icon, label } = KIND[record.kind];
  return (
    <CommandItem value={record.id} onSelect={onSelect}>
      <Icon />
      <span className="font-medium">{record.label}</span>
      <span className="truncate text-muted-foreground">{record.meta}</span>
      <span className="ml-auto shrink-0 text-[0.625rem] text-muted-foreground">{label}</span>
    </CommandItem>
  );
}

function Launcher({ onRun }: { onRun: (label: string) => void }) {
  const [query, setQuery] = useState("");
  const { loading, results } = useRecordSearch(query);
  const searching = query.trim() !== "";
  const actions = searching
    ? ACTIONS.filter((a) => matches(query, `${a.label} ${a.words}`))
    : ACTIONS.slice(0, 4);
  const recents = searching ? [] : RECORDS.filter((r) => RECENT.includes(r.id));
  const empty = searching && !loading && results.length === 0 && actions.length === 0;

  return (
    <Command shouldFilter={false} loop loadingLabel="Searching records">
      <CommandInput
        placeholder="Search records or run an action…"
        aria-label="Search records or run an action"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList aria-label="Results" className="max-h-80">
        <CommandHighlight />
        {empty && (
          <CommandEmpty className="flex flex-col items-center gap-1.5 py-8">
            <SearchXIcon className="size-5 text-muted-foreground" aria-hidden="true" />
            <span className="font-medium">No results for “{query.trim()}”</span>
            <span className="text-muted-foreground">
              Try a robot id like AMR-07, a flow or a project name.
            </span>
          </CommandEmpty>
        )}
        {actions.length > 0 && (
          <CommandGroup heading={searching ? "Actions" : "Suggested actions"}>
            {actions.map((action) => (
              <CommandItem key={action.id} value={action.id} onSelect={() => onRun(action.label)}>
                <action.icon />
                {action.label}
                <CommandShortcut>
                  <KbdGroup>
                    {action.keys.map((key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ))}
                  </KbdGroup>
                </CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {recents.length > 0 && (
          <CommandGroup heading="Recent">
            {recents.map((record) => (
              <Record key={record.id} record={record} onSelect={() => onRun(record.label)} />
            ))}
          </CommandGroup>
        )}
        {searching && actions.length > 0 && (loading || results.length > 0) && <CommandSeparator />}
        {loading && (
          <CommandLoading variant="skeleton" label="Searching records">
            Records
          </CommandLoading>
        )}
        {results.length > 0 && (
          <CommandGroup heading="Records">
            {results.map((record) => (
              <Record key={record.id} record={record} onSelect={() => onRun(record.label)} />
            ))}
          </CommandGroup>
        )}
      </CommandList>
      <CommandFooter selectLabel="Open">
        <span className="ml-auto flex items-center gap-1.5">
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
          Toggle
        </span>
      </CommandFooter>
    </Command>
  );
}

/**
 * A launcher: Cmd/Ctrl+K opens and closes it with no animation, actions come first, records arrive
 * from the search under a skeleton, and one highlight slides between rows on the arrow keys.
 */
export default function Overview() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.altKey) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        variant="outline"
        className="w-64 justify-start text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <SearchIcon data-icon="inline-start" />
        Search or jump to…
        <KbdGroup data-icon="inline-end" className="ml-auto">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <p className="text-muted-foreground" aria-live="polite">
        {last ? `Ran “${last}”` : "Press Cmd/Ctrl+K anywhere on the page."}
      </p>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        animated={false}
        title="Command palette"
        description="Search records or run an action."
      >
        <Launcher
          onRun={(label) => {
            setOpen(false);
            setLast(label);
          }}
        />
      </CommandDialog>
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
├─ CommandList
│  ├─ CommandHighlight
│  ├─ CommandEmpty
│  ├─ CommandLoading
│  ├─ CommandGroup
│  │  ├─ CommandItem
│  │  │  └─ CommandShortcut
│  │  └─ CommandItem
│  └─ CommandSeparator
└─ CommandFooter

CommandDialog
└─ Command
   └─ … (as above)
```

### Examples

#### The launcher

The hero above is a palette for a reader who already knows what they want and arrives by the
keyboard. Cmd/Ctrl+K opens and closes it, and `animated={false}` on `CommandDialog` takes the
animation off the surface and the scrim, because a palette toggled a hundred times a day should
appear on the frame the key goes down. One flat list puts the actions first, then the records the
search brings back; `CommandLoading variant="skeleton"` holds their place while they load, and an
empty search says what to try.

`CommandHighlight`, first inside `CommandList`, is one element behind the selected row, in place of
each row painting its own. It slides to the next row in 140ms when the arrow keys move the
selection, and a held key retargets it mid-flight; the pointer, typing and results that arrive move
it on the same frame, because there the reader's eye is already on the row. `CommandFooter` lists
the keys the palette answers to. Put each shortcut's `Kbd`s in a `CommandShortcut`, so they stay
legible on the highlighted row.

#### Keywords

Typing filters the list, and `keywords` lets an item match words that are not in its text: "fruit"
finds every fruit here.

Demo `examples/catalog/src/demos/command/keywords.tsx`:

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
export default function Keywords() {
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
`resultsLabel` on `Command` change the words, for another language. `variant="skeleton"` draws
`rows` placeholder rows shaped like the items instead of a message, with its children as their
group heading, as the launcher does for its records.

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

### Large and remote collections

cmdk mounts every item, and it cannot be windowed: its arrow keys walk the mounted nodes, so
virtualizing from outside would break the keyboard. Measured in Chromium with one group of items
(ADR 0001, *Combobox and Command evaluation*; `scripts/bench-combobox-command.ts`, compare runs on
one machine):

| Items | Mounts in | A key that keeps every match | All items back | Frames over 50 ms |
| --- | --- | --- | --- | --- |
| 1,000 | about 36 ms | about 19 ms | about 30 ms | 0 |
| 10,000 | about 235 ms | about 110 ms | about 175 ms | 10 |

cmdk's README puts the ceiling at 2,000–3,000 items. Past it, filter and cap the list yourself, or
filter on the server. A palette rarely has that many commands; a list of records does.

#### Cap the results

Pass `shouldFilter={false}` and cmdk renders exactly what you give it. Hold the search in state
with `value` and `onValueChange` on `CommandInput`, filter the collection yourself and mount the
first 100 matches. Every step then stays under about 36 ms at 10,000 items, and nothing is added to
the bundle. Say that the list is capped, so a short list is not read as a short collection.

Demo `examples/catalog/src/demos/command/large-collection.tsx`:

```tsx
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@robomous/ui-core";
import { useMemo, useState } from "react";

const WORDS = ["Café", "Crème", "Jalapeño", "Pâté", "Tomato"];
const ITEMS = Array.from(
  { length: 10_000 },
  (_, index) => `${WORDS[index % WORDS.length]} ${index + 1}`,
);
const LIMIT = 100;

/** Lowercases and drops accents, so "cafe" finds "Café". */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * With `shouldFilter={false}` cmdk renders what it is given, so the demo filters 10,000 items itself
 * and mounts only the first 100 matches.
 */
export default function LargeCollection() {
  const [search, setSearch] = useState("");
  const matches = useMemo(() => {
    const query = fold(search.trim());
    return ITEMS.filter((item) => fold(item).includes(query));
  }, [search]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Command shouldFilter={false} className="ring-1 ring-foreground/10">
        <CommandInput
          value={search}
          onValueChange={setSearch}
          placeholder="Search 10,000 items"
          aria-label="Search 10,000 items"
        />
        <CommandList>
          <CommandEmpty>Nothing matches.</CommandEmpty>
          <CommandGroup>
            {matches.slice(0, LIMIT).map((item) => (
              <CommandItem key={item} value={item}>
                {item}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
      <p className="text-muted-foreground tabular-nums">
        {matches.length > LIMIT
          ? `Showing the first ${LIMIT} of ${matches.length.toLocaleString("en-US")} matches.`
          : `${matches.length.toLocaleString("en-US")} matches.`}
      </p>
    </div>
  );
}
```

For a collection on a server, replace `matches` with the response to a request keyed by the
search, and abort the previous request in the effect's cleanup, as in
[Combobox, *Filter on the server*](/components/combobox#filter-on-the-server). Mount
`CommandLoading` while the request is in flight, as in *Results loaded elsewhere*, so the reader
hears that results are coming.

#### `value` or `keywords`

The filter reads an item's `value` and its `keywords`, never the text you render. An item
`<CommandItem value="rb-04">Nova</CommandItem>` is not found by "nova". Choose one of two:

- Make `value` the words a reader types, and keep the identifier in a closure:
  `<CommandItem value={robot.name} onSelect={() => open(robot.id)}>`.
- Keep an identifier as `value` and put the label, and any synonym, in `keywords`:
  `<CommandItem value={robot.id} keywords={[robot.name, robot.site]}>`.

`value` is also what `onSelect` receives.

#### Fold accents

cmdk's filter does not fold accents: "cafe" does not find "Café". Pass a `filter` that does. It
receives the item's `value`, the search and the item's `keywords`, and returns a score, where 0
hides the item and anything above it shows it, best first.

```tsx
const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function foldedFilter(value: string, search: string, keywords?: string[]) {
  const haystack = fold([value, ...(keywords ?? [])].join(" "));
  return haystack.includes(fold(search.trim())) ? 1 : 0;
}

<Command filter={foldedFilter}>{/* … */}</Command>;
```

It matches a contiguous substring, not cmdk's fuzzy score (`ubc` finds "Upload a batch"), and every
match scores the same, so items stay in the order you wrote them. The large-collection demo above
folds the same way for its own filter.

### Guidelines

**Do**

- Group commands under short headings, and put the most-used group first.
- Write `value` in the words people type, and use `keywords` for aliases.
- Always render a `CommandEmpty`, so a search with no results says so.
- Mount a `CommandLoading` while results are fetched, so the reader hears that they are coming.
- Past 2,000 items, filter and cap the list yourself with `shouldFilter={false}`.
- Close the dialog or popover in `onSelect` once the command has run.
- Pass `animated={false}` to a `CommandDialog` that a shortcut toggles.

**Don't**

- Don't use a command list for a short, fixed choice; use a `Select` or `RadioGroup`.
- Don't make the palette the only route to an action; it is a shortcut.
- Don't put form fields in the list; items run or choose, they don't edit.
- Don't hide `CommandInput`; the field is what the reader's focus lives in.
- Don't give rows a selected background of their own next to a `CommandHighlight`.

### Accessibility

cmdk renders the field as a `combobox` and the list as a `listbox` of `option`s, and keeps focus in
the field while the highlighted option moves through `aria-activedescendant`. `CommandDialog` is a
Radix Dialog, so focus is trapped and restored on close. `CommandHighlight` is `aria-hidden`: the
selected option's `aria-selected` is what a screen reader follows, and under reduced motion the
highlight does not slide.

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
