# SortableList

> Experimental. A list the reader puts in order, by dragging an item or by moving it with the keyboard. Its value is the order, as an array of the items' keys.

```tsx
import { SortableList, SortableListHandle, SortableListItem } from "@robomous/ui-core";
import type {
  SortableListAnnouncement,
  SortableListChangeDetails,
  SortableListChangeReason,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** UI SDK createReorder
- **Source:** `src/components/sortable-list.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader decides an order that matters, such as pipeline steps, priorities or precedence, and the list is short enough to see or scroll through.

## When not to use

The order is a sort the data already has, such as by date or by score; sort a Table instead. Don't use it to pick items; that is a Checkbox list or a Combobox.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `SortableList` | `sortable-list` | Experimental. It rests on UI SDK, a beta held at an exact version, so a minor release may change its parts, props or `data-slot`s; the release's migration guide names any such change. A list whose order the reader changes: drag an item, or focus it, press Space, move it with the arrows and press Space again. Each item is a `SortableListItem` with a stable, unique `value`, written as a child of the list (directly or inside a Fragment): a child without a string `value` prop, such as a component that wraps an item, is not rendered. The list renders them in the order `value` (or `defaultValue`) gives, and asks for a new order through `onValueChange` once per move. An item the order leaves out goes at the end, and a key with no item is ignored, so adding or removing an item just works. Name it with `aria-label` or `aria-labelledby`. An item can hold no button or link of its own unless the list has `handle`: then each item is a plain list item and its `SortableListHandle` is what the reader drags and moves. |
| `SortableListHandle` | `sortable-list-handle` | The grip a reader drags an item by, in a SortableList with `handle`. It is a button, so it needs a name that says which item it moves: `aria-label="Reorder Mosaic"`. It is disabled with its item, never on its own, so it stays focusable and says why it does nothing. |
| `SortableListItem` | `sortable-list-item` | One entry of a SortableList. `value` is its stable key, the string the order is made of; `disabled` keeps it in place (it can't be picked up, the others move past it). Without `handle` on the list, the whole item is what the reader drags and moves, so it holds text, icons or a Badge, never a control. |

Also exported: `SortableListAnnouncement`, `SortableListChangeDetails`, `SortableListChangeReason`.

## API

### SortableList

Accepts everything `Omit<React.ComponentProps<"ul">, "children" | "defaultValue" | "onChange" | "role">` & `{ "aria-label": string } | { "aria-labelledby": string }` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string[]` | — | The order, as the items' `value`s. Pass it with `onValueChange` to control the list. |
| `defaultValue` | `string[]` | — | The starting order of an uncontrolled list. |
| `onValueChange` | `(value: string[], details: SortableListChangeDetails) => void` | — | Called once per move, when the item is dropped, with the new order and why. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Which way the items run: `horizontal` moves them with Left and Right. |
| `handle` | `boolean` | `false` | Drag and move items by their `SortableListHandle` instead of the whole item. |
| `disabled` | `boolean` | `false` | Keeps every item in place, as `disabled` on each item does. |
| `itemLabel` | `(value: string) => string \| undefined` | — | The name a screen reader hears for an item, when its text says more than its name. |
| `announce` | `(announcement: SortableListAnnouncement) => string \| undefined` | — | Puts a step into words for a screen reader. Return `undefined` for the English default, or `""` to say nothing. Use it to translate. |
| `instructions` | `string` | — | How to reorder from the keyboard, read with each item (or handle). An English sentence by default: "To reorder, press Space to pick an item up…". |
| `roleDescription` | `{ list?: string; item?: string }` | — | What a screen reader calls the list and its items, in place of "sortable list" and "sortable item". Translate it with `instructions` and `announce`. |
| `className` | `string` | — | — |

### SortableListHandle

Accepts everything `Omit<React.ComponentProps<"button">, "type" | "value" | "disabled">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `"aria-label"` (required) | `string` | — | Names the item it moves: `Reorder Mosaic`. |
| `className` | `string` | — | — |

### SortableListItem

Accepts everything `Omit<React.ComponentProps<"li">, "value" | "role">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` (required) | `string` | — | The item's stable key: one of the list's `value`s. |
| `disabled` | `boolean` | — | Keeps the item in place: it can't be picked up, and the others move past it. |
| `className` | `string` | — | — |

## Variants

None.

## State

- `SortableList`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `@ui-sdk/react/primitive`
- **Composes:** `Button`

## Guide

> **Warning: Experimental**
>
> SortableList rests on UI SDK, a beta dependency held at an exact version. A minor release may
> change its parts, props or `data-slot`s, and the release's migration guide names any such change.
> It meets the same accessibility, test and docs rules as every other component.

Demo `examples/catalog/src/demos/sortable-list/basic.tsx`:

```tsx
import { SortableList, SortableListItem } from "@robomous/ui-core";

/** Each item is a SortableListItem with a stable `value`. Drag one, or focus it and press Space, an arrow and Space. */
export default function Basic() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <p id="augmentation-order" className="font-medium">
        Augmentation order
      </p>
      <SortableList aria-labelledby="augmentation-order">
        <SortableListItem value="resize">Resize to 640 px</SortableListItem>
        <SortableListItem value="flip">Horizontal flip</SortableListItem>
        <SortableListItem value="jitter">Color jitter</SortableListItem>
        <SortableListItem value="crop">Random crop</SortableListItem>
        <SortableListItem value="normalize">Normalize</SortableListItem>
      </SortableList>
    </div>
  );
}
```

### Usage

```tsx
import { SortableList, SortableListItem } from "@robomous/ui-core";
import { useState } from "react";

export function AugmentationOrder() {
  const [order, setOrder] = useState(["resize", "flip", "normalize"]);
  return (
    <SortableList aria-label="Augmentation order" value={order} onValueChange={setOrder}>
      <SortableListItem value="resize">Resize</SortableListItem>
      <SortableListItem value="flip">Horizontal flip</SortableListItem>
      <SortableListItem value="normalize">Normalize</SortableListItem>
    </SortableList>
  );
}
```

The list renders its items in the order its value gives. An item the order leaves out goes at the
end, and a key with no item is ignored, so adding or removing an item needs no extra work.
`onValueChange` fires once per move, when the item is dropped, with the new order and a `reason`:
`"drag"` or `"keyboard"`.

> **Warning: Items are the list's children**
>
> Write each `SortableListItem` as a child of the list, directly or inside a Fragment. A child
> without a string `value` prop, such as a component of your own that wraps an item, is not
> rendered. Give each item a `value` that is stable and unique: it is the key the order is made
> of, and two items with one value show the first twice.

### Composition

```text
SortableList
└─ SortableListItem
   └─ SortableListHandle   with `handle` on the list
```

### Examples

#### Controlled

`value` and `onValueChange` keep the order in your state, where the rest of the page can read it,
save it or reset it. Without `value`, the list keeps its own order, starting from `defaultValue`
or, when that is left out, from the order of its children.

Demo `examples/catalog/src/demos/sortable-list/controlled.tsx`:

```tsx
import { Button, SortableList, SortableListItem } from "@robomous/ui-core";
import { useState } from "react";

const CLASSES: Record<string, string> = {
  person: "person",
  forklift: "forklift",
  "pallet-jack": "pallet jack",
  pallet: "pallet",
  box: "box",
};
const INITIAL = ["person", "forklift", "pallet-jack", "pallet", "box"];

/** `value` and `onValueChange` put the order in your state, so the rest of the page can read it and reset it. */
export default function Controlled() {
  const [order, setOrder] = useState(INITIAL);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <div className="flex items-center justify-between">
        <p id="mask-precedence" className="font-medium">
          Mask precedence
        </p>
        <Button variant="ghost" size="sm" onClick={() => setOrder(INITIAL)}>
          Reset
        </Button>
      </div>
      <SortableList aria-labelledby="mask-precedence" value={order} onValueChange={setOrder}>
        {order.map((key) => (
          <SortableListItem key={key} value={key}>
            {CLASSES[key]}
          </SortableListItem>
        ))}
      </SortableList>
      <p className="text-muted-foreground">
        Where masks overlap, the export keeps{" "}
        <span className="text-foreground">{order.map((key) => CLASSES[key]).join(" › ")}</span>.
      </p>
    </div>
  );
}
```

#### Custom item content

An item lays out what it holds in a row: an icon, a name, a Badge or a figure. In the default
shape the whole item is what the reader grabs, so it can hold no button or link of its own.

Demo `examples/catalog/src/demos/sortable-list/custom-content.tsx`:

```tsx
import { Badge, SortableList, SortableListItem } from "@robomous/ui-core";
import { CpuIcon } from "@robomous/ui-core/icons";

const STAGES = [
  { id: "detector", name: "detector-v3.2", note: "boxes", latency: "18 ms", first: true },
  { id: "tracker", name: "bytetrack", note: "track ids", latency: "4 ms" },
  { id: "classifier", name: "damage-cls-v1", note: "box condition", latency: "9 ms" },
  { id: "ocr", name: "label-ocr", note: "pallet tags", latency: "22 ms" },
];

const NAMES = Object.fromEntries(STAGES.map(({ id, name }) => [id, name]));

/**
 * An item holds whatever describes it, such as an icon, text and a Badge, but no control of its own.
 * `itemLabel` gives it a short name to announce, instead of all of its text.
 */
export default function CustomContent() {
  return (
    <SortableList
      aria-label="Inference stages"
      itemLabel={(value) => NAMES[value]}
      className="w-full max-w-sm"
    >
      {STAGES.map(({ id, name, note, latency, first }) => (
        <SortableListItem key={id} value={id} className="py-2">
          <CpuIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-mono text-xs">{name}</span>
            <span className="text-xs text-muted-foreground">{note}</span>
          </div>
          {first ? <Badge variant="secondary">first pass</Badge> : null}
          <span className="text-xs text-muted-foreground tabular-nums">{latency}</span>
        </SortableListItem>
      ))}
    </SortableList>
  );
}
```

#### Handle

`handle` moves the grab to a `SortableListHandle` inside each item. The list becomes a plain
list, the item can hold its own controls, and touch scrolling over the items works as usual. Name
each handle after its item: `aria-label="Reorder Mosaic"`. When a control removes its own item,
move focus somewhere that remains, as this demo does with the next grip.

Demo `examples/catalog/src/demos/sortable-list/handle.tsx`:

```tsx
import { Button, SortableList, SortableListHandle, SortableListItem } from "@robomous/ui-core";
import { XIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

const STEPS: Record<string, string> = {
  decode: "Decode JPEG",
  resize: "Resize to 640 px",
  mosaic: "Mosaic",
  blur: "Motion blur",
};

/** With `handle`, the grip is what moves the item, so the item can hold its own buttons, like Remove. */
export default function Handle() {
  const [order, setOrder] = useState(Object.keys(STEPS));
  const list = useRef<HTMLUListElement>(null);
  // Removing an item takes the focused button with it: hand focus to the grip
  // now in its place, or the last one.
  const [focusAt, setFocusAt] = useState<number | null>(null);
  useEffect(() => {
    if (focusAt === null) return;
    const grips = list.current?.querySelectorAll<HTMLElement>("[data-slot=sortable-list-handle]");
    (grips?.[Math.min(focusAt, grips.length - 1)] ?? list.current)?.focus();
    setFocusAt(null);
  }, [focusAt]);

  return (
    <SortableList
      ref={list}
      tabIndex={order.length ? undefined : -1}
      aria-label="Preprocessing steps"
      handle
      value={order}
      onValueChange={setOrder}
      className="w-full max-w-xs"
    >
      {order.map((key) => (
        <SortableListItem key={key} value={key}>
          <SortableListHandle aria-label={`Reorder ${STEPS[key]}`} />
          <span className="flex-1">{STEPS[key]}</span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Remove ${STEPS[key]}`}
            onClick={() => {
              setFocusAt(order.indexOf(key));
              setOrder((current) => current.filter((step) => step !== key));
            }}
          >
            <XIcon />
          </Button>
        </SortableListItem>
      ))}
    </SortableList>
  );
}
```

#### Disabled items

A disabled item can be focused but not picked up, and the other items move past it. `disabled` on
the list holds every item at once.

Demo `examples/catalog/src/demos/sortable-list/disabled.tsx`:

```tsx
import { SortableList, SortableListItem } from "@robomous/ui-core";
import { LockIcon } from "@robomous/ui-core/icons";

/** A disabled item stays where it is and the others move past it. `disabled` on the list holds every item. */
export default function Disabled() {
  return (
    <SortableList aria-label="Export steps" className="w-full max-w-xs">
      <SortableListItem value="filter">Drop boxes under 0.5</SortableListItem>
      <SortableListItem value="merge">Merge overlapping boxes</SortableListItem>
      <SortableListItem value="rename">Rename classes</SortableListItem>
      <SortableListItem value="write" disabled>
        <span className="flex-1">Write COCO JSON</span>
        <LockIcon aria-hidden className="size-3.5 text-muted-foreground" />
      </SortableListItem>
    </SortableList>
  );
}
```

#### Horizontal

`orientation="horizontal"` lays the items in a row that wraps. Left and Right move focus and the
picked-up item along it; Up and Down move the picked-up item a row, and a drop lands by row and
then by column.

Demo `examples/catalog/src/demos/sortable-list/horizontal.tsx`:

```tsx
import { SortableList, SortableListItem } from "@robomous/ui-core";

const CAMERAS = ["cam-01", "cam-02", "cam-07", "cam-11", "cam-14"];

/** `orientation="horizontal"` lays the items in a row that wraps, and Left and Right move them. */
export default function Horizontal() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p id="camera-wall" className="font-medium">
        Camera wall order
      </p>
      <SortableList aria-labelledby="camera-wall" orientation="horizontal">
        {CAMERAS.map((camera) => (
          <SortableListItem key={camera} value={camera} className="font-mono text-xs">
            {camera}
          </SortableListItem>
        ))}
      </SortableList>
    </div>
  );
}
```

#### Keyboard and announcements

Each step is announced to a screen reader: the pickup, every move, the drop and a cancel.
`announce` writes those sentences, so you can translate them; return `undefined` for the English
default. `instructions` is the hint read with each item, and `roleDescription` replaces "sortable
list" and "sortable item". This demo shows each sentence as well as speaking it.

Demo `examples/catalog/src/demos/sortable-list/keyboard.tsx`:

```tsx
import {
  Kbd,
  SortableList,
  SortableListItem,
  type SortableListAnnouncement,
} from "@robomous/ui-core";
import { useState } from "react";

const SAY: Record<SortableListAnnouncement["type"], (a: SortableListAnnouncement) => string> = {
  grab: (a) => `Picked up ${a.label}, position ${a.position} of ${a.total}.`,
  move: (a) => `${a.label}, position ${a.position} of ${a.total}.`,
  drop: (a) => `Dropped ${a.label} at position ${a.position} of ${a.total}.`,
  cancel: (a) => `Moved ${a.label} back to position ${a.position} of ${a.total}.`,
};

/** Every step is announced. `announce` writes the sentence, here the same English the list says by default, shown as well as spoken. */
export default function Keyboard() {
  const [heard, setHeard] = useState("Focus an item and press Space.");

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SortableList
        aria-label="Review queue"
        announce={(announcement) => {
          const sentence = SAY[announcement.type](announcement);
          setHeard(sentence);
          return sentence;
        }}
      >
        <SortableListItem value="b41">Batch 41 · dock A</SortableListItem>
        <SortableListItem value="b42">Batch 42 · dock B</SortableListItem>
        <SortableListItem value="b43">Batch 43 · yard</SortableListItem>
      </SortableList>
      <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground" aria-hidden>
        {heard}
      </p>
      <ul className="flex flex-col gap-1.5 text-xs text-muted-foreground">
        <li>
          <Kbd>Space</Kbd> picks the focused item up, and drops it.
        </li>
        <li>
          <Kbd>↑</Kbd> <Kbd>↓</Kbd> move it; <Kbd>Home</Kbd> <Kbd>End</Kbd> send it to either end.
        </li>
        <li>
          <Kbd>Esc</Kbd> puts it back where it was.
        </li>
      </ul>
    </div>
  );
}
```

#### A long list in a ScrollArea

While an item is dragged, a copy of it follows the pointer above the page, and the item marks the
place it would drop into. Near the top or bottom edge of a scroller, the drag scrolls it, so an
item can travel the whole list. In the default shape every item takes the drag, so a finger on an
item drags rather than scrolls: give a list that scrolls `handle`, as here, and keep the default
shape for short lists.

Demo `examples/catalog/src/demos/sortable-list/long-list.tsx`:

```tsx
import { ScrollArea, SortableList, SortableListHandle, SortableListItem } from "@robomous/ui-core";

const FRAMES = Array.from({ length: 24 }, (_, index) => {
  const n = String(index * 30 + 120).padStart(5, "0");
  return { id: `f${n}`, name: `dock-a_${n}.jpg` };
});

/** Dragging near the top or bottom edge of a ScrollArea scrolls it. With `handle`, a finger on an item still scrolls the list. */
export default function LongList() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <p id="frame-order" className="font-medium">
        Annotation order · 24 frames
      </p>
      <ScrollArea aria-label="Frames" className="h-64 rounded-lg border">
        <SortableList aria-labelledby="frame-order" handle className="p-2">
          {FRAMES.map(({ id, name }) => (
            <SortableListItem key={id} value={id} className="font-mono text-xs">
              <SortableListHandle aria-label={`Reorder ${name}`} />
              {name}
            </SortableListItem>
          ))}
        </SortableList>
      </ScrollArea>
    </div>
  );
}
```

### Guidelines

**Do**

- Name the list with `aria-label` or `aria-labelledby`, and each handle after its item.
- Use `handle` when an item needs its own buttons, or when the list scrolls.
- Show the result of the order where it matters, as the controlled demo does.
- Translate `instructions`, `announce` and `roleDescription` together.

**Don't**

- Don't put a button or link in an item without `handle`.
- Don't use an index or a label that can change as an item's `value`.
- Don't use it to sort data by a column; that is a Table.
- Don't make reordering the only way to do something a menu could do in one step.

### Accessibility

By default the list is a `listbox` of `option`s with `aria-roledescription` "sortable list" and
"sortable item". It is one tab stop with roving focus, and each item is described by the keyboard
instructions. A picked-up item is `aria-selected`, and a disabled one `aria-disabled`. With
`handle` the list is a `list` of `listitem`s and each handle is a button with the instructions:
every handle is its own tab stop, and the arrows and letters do nothing until one is picked up.
Every step is spoken through a live region, and focus stays on the moved item.

The keys below are the default shape's. With `handle`, Tab moves between handles, and the moving
keys work once a handle has picked its item up.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves focus into and out of the list as one stop; cancels a move. |
| ArrowUp / ArrowDown | Moves focus between items; while an item is picked up, moves it. |
| ArrowLeft / ArrowRight | The same, in a horizontal list, where Up and Down move it a row. |
| Home / End | Moves focus, or the picked-up item, to the first or last place. |
| Space / Enter | Picks the focused item up, and drops it. |
| Escape | Puts the picked-up item back where it was. |
| A letter | Moves focus to the next item whose name starts with it. |

## Related

- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
- [ScrollArea](scroll-area.md): A scroll region with its own thin, themeable scrollbar. The viewport inside it is the actual scroll container, not the root element you size.
- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
