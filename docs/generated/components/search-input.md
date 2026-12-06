# SearchInput

> A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.

```tsx
import { SearchInput } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** native HTML
- **Source:** `src/components/search-input.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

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
| `value` | `string` | — | — |
| `defaultValue` | `string` | — | — |
| `onValueChange` | `(value: string) => void` | — | — |
| `onClear` | `() => void` | — | Called after the clear button or Escape empties the field. |
| `shortcut` | `boolean` | `false` | Bind ⌘K / Ctrl+K to focus the field, and show the keys while it is empty. |
| `loading` | `boolean` | `false` | — |
| `icon` | `React.ReactNode` | — | Replaces the magnifier: a scope icon, a sparkle for an assistant search. |
| `placeholder` | `string` | `"Search…"` | — |
| `className` | `string` | — | — |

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
import { Avatar, AvatarFallback, AvatarImage, Button, SearchInput } from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";

/** The app header's search: the one field on the page that owns ⌘K, between the product's own navigation and actions. */
export default function Overview() {
  return (
    <header className="flex w-full max-w-2xl items-center gap-3 rounded-xl border p-2 pl-4">
      <span className="text-sm font-semibold tracking-tight">Robomous</span>
      <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
        <Button variant="ghost" size="sm">
          Datasets
        </Button>
        <Button variant="ghost" size="sm">
          Models
        </Button>
        <Button variant="ghost" size="sm">
          Fleet
        </Button>
      </nav>
      <SearchInput
        shortcut
        aria-label="Search the workspace"
        placeholder="Search datasets, models, robots…"
        className="flex-1"
      />
      <Button variant="ghost" size="icon" aria-label="Notifications">
        <BellIcon />
      </Button>
      <Avatar size="sm">
        <AvatarImage src="/assets/people/sofia-brennan.svg" alt="Sofia Brennan" />
        <AvatarFallback>SB</AvatarFallback>
      </Avatar>
    </header>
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
      <Label htmlFor="si-datasets">Datasets</Label>
      <SearchInput id="si-datasets" defaultValue="pallet" placeholder="Search datasets…" />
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
import { Badge, Kbd, KbdGroup, SearchInput } from "@robomous/ui-core";
import { useState } from "react";

const robots = [
  { id: "rb-07", name: "Atlas", site: "Monterrey DC-2", battery: 82 },
  { id: "rb-12", name: "Kestrel", site: "Guadalajara DC-1", battery: 64 },
  { id: "rb-19", name: "Orca", site: "Laredo Cross-dock", battery: 37 },
];

/** Press ⌘K (Ctrl+K elsewhere) anywhere on the page to focus the field; the keys show while it is empty. */
export default function Shortcut() {
  const [query, setQuery] = useState("");
  const shown = robots.filter((robot) =>
    `${robot.id} ${robot.name} ${robot.site}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Fleet</h3>
        <Badge variant="secondary" className="tabular-nums">
          24 robots
        </Badge>
      </div>
      <SearchInput
        shortcut
        value={query}
        onValueChange={setQuery}
        aria-label="Search robots"
        placeholder="Search robots…"
      />
      <ul className="flex flex-col divide-y rounded-lg border">
        {shown.map((robot) => (
          <li key={robot.id} className="flex items-center gap-3 px-3 py-2">
            <span className="font-mono">{robot.id}</span>
            <span className="font-medium">{robot.name}</span>
            <span className="truncate text-muted-foreground">{robot.site}</span>
            <span className="ml-auto text-muted-foreground tabular-nums">{robot.battery}%</span>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-3 py-6 text-center text-muted-foreground">No robots match.</li>
        )}
      </ul>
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

const sites = ["Monterrey DC-2", "Guadalajara DC-1", "Laredo Cross-dock", "Tijuana Hub"];

/** A search in the page and another in a dialog, both on ⌘K. While the dialog is open its field owns the key; Escape clears typed text first, then closes the dialog. */
export default function InDialog() {
  const [query, setQuery] = useState("");
  const [site, setSite] = useState("");
  const [open, setOpen] = useState(false);
  const shown = sites.filter((name) => name.toLowerCase().includes(site.trim().toLowerCase()));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SearchInput
        shortcut
        value={query}
        onValueChange={setQuery}
        aria-label="Search robots"
        placeholder="Search robots…"
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="self-start">
            Choose a site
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
            <DialogTitle>Choose a site</DialogTitle>
            <DialogDescription>Robots are assigned to one site at a time.</DialogDescription>
          </DialogHeader>
          <SearchInput
            shortcut
            value={site}
            onValueChange={setSite}
            aria-label="Search sites"
            placeholder="Search sites…"
          />
          <ul className="flex flex-col divide-y rounded-lg border">
            {shown.map((name) => (
              <li key={name} className="px-3 py-2">
                {name}
              </li>
            ))}
            {shown.length === 0 && (
              <li className="px-3 py-6 text-center text-muted-foreground">No sites match.</li>
            )}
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
import { Badge, SearchInput } from "@robomous/ui-core";
import { useState } from "react";

const still = (name: string) => `/assets/frames/${name}.svg`;

const cameras = [
  { id: "cam-b07", name: "Dock A", online: true, image: still("dock") },
  { id: "cam-a12", name: "Aisle 14", online: true, image: still("aisle") },
  { id: "cam-c03", name: "Sorting line", online: true, image: still("conveyor") },
  { id: "cam-f02", name: "Bay B11", online: false, image: still("floor") },
  { id: "cam-a09", name: "Cold storage", online: false, image: still("aisle-night") },
];

/** Controlled with `value` and `onValueChange`, filtering a list as the reader types and announcing the count. */
export default function WithResults() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = cameras.filter((camera) =>
    `${camera.id} ${camera.name}`.toLowerCase().includes(needle),
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchInput
        value={query}
        onValueChange={setQuery}
        aria-label="Search cameras"
        placeholder="Search cameras…"
      />
      <p role="status" className="text-muted-foreground tabular-nums">
        {shown.length} of {cameras.length} cameras
      </p>
      <ul className="flex flex-col gap-1 rounded-lg border p-1">
        {shown.map((camera) => (
          <li key={camera.id} className="flex items-center gap-3 rounded-md p-1.5">
            <img
              src={camera.image}
              alt=""
              width={64}
              height={36}
              loading="lazy"
              className={`aspect-video w-16 shrink-0 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 ${camera.online ? "" : "opacity-50 grayscale"}`}
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="font-medium">{camera.name}</span>
              <span className="font-mono text-muted-foreground">{camera.id}</span>
            </div>
            <Badge variant={camera.online ? "success" : "secondary"}>
              {camera.online ? "Online" : "Offline"}
            </Badge>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-3 py-6 text-center text-muted-foreground">No cameras match.</li>
        )}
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
import { useEffect, useState } from "react";

const still = (name: string) => `/assets/frames/${name}.svg`;

const sites = [
  { name: "Monterrey DC-2", robots: 9, image: still("dock") },
  { name: "Guadalajara DC-1", robots: 6, image: still("aisle") },
  { name: "Laredo Cross-dock", robots: 5, image: still("yard") },
  { name: "Querétaro Hub", robots: 4, image: still("floor") },
];

/** `loading` swaps the magnifier for a spinner and sets `aria-busy` while results are on their way; here every keystroke restarts a short fake request. */
export default function Loading() {
  const [query, setQuery] = useState("dc");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, [query]);

  const shown = sites.filter((site) =>
    site.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchInput
        value={query}
        onValueChange={setQuery}
        loading={loading}
        aria-label="Search sites"
        placeholder="Search sites…"
      />
      <p role="status" className="text-muted-foreground tabular-nums">
        {loading ? "Searching sites…" : `${shown.length} ${shown.length === 1 ? "site" : "sites"}`}
      </p>
      <ul className="flex flex-col gap-1 rounded-lg border p-1" aria-busy={loading}>
        {shown.map((site) => (
          // The stale rows stay at full contrast while the spinner and aria-busy say a
          // new result is on its way; faded text would fall below 4.5:1.
          <li key={site.name} className="flex items-center gap-3 rounded-md p-1.5">
            <img
              src={site.image}
              alt=""
              width={32}
              height={32}
              loading="lazy"
              className="size-8 shrink-0 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
            <span className="font-medium">{site.name}</span>
            <span className="ml-auto text-muted-foreground tabular-nums">{site.robots} robots</span>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-3 py-6 text-center text-muted-foreground">No sites match.</li>
        )}
      </ul>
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
import { Button, SearchInput } from "@robomous/ui-core";
import { SparklesIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const suggestions = ["Forklift near a person", "Empty shelf", "Blocked aisle"];

const frames = [
  { id: "frame-004812", still: "aisle" },
  { id: "frame-011390", still: "aisle-2" },
  { id: "frame-017206", still: "aisle-night" },
];

/** `icon` replaces the magnifier, for a search that works differently: an assistant that takes a question instead of keywords. */
export default function CustomIcon() {
  const [query, setQuery] = useState("Forklift near a person");

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SearchInput
        icon={<SparklesIcon aria-hidden />}
        value={query}
        onValueChange={setQuery}
        aria-label="Ask about pallet-detection"
        placeholder="Describe the frames you are looking for…"
      />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground">Try</span>
        {suggestions.map((suggestion) => (
          <Button key={suggestion} variant="outline" size="xs" onClick={() => setQuery(suggestion)}>
            {suggestion}
          </Button>
        ))}
      </div>
      {query ? (
        <div className="flex flex-col gap-2">
          <p role="status" className="text-muted-foreground tabular-nums">
            3 of 18,204 frames in pallet-detection
          </p>
          <div className="grid grid-cols-3 gap-2">
            {frames.map((frame) => (
              <figure key={frame.id} className="flex flex-col gap-1">
                <img
                  src={`/assets/frames/${frame.still}.svg`}
                  alt=""
                  width={160}
                  height={90}
                  loading="lazy"
                  className="aspect-video w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                />
                <figcaption className="font-mono text-muted-foreground">{frame.id}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
```

#### Disabled

Disabled while there is nothing to search yet, like a dataset that is still importing. The field
dims, drops the clear button, and the shortcut is not bound. Say when it will open, as the progress
line does here.

Demo `examples/catalog/src/demos/search-input/disabled.tsx`:

```tsx
import { Badge, Progress, SearchInput } from "@robomous/ui-core";

/** Disabled while there is nothing to search yet: a dataset still importing. The field dims, drops the clear button and leaves the shortcut unbound. */
export default function Disabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-3">
        <img
          src="/assets/frames/floor-2.svg"
          alt=""
          width={36}
          height={36}
          className="size-9 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <span className="font-mono font-medium">shelf-inspection-2026</span>
        <Badge variant="warning" className="ml-auto">
          Importing
        </Badge>
      </div>
      <SearchInput disabled shortcut aria-label="Search frames" placeholder="Search frames…" />
      <Progress value={62} aria-label="Import progress" />
      <p className="text-muted-foreground tabular-nums">
        7,720 of 12,480 frames imported. Search opens when it finishes.
      </p>
    </div>
  );
}
```

#### Read-only

A `readOnly` field keeps its text and can be focused, selected and copied, but nothing can change
it: there is no clear button, and Escape leaves the text alone and reaches whatever is around the
field.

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
addons are decorative, the clear button is labelled "Clear search", and `loading` sets `aria-busy`.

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
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
- [Combobox](combobox.md): A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.
