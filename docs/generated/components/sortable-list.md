# SortableList

> Experimental. A list the reader puts in order, by dragging an item or by moving it with the keyboard. Its value is the order, as an array of the items' keys.

```tsx
import {
  SortableList,
  SortableListHandle,
  SortableListItem,
  SortableListRemove,
} from "@robomous/ui-core";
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
| `SortableList` | `sortable-list` | Experimental. It rests on UI SDK, a beta held at an exact version, so a minor release may change its parts, props or `data-slot`s; the release's migration guide names any such change. A list whose order the reader changes: drag an item, or focus it, press Space, move it with the arrows and press Space again. Each item is a `SortableListItem` with a stable, unique `value`, written as a child of the list (directly or inside a Fragment): a child without a string `value` prop, such as a component that wraps an item, is not rendered. The list renders them in the order `value` (or `defaultValue`) gives, and asks for a new order through `onValueChange` once per move. An item the order leaves out goes at the end, and a key with no item is ignored, so adding or removing an item just works. Name it with `aria-label` or `aria-labelledby`. The item itself is what moves: picked up, it lifts and follows the pointer, the others spring out of its way, and let go it settles into its place. Under reduced motion nothing springs. An item can hold no button or link of its own unless the list has `handle`: then the list is a grid, each item a row, its `SortableListHandle` is what the reader drags and moves, and a `SortableListRemove` may remove it. |
| `SortableListHandle` | `sortable-list-cell`, `sortable-list-handle` | The grip a reader drags an item by, in a SortableList with `handle`: the first cell of its row. It is a button, so it needs a name that says which item it moves: `aria-label="Reorder Mosaic"`. It is disabled with its item, never on its own, so it stays focusable and says why it does nothing. |
| `SortableListItem` | `sortable-list-item` | One entry of a SortableList. `value` is its stable key, the string the order is made of; `disabled` keeps it in place (it can't be picked up, the others move past it). Without `handle` on the list, the whole item is what the reader drags and moves, so it holds text, icons or a Badge, never a control. With `handle`, it is a row: its `SortableListHandle` and `SortableListRemove` are cells of their own, written as its direct children, and the rest of what it holds shares the cell between them. That cell is read, not reached by the arrows, so it holds no control of its own. |
| `SortableListRemove` | `sortable-list-cell`, `sortable-list-remove` | The round × that removes its row, in a SortableList with `handle`: the last cell of the row. The list does not own its items, so `onClick` takes the item out of the order you render. The list gives the button its place in the grid: the arrows reach it, Delete on any cell of its row presses it, and when its row goes, focus moves to the row now in its place while the row fades out above the others closing the gap. It needs a name that says which item it removes: `aria-label="Remove Mosaic"`. |

Also exported: `SortableListAnnouncement`, `SortableListChangeDetails`, `SortableListChangeReason`.

## API

### SortableList

Accepts everything `Omit<React.ComponentProps<"ul">, "children" | "defaultValue" | "onChange" | "role">` & `{ "aria-label": string } | { "aria-labelledby": string }` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string[]` | — | The order, as the items' `value`s. Pass it with `onValueChange` to control the list. |
| `defaultValue` | `string[]` | — | The starting order of an uncontrolled list. |
| `onValueChange` | `(value: string[], details: SortableListChangeDetails) => void` | — | Called once per move, when the item is dropped, with the new order and why. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Which way the items run: `horizontal` moves them with Left and Right. For the default shape; a list with `handle` is a grid whose rows run down. |
| `handle` | `boolean` | `false` | Drag and move items by their `SortableListHandle` instead of the whole item. The list becomes a grid of rows, one tab stop, so a row can also hold a `SortableListRemove`. |
| `disabled` | `boolean` | `false` | Keeps every item in place, as `disabled` on each item does. |
| `itemLabel` | `(value: string) => string \| undefined` | — | The name a screen reader hears for an item, when its text says more than its name. |
| `announce` | `(announcement: SortableListAnnouncement) => string \| undefined` | — | Puts a step into words for a screen reader. Return `undefined` for the English default, or `""` to say nothing. Use it to translate. |
| `instructions` | `string` | — | How to reorder from the keyboard, read with each item (or handle). An English sentence by default: "To reorder, press Space to pick an item up…". |
| `roleDescription` | `{ list?: string; item?: string }` | — | What a screen reader calls the list and its items, in place of "sortable list" and "sortable item". Translate it with `instructions` and `announce`. The default shape only: a list with `handle` is read as a grid of rows. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SortableListHandle

Accepts everything `Omit<React.ComponentProps<"button">, "type" | "value" | "disabled">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `"aria-label"` (required) | `string` | — | Names the item it moves: `Reorder Mosaic`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SortableListItem

Accepts everything `Omit<React.ComponentProps<"li">, "value" | "role">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` (required) | `string` | — | The item's stable key: one of the list's `value`s. |
| `disabled` | `boolean` | — | Keeps the item in place: it can't be picked up, and the others move past it. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SortableListRemove

Accepts everything `Omit<React.ComponentProps<"button">, "type" | "value">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `"aria-label"` (required) | `string` | — | Names the item it removes: `Remove Mosaic`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
    <SortableList aria-label="Items" className="w-full max-w-xs">
      <SortableListItem value="1">Item 1</SortableListItem>
      <SortableListItem value="2">Item 2</SortableListItem>
      <SortableListItem value="3">Item 3</SortableListItem>
      <SortableListItem value="4">Item 4</SortableListItem>
    </SortableList>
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

The item itself is what moves. Picked up, it lifts; under a pointer it follows the pointer one to
one, the items it passes spring out of its way, and let go it settles into its place with a small
overshoot. From the keyboard it is carried a place per arrow, and the item it passes springs aside.
Under `prefers-reduced-motion: reduce` nothing springs: each item is simply in its new place.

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
   ├─ SortableListHandle   with `handle` on the list
   └─ SortableListRemove   optional, with `handle`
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

const INITIAL = ["1", "2", "3", "4"];

/** `value` and `onValueChange` put the order in your state, so the rest of the page can read it and reset it. */
export default function Controlled() {
  const [order, setOrder] = useState(INITIAL);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Button variant="outline" size="sm" className="self-start" onClick={() => setOrder(INITIAL)}>
        Reset
      </Button>
      <SortableList aria-label="Items" value={order} onValueChange={setOrder}>
        {order.map((key) => (
          <SortableListItem key={key} value={key}>
            Item {key}
          </SortableListItem>
        ))}
      </SortableList>
      <p className="text-muted-foreground">
        Order: {order.map((key) => `Item ${key}`).join(" › ")}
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
import { FileIcon } from "@robomous/ui-core/icons";

const ITEMS = [
  { id: "1", name: "Item 1", badge: true },
  { id: "2", name: "Item 2" },
  { id: "3", name: "Item 3" },
];

/**
 * An item holds whatever describes it, such as an icon, text and a Badge, but no control of its own.
 * `itemLabel` gives it a short name to announce, instead of all of its text.
 */
export default function CustomContent() {
  return (
    <SortableList
      aria-label="Items"
      itemLabel={(value) => `Item ${value}`}
      className="w-full max-w-sm"
    >
      {ITEMS.map(({ id, name, badge }) => (
        <SortableListItem key={id} value={id} className="py-2">
          <FileIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate">{name}</span>
            <span className="text-xs text-muted-foreground">Description</span>
          </div>
          {badge ? <Badge variant="secondary">New</Badge> : null}
        </SortableListItem>
      ))}
    </SortableList>
  );
}
```

#### Handle and remove

`handle` moves the grab to a `SortableListHandle` inside each item, and touch scrolling over the
items works as usual. The list becomes a grid: each item is a row, its handle the first cell, and
an optional `SortableListRemove`, a round ×, the last. Write both as direct children of the item;
whatever else it holds shares the cell between them. Name each after its item:
`aria-label="Reorder Item 2"` and `aria-label="Remove Item 2"`.

The list does not own its items, so the remove button's `onClick` takes the item out of your
order. The list does the rest: the row fades out above the rows closing the gap, so nothing jumps,
and focus moves to the same cell of the row now in its place, or of the row before when it was the
last. With no row left, focus goes to the list itself.

Demo `examples/catalog/src/demos/sortable-list/handle.tsx`:

```tsx
import {
  Button,
  SortableList,
  SortableListHandle,
  SortableListItem,
  SortableListRemove,
} from "@robomous/ui-core";
import { useState } from "react";

const INITIAL = ["1", "2", "3", "4"];

/**
 * With `handle`, the grip moves the item and a SortableListRemove removes it. The list is a grid:
 * one tab stop, the arrows between rows and between the grip and the ×, Delete to remove.
 */
export default function Handle() {
  const [order, setOrder] = useState(INITIAL);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <SortableList aria-label="Items" handle value={order} onValueChange={setOrder}>
        {order.map((key) => (
          <SortableListItem key={key} value={key}>
            <SortableListHandle aria-label={`Reorder Item ${key}`} />
            <span className="flex-1 truncate">Item {key}</span>
            <SortableListRemove
              aria-label={`Remove Item ${key}`}
              onClick={() => setOrder((current) => current.filter((item) => item !== key))}
            />
          </SortableListItem>
        ))}
      </SortableList>
      {order.length === 0 ? (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => setOrder(INITIAL)}
        >
          Restore items
        </Button>
      ) : null}
    </div>
  );
}
```

#### Disabled items

A disabled item can be focused but not picked up, and the other items move past it. `disabled` on
the list holds every item at once.

Demo `examples/catalog/src/demos/sortable-list/disabled.tsx`:

```tsx
import { SortableList, SortableListItem } from "@robomous/ui-core";

/** A disabled item stays where it is and the others move past it. `disabled` on the list holds every item. */
export default function Disabled() {
  return (
    <SortableList aria-label="Items" className="w-full max-w-xs">
      <SortableListItem value="1">Item 1</SortableListItem>
      <SortableListItem value="2">Item 2</SortableListItem>
      <SortableListItem value="3">Item 3</SortableListItem>
      <SortableListItem value="4" disabled>
        Disabled item
      </SortableListItem>
    </SortableList>
  );
}
```

#### Horizontal

`orientation="horizontal"` lays the items of the default shape in a row that wraps. Left and Right move focus and the
picked-up item along it; Up and Down move the picked-up item a row, and a drop lands by row and
then by column.

Demo `examples/catalog/src/demos/sortable-list/horizontal.tsx`:

```tsx
import { SortableList, SortableListItem } from "@robomous/ui-core";

const ITEMS = ["1", "2", "3", "4", "5"];

/** `orientation="horizontal"` lays the items in a row that wraps, and Left and Right move them. */
export default function Horizontal() {
  return (
    <SortableList aria-label="Items" orientation="horizontal" className="w-full max-w-md">
      {ITEMS.map((item) => (
        <SortableListItem key={item} value={item}>
          Item {item}
        </SortableListItem>
      ))}
    </SortableList>
  );
}
```

#### Keyboard and announcements

Each step is announced to a screen reader: the pickup, every move, the drop and a cancel.
`announce` writes those sentences, so you can translate them; return `undefined` for the English
default. `instructions` is the hint read with each item, and `roleDescription` replaces "sortable
list" and "sortable item" in the default shape. This demo shows each sentence as well as speaking it.

Demo `examples/catalog/src/demos/sortable-list/keyboard.tsx`:

```tsx
import { SortableList, SortableListItem, type SortableListAnnouncement } from "@robomous/ui-core";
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
    <div className="flex w-full max-w-xs flex-col gap-3">
      <SortableList
        aria-label="Items"
        announce={(announcement) => {
          const sentence = SAY[announcement.type](announcement);
          setHeard(sentence);
          return sentence;
        }}
      >
        <SortableListItem value="1">Item 1</SortableListItem>
        <SortableListItem value="2">Item 2</SortableListItem>
        <SortableListItem value="3">Item 3</SortableListItem>
      </SortableList>
      <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground" aria-hidden>
        {heard}
      </p>
    </div>
  );
}
```

#### A long list in a ScrollArea

Near the top or bottom edge of a scroller, a drag scrolls it, so an item can travel the whole list.
The dragged item stays inside the list, so the scroller clips it at its edge. In the default shape
every item takes the drag, so a finger on an item drags rather than scrolls: give a list that
scrolls `handle`, as here, and keep the default shape for short lists.

Demo `examples/catalog/src/demos/sortable-list/long-list.tsx`:

```tsx
import { ScrollArea, SortableList, SortableListHandle, SortableListItem } from "@robomous/ui-core";

const ITEMS = Array.from({ length: 24 }, (_, index) => {
  const n = String(index + 1).padStart(2, "0");
  return { id: n, name: `Item ${n}` };
});

/** Dragging near the top or bottom edge of a ScrollArea scrolls it. With `handle`, a finger on an item still scrolls the list. */
export default function LongList() {
  return (
    <ScrollArea aria-label="Scrollable items" className="h-64 w-full max-w-xs rounded-lg border">
      <SortableList aria-label="Items" handle className="p-2">
        {ITEMS.map(({ id, name }) => (
          <SortableListItem key={id} value={id}>
            <SortableListHandle aria-label={`Reorder ${name}`} />
            {name}
          </SortableListItem>
        ))}
      </SortableList>
    </ScrollArea>
  );
}
```

### Guidelines

**Do**

- Name the list with `aria-label` or `aria-labelledby`, and each handle and remove button after its item.
- Use `handle` when an item needs a remove button, or when the list scrolls.
- Show the result of the order where it matters, as the controlled demo does.
- Translate `instructions`, `announce` and `roleDescription` together.

**Don't**

- Don't put a button or link in an item without `handle`, nor any control but SortableListRemove in a row.
- Don't use an index or a label that can change as an item's `value`.
- Don't use it to sort data by a column; that is a Table.
- Don't make reordering the only way to do something a menu could do in one step.

### Accessibility

By default the list is a `listbox` of `option`s with `aria-roledescription` "sortable list" and
"sortable item". It is one tab stop with roving focus, and each item is described by the keyboard
instructions. A picked-up item is `aria-selected`, and a disabled one `aria-disabled`.

With `handle` the list follows the WAI-ARIA grid pattern: a `grid` of `row`s whose cells are the
handle, the item's content and the remove button. It is one tab stop, held by the cell focused
last. Each handle is a button described by the instructions, and each remove button names its
`aria-keyshortcuts`, Delete.

Every step is spoken through the polite live region, once the reader pauses, and focus stays on
the moved item. When the focused item is removed, focus moves to the item now in its place.

The default shape's keys:

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves focus into and out of the list as one stop; cancels a move. |
| ArrowUp / ArrowDown | Moves focus between items; while an item is picked up, moves it. |
| ArrowLeft / ArrowRight | The same, in a horizontal list, where Up and Down move it a row. |
| Home / End | Moves focus, or the picked-up item, to the first or last place. |
| Space / Enter | Picks the focused item up, and drops it. |
| Escape | Puts the picked-up item back where it was. |
| A letter | Moves focus to the next item whose name starts with it. |

With `handle`, the grid's keys:

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves focus into and out of the grid as one stop; cancels a move. |
| ArrowUp / ArrowDown | Moves focus to the same cell of the row above or below. |
| ArrowLeft / ArrowRight | Moves focus between a row's handle and its remove button. |
| Home / End | Moves focus to the row's handle or remove button. |
| Ctrl+Home / Ctrl+End | Moves focus to the first handle or the last remove button. |
| Space / Enter | On a handle, picks its item up and drops it; on a remove button, presses it. |
| ArrowUp / ArrowDown, picked up | Moves the item a place; Home and End, to either end. |
| Escape | Puts the picked-up item back where it was. |
| Delete / Backspace | Removes the row, through its remove button. |

## Related

- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
- [ScrollArea](scroll-area.md): A scroll region with its own thin, themeable scrollbar. The viewport inside it is the actual scroll container, not the root element you size.
- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
