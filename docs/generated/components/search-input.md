# SearchInput

> A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.

```tsx
import { SearchInput } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** native HTML
- **Source:** `src/components/search-input.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

The reader narrows a list or looks something up by typing, and the field needs a clear button, Escape to clear and perhaps a ⌘K shortcut.

## When not to use

For results that are actions to run, use Command. For choosing one value from a long list, use Combobox.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `SearchInput` | `search-input` | A search field: the magnifier ahead, a clear button once there is something to clear, Escape to clear from the keyboard. `shortcut` binds ⌘K / Ctrl+K to focus it and shows the keys while the field is empty; `loading` swaps the magnifier for a spinner while results are on their way. `ref` is the `<input>`. With several `shortcut` fields mounted, the newest visible, enabled one owns ⌘K. A `readOnly` field has no clear button and Escape leaves its text alone. Escape on an empty field is not handled, so it reaches a containing dialog. |

## API

### SearchInput

Accepts everything `Omit<React.ComponentProps<"input">, "type" | "value" | "defaultValue">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | The text in the field, to control it. Pair it with `onValueChange`. |
| `defaultValue` | `string` | — | The text a field that is not controlled starts with. |
| `onValueChange` | `(value: string) => void` | — | Runs with the new text on every change, including the clear button and Escape. |
| `onClear` | `() => void` | — | Called after the clear button or Escape empties the field. |
| `shortcut` | `boolean` | `false` | Bind ⌘K / Ctrl+K to focus the field, and show the keys while it is empty. |
| `loading` | `boolean` | `false` | Swaps the magnifier for a spinner while results are on their way. |
| `placeholder` | `string` | `"Search…"` | The hint shown while the field is empty. |
| `icon` | `React.ReactNode` | — | Replaces the magnifier: a scope icon, a sparkle for an assistant search. |
| `clearLabel` | `string` | `"Clear search"` | The accessible name of the clear button, which holds only an icon. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `SearchInput`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `InputGroup`, `Kbd`, `Spinner`

## Guide

Demo `examples/catalog/src/demos/search-input/overview.tsx`:

```tsx
import { SearchInput } from "@robomous/ui-core";

/** A search field with the magnifier ahead and a placeholder that says what is searched. */
export default function Overview() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput aria-label="Search" placeholder="Search…" />
    </div>
  );
}
```

### Usage

```tsx
import { SearchInput } from "@robomous/ui-core";
import { useState } from "react";

export function DatasetSearch() {
  const [query, setQuery] = useState("");

  return (
    <SearchInput
      value={query}
      onValueChange={setQuery}
      aria-label="Search datasets"
      placeholder="Search datasets…"
    />
  );
}
```

> **Note: Controlled or not, your choice**
>
> It keeps its own value until you pass `value`. Use `onValueChange` to receive the text as a string
> rather than an event, and `onClear` to react after the clear button or Escape empties the field.

### Composition

```text
SearchInput
└─ InputGroup
   ├─ InputGroupAddon (magnifier · spinner · icon)
   ├─ InputGroupInput (type="search")
   └─ InputGroupAddon (clear button · ⌘K hint)
```

### Examples

#### Clear and Escape

Once there is text, a clear button appears at the end; Escape does the same from the keyboard, then
returns focus to the field so the reader can type again. The browser's own clear glyph is hidden,
so there is only one.

Demo `examples/catalog/src/demos/search-input/default.tsx`:

```tsx
import { Kbd, Label, SearchInput } from "@robomous/ui-core";

/** Type something: a clear button appears at the end, and Escape empties the field and keeps focus in it. */
export default function Default() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="si-search">Search</Label>
      <SearchInput id="si-search" defaultValue="Report" placeholder="Search…" />
      <p className="flex items-center gap-1.5 text-muted-foreground">
        Press <Kbd>Esc</Kbd> to clear the search.
      </p>
    </div>
  );
}
```

#### With a shortcut

`shortcut` binds ⌘K (Ctrl+K elsewhere) to focus the field and shows the keys while it is empty.
The hint gives way to the clear button as soon as there is text. Bind it on the page's main search
only.

Only one field owns the key at a time: the most recently mounted enabled field that is visible. A
disabled field, a hidden one and one without `shortcut` never take it. Only the owner calls
`preventDefault`, so when no field is visible the browser keeps its own ⌘K. The rule exists for a
field that opens over the page: a search in a dialog takes ⌘K while the dialog is open and hands it
back to the page's field when it closes. A read-only field still takes the shortcut, since it can
be focused and read.

Demo `examples/catalog/src/demos/search-input/shortcut.tsx`:

```tsx
import { Kbd, KbdGroup, SearchInput } from "@robomous/ui-core";

/** Press ⌘K (Ctrl+K elsewhere) anywhere on the page to focus the field; the keys show while it is empty. */
export default function Shortcut() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <SearchInput shortcut aria-label="Search" placeholder="Search…" />
      <p className="flex items-center gap-1.5 text-muted-foreground">
        Press{" "}
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>{" "}
        from anywhere on the page.
      </p>
    </div>
  );
}
```

#### Inside a dialog

Escape clears the text first. On an empty field it is left alone: the field neither prevents the
event nor stops it, so the dialog closes. A Radix dialog listens for Escape before the field does,
so to make the first Escape clear typed text and only the next one close the dialog, cancel the
dialog's own Escape while the field has text, as `onEscapeKeyDown` does here. The field clears
either way.

Demo `examples/catalog/src/demos/search-input/in-dialog.tsx`:

```tsx
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  SearchInput,
} from "@robomous/ui-core";
import { useState } from "react";

const items = ["Option 1", "Option 2", "Option 3", "Option 4"];

/** A search in the page and another in a dialog, both on ⌘K; Escape clears typed text first, then closes the dialog. */
export default function InDialog() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const shown = items.filter((item) => item.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SearchInput shortcut aria-label="Search page" placeholder="Search page…" />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="self-start">
            Open dialog
          </Button>
        </DialogTrigger>
        <DialogContent
          // Escape clears typed text first; only on an empty field does it close the dialog.
          onEscapeKeyDown={(event) => {
            if (event.target instanceof HTMLInputElement && event.target.value) {
              event.preventDefault();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>Search dialog</DialogTitle>
            <DialogDescription>Filter the options below.</DialogDescription>
          </DialogHeader>
          <SearchInput
            shortcut
            value={query}
            onValueChange={setQuery}
            aria-label="Search items"
            placeholder="Search items…"
          />
          <ul className="flex flex-col gap-1">
            {shown.map((item) => (
              <li key={item}>{item}</li>
            ))}
            {shown.length === 0 && <li className="text-muted-foreground">No items match.</li>}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

#### Filtering a list

Own the query with `value` and `onValueChange`, then derive the list from it. Announce the count
with `role="status"` so a screen reader hears the result of each keystroke, and say what an empty
result means.

Demo `examples/catalog/src/demos/search-input/with-results.tsx`:

```tsx
import { SearchInput } from "@robomous/ui-core";
import { useState } from "react";

const items = ["Apple", "Banana", "Cherry", "Grape", "Lemon"];

/** Controlled with `value` and `onValueChange`, filtering a list as the reader types and announcing the count. */
export default function WithResults() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = items.filter((item) => item.toLowerCase().includes(needle));

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchInput
        value={query}
        onValueChange={setQuery}
        aria-label="Search items"
        placeholder="Search items…"
      />
      <p role="status" className="text-muted-foreground tabular-nums">
        {shown.length} of {items.length} items
      </p>
      <ul className="flex flex-col gap-1">
        {shown.map((item) => (
          <li key={item}>{item}</li>
        ))}
        {shown.length === 0 && <li className="text-muted-foreground">No items match.</li>}
      </ul>
    </div>
  );
}
```

#### Loading

`loading` swaps the magnifier for a spinner and sets `aria-busy` while results are on their way,
which is the right feedback for a search that calls the server. Debounce the request, not the
typing.

Demo `examples/catalog/src/demos/search-input/loading.tsx`:

```tsx
import { SearchInput } from "@robomous/ui-core";

/** `loading` swaps the magnifier for a spinner and sets `aria-busy` while results are on their way. */
export default function Loading() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput loading defaultValue="Report" aria-label="Search" placeholder="Search…" />
    </div>
  );
}
```

#### Custom icon

`icon` replaces the magnifier for a search that works differently: a scope, a filter, an assistant
that takes a question instead of keywords. Change the placeholder to match, and offer a few
suggestions, since a blank prompt is harder to start than a keyword box.

Demo `examples/catalog/src/demos/search-input/custom-icon.tsx`:

```tsx
import { SearchInput } from "@robomous/ui-core";
import { SparklesIcon } from "@robomous/ui-core/icons";

/** `icon` replaces the magnifier, for a search that works differently from a keyword box. */
export default function CustomIcon() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput
        icon={<SparklesIcon aria-hidden />}
        aria-label="Ask a question"
        placeholder="Ask a question…"
      />
    </div>
  );
}
```

#### Disabled

Disabled while there is nothing to search yet. The field dims, drops the clear button, and the
shortcut is not bound. Say when it will open, in nearby text.

Demo `examples/catalog/src/demos/search-input/disabled.tsx`:

```tsx
import { SearchInput } from "@robomous/ui-core";

/** Disabled, the field dims, drops the clear button and leaves the shortcut unbound. */
export default function Disabled() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput disabled shortcut aria-label="Search" placeholder="Search…" />
    </div>
  );
}
```

#### Read-only

A `readOnly` field keeps its text and can be focused, selected and copied, but nothing can change
it: there is no clear button, and Escape leaves the text alone and reaches whatever is around the
field.

Demo `examples/catalog/src/demos/search-input/read-only.tsx`:

```tsx
import { SearchInput } from "@robomous/ui-core";

/** Read-only keeps the text focusable and selectable, with no clear button and no Escape to clear. */
export default function ReadOnly() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput readOnly defaultValue="Report" aria-label="Search" />
    </div>
  );
}
```

### Guidelines

**Do**

- Say what is searched in the placeholder: "Search robots…", not "Search…".
- Name the field with `aria-label`, `aria-labelledby` or a `<label>`: the placeholder is a hint, not a name.
- Bind `shortcut` on one field per page at most.
- Use `Command` when the results are actions to run rather than a list to narrow.

**Don't**

- Don't bind `shortcut` on several fields of the same page; only the newest visible one answers.
- Don't fire a request on every keystroke without debouncing it.
- Don't leave an empty result blank; say that nothing matched.
- Don't add your own clear button; there is one already.

### Accessibility

An `<input type="search">` inside an `InputGroup`, so it is exposed as a search box. The icon
addons are decorative, the clear button is labelled "Clear search" (`clearLabel` changes it for
another language), and `loading` sets `aria-busy`.

The field adds no name of its own, and a placeholder is not one: pass `aria-label` or
`aria-labelledby`, or point a `<label>` at it with `id`. `ref` is the `<input>`, so a consumer can
focus it; the component keeps working with it. A read-only field has no clear button and a
disabled one is out of the tab order.

| Key | Action |
| --- | --- |
| Cmd+K / Ctrl+K | Focuses the field when `shortcut` is on. |
| Escape | Clears the text and keeps focus in the field. On an empty or read-only field it does nothing and is not prevented, so a containing dialog closes. |
| Tab | Moves from the field to the clear button when it is shown. |

## Related

- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
- [Combobox](combobox.md): A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.
