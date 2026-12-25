# Empty

> The panel that says what is missing and what to do about it, in place of a blank list.

```tsx
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
  EmptyGhost,
  EmptyGhostSlot,
  EmptyDragItem,
} from "@robomous/ui-core";
import type { EmptyGhostShape, EmptyShortcuts } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML, HTML drag and drop
- **Source:** `src/components/empty.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A list, a table or a page has nothing to show yet, and the reader needs to know what is missing and what to do about it.

## When not to use

For a failure, use ErrorMessage or Alert. For content that is still loading, use Skeleton.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Empty` | `empty` | — |
| `EmptyHeader` | `empty-header` | — |
| `EmptyTitle` | `empty-title` | — |
| `EmptyDescription` | `empty-description` | — |
| `EmptyContent` | `empty-content` | — |
| `EmptyMedia` | `empty-icon` | — |
| `EmptyGhost` | `empty-ghost-slot`, `empty-ghost`, `empty-ghost-list` | — |
| `EmptyGhostSlot` | `empty-ghost-slot` | — |
| `EmptyDragItem` | `empty-drag-item` | — |

Also exported: `EmptyGhostShape`, `EmptyShortcuts`.

## API

### Empty

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `shortcuts` | `EmptyShortcuts` | — | Keys that do what a button in the empty state does, heard while focus is inside it: `{ n: createProject, Backspace: undo }`. A key is ignored while the reader types in a field, with ⌘, Ctrl or Alt held, when it repeats, or when a handler inside already took it. Show the key beside its button with `Kbd`, so a sighted reader can find it. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### EmptyHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### EmptyTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### EmptyDescription

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### EmptyContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### EmptyMedia

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "icon"` | `"default"` | `default` leaves the media bare, for an illustration; `icon` sets a glyph on a muted tile. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### EmptyGhost

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `shape` | `"cards" \| "rows" \| "tiles" \| "table"` | `"cards"` | The layout of the content the silhouette stands in for: `cards` is a two-column grid of cards, `rows` a list, `tiles` a three-column grid of small places (docks, seats, bays), and `table` a table's header and rows inside one frame. |
| `slots` | `number` | — | How many slots the silhouette draws when it has no children: 4 `cards`, 4 `rows`, 6 `tiles`, 2 `table` rows. Draw as many as fill the space the content will take. |
| `targets` | `number` | `1` | How many of the first drawn slots a drop fills; they light up while a file is over the silhouette. Only for a drawn silhouette: with `EmptyGhostSlot` children, each slot shows its own drop. |
| `hint` | `React.ReactNode` | — | What appears in the lit slots while a file is over the silhouette: "Your project, here". Only for a drawn silhouette, like `targets`. |
| `accept` | `string` | — | The files the silhouette takes, as `<input accept>` writes them: `".yaml,.yml"`. Left out, it takes every file. |
| `onFileDrop` | `(files: File[]) => void` | — | Called with the dropped files that match `accept`. Setting it makes the silhouette a drop target for files. |
| `onFileReject` | `(files: File[]) => void` | — | Called with the dropped files that don't match `accept`, after they are announced. |
| `onRecordDrop` | `(value: string) => void` | — | Called with the key of a record (`EmptyDragItem`'s `value`) dropped on the silhouette. |
| `rejectedLabel` | `(names: string[], accept: string \| undefined) => string` | `defaultRejectedLabel` | The sentence a screen reader hears when files are rejected. The English default names the files and what `accept` takes; replace it to translate. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### EmptyGhostSlot

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `filled` | `boolean` | `false` | Whether content has landed in the slot. It turns solid, and when it turns from `false` to `true` it pops into place once (not under reduced motion). |
| `onRecordDrop` | `(value: string) => void` | — | Called with the key of a record (`EmptyDragItem`'s `value`) dropped on the slot. Setting it makes an empty slot a drop target; a filled one takes nothing. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### EmptyDragItem

Accepts everything `Omit<React.ComponentProps<typeof Button>, "value" | "asChild">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` (required) | `string` | — | The key of the record it carries: what a slot's or the silhouette's `onRecordDrop` receives. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `EmptyMedia` `variant`: `default` (default), `icon`
- `EmptyGhost` `shape`: `cards` (default), `rows`, `tiles`, `table`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`

## Guide

Demo `examples/catalog/src/demos/empty/overview.tsx`:

```tsx
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { InboxIcon } from "@robomous/ui-core/icons";

/** Say what belongs here, why it is empty, and the single next step. */
export default function Overview() {
  return (
    <Empty className="w-full max-w-md border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Create a project and it will show up here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Create project</Button>
      </EmptyContent>
    </Empty>
  );
}
```

### Usage

```tsx
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { TimerIcon } from "@robomous/ui-core/icons";

export function NoRuns() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TimerIcon />
        </EmptyMedia>
        <EmptyTitle>No training runs yet</EmptyTitle>
        <EmptyDescription>Start a run to fine-tune detector-v3.2.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Start a run</Button>
      </EmptyContent>
    </Empty>
  );
}
```

> **Note: The dashed border is opt-in**
>
> `Empty` sets `border-dashed` but no border width, so by itself it draws no edge. Add `border` to
> make it read as an empty container, and leave it off when the panel already sits inside a card
> or a bordered list.

### Composition

```text
Empty
├─ EmptyHeader
│  ├─ EmptyMedia            variant="default" | "icon"
│  ├─ EmptyTitle
│  └─ EmptyDescription
├─ EmptyContent             optional, the action or actions
│  └─ EmptyDragItem         optional, a record the reader drags onto a slot (a button too)
└─ EmptyGhost               optional, shape="cards" | "rows" | "tiles" | "table"
   └─ EmptyGhostSlot        optional, when the slots are the content the reader fills
```

`Empty` takes `shortcuts`, keys that do what its buttons do while focus is inside it.

### Examples

#### Icon media

`EmptyMedia` with `variant="icon"` sets the icon in a muted square, the usual mark for a first-run
state. `EmptyContent` holds the action that resolves the panel, so the way forward is the last thing
the reader sees.

Demo `examples/catalog/src/demos/empty/icon.tsx`:

```tsx
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { InboxIcon, PlusIcon } from "@robomous/ui-core/icons";

/** `EmptyMedia` `variant="icon"` sets the icon in a muted square; `EmptyContent` holds the one action that resolves the panel. */
export default function Icon() {
  return (
    <Empty className="w-full max-w-md border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>No items yet</EmptyTitle>
        <EmptyDescription>Add your first item to get started.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>
          <PlusIcon data-icon="inline-start" />
          Add item
        </Button>
      </EmptyContent>
    </Empty>
  );
}
```

#### Default media

`variant="default"` leaves the icon unstyled, for a larger mark that carries the panel on its own
rather than sitting in a chip. Size and colour come from the icon's own `className`.

Demo `examples/catalog/src/demos/empty/default-media.tsx`:

```tsx
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@robomous/ui-core";
import { InboxIcon } from "@robomous/ui-core/icons";

/** `variant="default"` leaves the icon unstyled, for a larger mark that carries the panel on its own instead of sitting in a chip. */
export default function DefaultMedia() {
  return (
    <Empty className="w-full max-w-md border border-dashed">
      <EmptyHeader>
        <EmptyMedia>
          <InboxIcon className="size-10 text-muted-foreground" />
        </EmptyMedia>
        <EmptyTitle>No messages</EmptyTitle>
        <EmptyDescription>New messages will appear here.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
```

#### More than one way in

When there are two real routes forward, put both in `EmptyContent`. Make the first the primary
action and the second an `outline` button, so the choice has an obvious default.

Demo `examples/catalog/src/demos/empty/actions.tsx`:

```tsx
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { FolderIcon, UploadIcon } from "@robomous/ui-core/icons";

/** Two ways in: the primary action first, a quieter alternative beside it. */
export default function Actions() {
  return (
    <Empty className="w-full max-w-md border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderIcon />
        </EmptyMedia>
        <EmptyTitle>No files yet</EmptyTitle>
        <EmptyDescription>Upload a file, or import one from another source.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        <Button>
          <UploadIcon data-icon="inline-start" />
          Upload
        </Button>
        <Button variant="outline">Import</Button>
      </EmptyContent>
    </Empty>
  );
}
```

#### No results

A filtered list that matches nothing is not an error. Say why it is empty and offer to undo the
cause, here a `Clear filters` button. A panel with nothing to do can leave `EmptyContent` out.

Demo `examples/catalog/src/demos/empty/no-results.tsx`:

```tsx
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const items = ["Option 1", "Option 2", "Option 3"];

/** A filtered list with no matches: explain why it is empty, and let the reader undo the cause. */
export default function NoResults() {
  const [filtered, setFiltered] = useState(true);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {filtered ? (
        <Empty className="border py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>No results found</EmptyTitle>
            <EmptyDescription>Try a different search, or clear the filters.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" size="sm" onClick={() => setFiltered(false)}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <ul className="flex flex-col divide-y rounded-lg border text-sm">
            {items.map((item) => (
              <li key={item} className="px-3 py-2.5">
                {item}
              </li>
            ))}
          </ul>
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => setFiltered(true)}
          >
            Apply filters
          </Button>
        </>
      )}
    </div>
  );
}
```

#### Compact

`Empty` is generous by default, with `py-16`. Inside a popover, a sidebar or a small card, override
the padding with `className` and shrink the title to match the surface around it.

Demo `examples/catalog/src/demos/empty/compact.tsx`:

```tsx
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";

/** In a small surface, trim the padding with `className` and the panel shrinks to fit. */
export default function Compact() {
  return (
    <Empty className="w-full max-w-xs border px-4 py-8">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BellIcon />
        </EmptyMedia>
        <EmptyTitle className="text-sm">You're all caught up</EmptyTitle>
        <EmptyDescription>New notifications will land here.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
```

#### The silhouette of what is coming

`EmptyGhost` draws the dashed outline of the content that will fill the space, laid out as that
content will be: `cards`, `rows`, `tiles` or `table`. It is static, with no shimmer, so it never
reads as loading, and it fades toward the bottom so the message above stays the lead. It fades in
once when it appears and never loops. It is a drawing, hidden from screen readers; the copy above
it says what belongs here.

Demo `examples/catalog/src/demos/empty/ghost-shapes.tsx`:

```tsx
import {
  Empty,
  EmptyDescription,
  EmptyGhost,
  EmptyHeader,
  EmptyTitle,
  type EmptyGhostShape,
} from "@robomous/ui-core";

const SHAPES: { shape: EmptyGhostShape; title: string; description: string }[] = [
  { shape: "cards", title: "No projects yet", description: "Projects show up here as cards." },
  { shape: "rows", title: "No robots match", description: "Matching robots are listed here." },
  { shape: "tiles", title: "No robots in zone C", description: "Its six docks are free." },
  { shape: "table", title: "No batches yet", description: "Inspection batches fill this table." },
];

/** One silhouette per layout: each draws the outline of the content it stands in for. */
export default function GhostShapes() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {SHAPES.map(({ shape, title, description }) => (
        <Empty key={shape} className="gap-4 border px-4 py-5">
          <EmptyHeader>
            <EmptyTitle className="text-sm/5">{title}</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
          </EmptyHeader>
          <EmptyGhost shape={shape} />
        </Empty>
      ))}
    </div>
  );
}
```

#### Fill it with a file

With `onFileDrop`, the silhouette takes a dropped file. `accept` names the files it takes, as
`<input accept>` does; the first `targets` slots light up and show `hint` while a file is over it.
A file `accept` refuses goes to `onFileReject`, and a screen reader hears why (`rejectedLabel`
rewords it). While the silhouette is on the page, a file dropped beside it does nothing, instead
of the browser opening it.

Dragging is never the only way. A drag needs a pointer, and native drag and drop is unreliable on
touch screens, so every drop has a button beside it, and a key where one fits: here N, from
`shortcuts`, creates a project. `EmptyDragItem` is a record the reader can drag (here a sample
file) and also a button that does the same thing when pressed. Some browsers will not start a drag
from a button at all; there it is the press that works, which is one more reason it must.

```tsx
<Empty shortcuts={{ n: () => create() }}>
  <EmptyHeader>…</EmptyHeader>
  <EmptyContent>
    <Button onClick={() => create()} aria-keyshortcuts="N">Create project</Button>
    <Button variant="outline" onClick={openPicker}>Import from YAML</Button>
  </EmptyContent>
  <EmptyGhost
    shape="cards"
    accept=".yaml,.yml"
    hint="Your project, here"
    onFileDrop={(files) => create(files[0].name)}
    onFileReject={(files) => toast.error(`${files[0].name} isn't a project YAML`)}
  />
</Empty>
```

Demo `examples/catalog/src/demos/empty/ghost-drop.tsx`:

```tsx
import {
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyDragItem,
  EmptyGhost,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Kbd,
  toast,
} from "@robomous/ui-core";
import { FolderPlusIcon, PlusIcon } from "@robomous/ui-core/icons";
import { useRef, useState } from "react";

const SAMPLE = "line-south.yaml";

/**
 * The silhouette takes a project's YAML: drop a file on it, drag the sample onto it, pick one with
 * "Import from YAML", or press N to start from scratch. A file that isn't YAML is refused.
 */
export default function GhostDrop() {
  const [project, setProject] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const create = (name = "untitled") => setProject(name.replace(/\.ya?ml$/i, ""));

  if (project)
    return (
      <div className="flex w-full max-w-md flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex h-19 min-w-0 flex-col justify-between rounded-lg border bg-card p-3">
            <span className="truncate font-mono text-xs font-medium">{project}</span>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs text-muted-foreground">Now · 0 flows</span>
              <Badge variant="quiet">Draft</Badge>
            </div>
          </div>
        </div>
        <Button
          variant="link"
          size="sm"
          className="self-start px-0"
          onClick={() => setProject(null)}
        >
          Back to the empty state
        </Button>
      </div>
    );

  return (
    <Empty className="w-full max-w-md gap-5 border px-4 py-6" shortcuts={{ n: () => create() }}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderPlusIcon />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Drop a project&apos;s YAML on the outline below, or create one from scratch.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row flex-wrap justify-center">
        <Button size="sm" onClick={() => create()} aria-keyshortcuts="N">
          <PlusIcon data-icon="inline-start" />
          Create project
        </Button>
        <Button size="sm" variant="outline" onClick={() => picker.current?.click()}>
          Import from YAML
        </Button>
        <input
          ref={picker}
          type="file"
          accept=".yaml,.yml"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) create(file.name);
            event.currentTarget.value = "";
          }}
        />
      </EmptyContent>
      <EmptyContent className="flex-row flex-wrap justify-center text-muted-foreground">
        <span>
          Press <Kbd>N</Kbd> to create, or drag the sample onto the outline:
        </span>
        <EmptyDragItem
          value={SAMPLE}
          aria-label={`Import ${SAMPLE}, a sample project`}
          onClick={() => create(SAMPLE)}
        >
          {SAMPLE}
        </EmptyDragItem>
      </EmptyContent>
      <EmptyGhost
        shape="cards"
        accept=".yaml,.yml"
        hint="Your project, here"
        onFileDrop={(files) => create(files[0]!.name)}
        onFileReject={(files) => toast.error(`${files[0]!.name} isn't a project YAML`)}
        onRecordDrop={(value) => create(value)}
      />
    </Empty>
  );
}
```

#### Fill the slots with records

When the slots are themselves the content (six docks, a seating plan), give `EmptyGhost`
`EmptyGhostSlot` children and an `aria-label`: it becomes a list a screen reader can walk. A slot
with `onRecordDrop` takes an `EmptyDragItem` dragged onto it, and `filled` turns it solid. When a
slot fills, it pops into place once, in 180 ms; under reduced motion it appears at once. A record
that leaves while focused hands focus to the next one, so the keyboard stays in the empty state.

Demo `examples/catalog/src/demos/empty/ghost-slots.tsx`:

```tsx
import {
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyDragItem,
  EmptyGhost,
  EmptyGhostSlot,
  EmptyHeader,
  EmptyTitle,
  Kbd,
} from "@robomous/ui-core";
import { useState } from "react";

const FLEET = ["AMR-07", "AMR-12", "AGV-03"];
const DOCKS = 6;

/**
 * The silhouette is the content: six docks, each a slot a robot is dragged onto. Pressing a robot
 * sends it to the next free dock, and Backspace takes the last one back.
 */
export default function GhostSlots() {
  const [docks, setDocks] = useState<(string | null)[]>(() => Array(DOCKS).fill(null));
  const free = FLEET.filter((robot) => !docks.includes(robot));
  const taken = docks.filter(Boolean).length;

  const place = (robot: string, at = docks.indexOf(null)) => {
    if (at < 0 || docks.includes(robot) || docks[at]) return;
    setDocks((d) => d.map((r, i) => (i === at ? robot : r)));
  };
  const undo = () => {
    const last = docks.length - 1 - [...docks].reverse().findIndex(Boolean);
    if (last < docks.length) setDocks((d) => d.map((r, i) => (i === last ? null : r)));
  };

  return (
    <Empty
      className="w-full max-w-md items-stretch gap-4 border px-4 py-6"
      shortcuts={{ Backspace: undo }}
    >
      <EmptyHeader className="max-w-none">
        <EmptyTitle>
          {taken ? `${taken} of ${DOCKS} docks taken` : "No robots in zone C"}
        </EmptyTitle>
        <EmptyDescription>
          Drag a free robot onto a dock, or press it to send it to the next free one. <Kbd>⌫</Kbd>{" "}
          takes the last one back.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="max-w-none flex-row flex-wrap justify-center">
        {free.map((robot) => (
          <EmptyDragItem
            key={robot}
            value={robot}
            className="font-mono"
            aria-label={`Assign ${robot} to the next free dock`}
            onClick={() => place(robot)}
          >
            {robot}
          </EmptyDragItem>
        ))}
        {taken ? (
          <Button size="sm" variant="ghost" onClick={() => setDocks(Array(DOCKS).fill(null))}>
            Clear docks
          </Button>
        ) : null}
      </EmptyContent>
      <EmptyGhost shape="tiles" aria-label="Docks in zone C">
        {docks.map((robot, i) => (
          <EmptyGhostSlot key={i} filled={Boolean(robot)} onRecordDrop={(value) => place(value, i)}>
            {robot ? (
              <span className="flex min-w-0 flex-col items-start gap-1">
                <span className="truncate font-mono font-medium">{robot}</span>
                <Badge variant="success">Online</Badge>
              </span>
            ) : (
              <span className="sr-only">free</span>
            )}
            <span className="mt-auto text-[0.625rem] text-muted-foreground tabular-nums">
              Dock {i + 1}
            </span>
          </EmptyGhostSlot>
        ))}
      </EmptyGhost>
    </Empty>
  );
}
```

### Guidelines

**Do**

- Name what is missing in the title: "No training runs yet".
- Use the description to say why it matters or how to fill it, in one sentence.
- Offer one primary action that creates the first item.
- Explain a filtered-empty list differently from a never-filled one.
- Give `EmptyGhost` the shape of the content that will replace it, slot for slot.
- Put a button beside every drop, and show a shortcut's key with `Kbd`.

**Don't**

- Don't leave a list blank with no explanation.
- Don't use an empty state to report a failure; use `ErrorMessage` or an `Alert`.
- Don't put several competing buttons of the same weight in `EmptyContent`.
- Don't write "Nothing here"; tell the reader what would be here.
- Don't make a drag the only way to fill the empty state.
- Don't use `EmptyGhost` while content loads; that is a `Skeleton`.

### Accessibility

`Empty` is a set of plain `div`s, with no role of its own: the title and description are read as
ordinary text in the document flow. That makes the copy do the work, so it should make sense without
the icon. The icon inside `EmptyMedia` is decorative, and any action in `EmptyContent` is a normal
button or link in the tab order.

A drawn `EmptyGhost` is `aria-hidden`; one with `EmptyGhostSlot` children is a `list` of
`listitem`s named by its `aria-label`, so write what an empty slot means inside it (a visually
hidden "free"). A rejected file is announced through a polite status region. `EmptyDragItem` is a
`<button>`: drag is the pointer's shortcut, and pressing it does the same thing. Shortcuts are heard
only while focus is inside the `Empty`, never while the reader types in a field or holds ⌘, Ctrl or
Alt, so they do not steal a browser's or a screen reader's keys. Name the key on its button with
`aria-keyshortcuts`.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves between the actions and the draggable records. |
| Enter / Space | On a record, places it as a drop would; on an action, runs it. |
| A key in `shortcuts` | Runs its action while focus is inside the empty state (N, Backspace). |

## Related

- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
- [Card](card.md): A bounded surface for a header, a body and a footer, all sharing one spacing scale that a single `size` prop tightens at once.
- [DataTable](data-table.md): The table of the system, on TanStack Table v9, for rows the reader compares across shared columns. It sorts, filters, hides columns, selects rows and pages, each slice controlled or held for you; turned off, it is a plain table with a caption, a summary row and a frame.
- [Alert](alert.md): An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.
