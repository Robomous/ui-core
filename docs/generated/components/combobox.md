# Combobox

> A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.

```tsx
import {
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxVirtualList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxStatus,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  Combobox,
  useComboboxAnchor,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Base UI Combobox
- **Source:** `src/components/combobox.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader picks from a list long enough that typing beats scrolling, and can pick several values with chips.

## When not to use

For five options or fewer, use Select. For running commands, use Command.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ComboboxInput` | `input-group-button` | — |
| `ComboboxContent` | `combobox-content` | — |
| `ComboboxList` | `combobox-list` | Named after the field that opens it, so a screen reader announces "Fruit, list" and not just "list". Pass `aria-label` or `aria-labelledby` to name it otherwise. |
| `ComboboxVirtualList` | `combobox-virtual-list`, `combobox-virtual-list-viewport` | Experimental. It places rows with UI SDK's `createVirtualizer`, a beta held at an exact version, so a minor release may change its props or `data-slot`s; the release's migration guide names any such change. A `ComboboxList` that renders only the options in view, for a collection too large to render whole (thousands of items) that the reader must still be able to scroll through. Give `Combobox` a flat `items` array and `virtualized`, and give this part a function child that returns one `ComboboxItem` per item, as `ComboboxList` takes. Each option is told its index and says where it sits in the whole (`aria-posinset` of `aria-setsize`); the arrow keys reach every match, and the highlighted one is scrolled into view and kept in the DOM. Each option sits in a positioned `combobox-virtual-row` inside a `combobox-virtual-list-viewport` as tall as every row together. Rows are measured as they render, so they may differ in height; a row not measured yet is guessed as tall as the last one measured. When the reader narrows the list by typing, `limit` on a plain `ComboboxList` is simpler and needs no virtualization. Groups are not supported here. Without `virtualized` on `Combobox`, the arrow keys reach only the rows in the DOM. The highlight is read from the field's `aria-activedescendant`, which Base UI writes as `<root id>-<index>`. |
| `ComboboxItem` | `combobox-item` | — |
| `ComboboxGroup` | `combobox-group` | — |
| `ComboboxLabel` | `combobox-label` | — |
| `ComboboxCollection` | — | The items of one group, read by a render function. Renders no element; `combobox-collection` is not in the page. |
| `ComboboxEmpty` | `combobox-empty` | — |
| `ComboboxStatus` | `combobox-status` | A polite live region for the state of an asynchronous list: "Searching...", "3 results", "No results". Base UI keeps it mounted and announces when its text changes, so render it always and change its children, never mount it only while it has something to say. Empty, it takes no space; pass `className="sr-only"` to keep the text for screen readers only. Update the text once the results settle, not on every keystroke. |
| `ComboboxSeparator` | `combobox-separator` | — |
| `ComboboxChips` | `combobox-chips` | — |
| `ComboboxChip` | `combobox-chip`, `combobox-chip-remove` | — |
| `ComboboxChipsInput` | `combobox-chip-input` | — |
| `ComboboxTrigger` | `combobox-trigger` | — |
| `ComboboxValue` | — | The value the combobox holds, read by a render function. Renders no element; `combobox-value` is not in the page. |

Also exported: `Combobox`, `useComboboxAnchor`.

## API

### ComboboxInput

Accepts everything `ComboboxPrimitive.Input.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showTrigger` | `boolean` | `true` | Shows the chevron button that opens the list. |
| `showClear` | `boolean` | `false` | Shows a clear button once there is a value; it replaces the chevron while it is there. |
| `triggerLabel` | `string` | — | The accessible name of the chevron button, which holds only an icon. |
| `clearLabel` | `string` | — | The accessible name of the clear button, which holds only an icon. |
| `disabled` | `boolean` | `false` | Whether the component should ignore user interaction. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxContent

Accepts everything `ComboboxPrimitive.Popup.Props` & `Pick< ComboboxPrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset" | "anchor" >` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `import("@base-ui/react/internals/useAnchorPositioning").Side` | `"bottom"` | Which side of the anchor element to align the popup against. May automatically change to avoid collisions. |
| `sideOffset` | `number \| import("@base-ui/react/internals/useAnchorPositioning").OffsetFunction` | `6` | Distance between the anchor and the popup in pixels. Also accepts a function that returns the distance to read the dimensions of the anchor and positioner elements, along with its side and alignment. The function takes a `data` object parameter with the following properties: - `data.anchor`: the dimensions of the anchor element with properties `width` and `height`. - `data.positioner`: the dimensions of the positioner element with properties `width` and `height`. - `data.side`: which side of the anchor element the positioner is aligned against. - `data.align`: how the positioner is aligned relative to the specified side. |
| `align` | `import("@base-ui/react/internals/useAnchorPositioning").Align` | `"start"` | How to align the popup relative to the specified side. |
| `alignOffset` | `number \| import("@base-ui/react/internals/useAnchorPositioning").OffsetFunction` | `0` | Additional offset along the alignment axis in pixels. Also accepts a function that returns the offset to read the dimensions of the anchor and positioner elements, along with its side and alignment. The function takes a `data` object parameter with the following properties: - `data.anchor`: the dimensions of the anchor element with properties `width` and `height`. - `data.positioner`: the dimensions of the positioner element with properties `width` and `height`. - `data.side`: which side of the anchor element the positioner is aligned against. - `data.align`: how the positioner is aligned relative to the specified side. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxList

Accepts everything `ComboboxPrimitive.List.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxVirtualList

Accepts everything `Omit<ComboboxPrimitive.List.Props, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `estimateSize` | `number` | — | The height of a row before it is measured, in pixels. By default the height of the last row measured. Pass it when the rows differ in height: a close guess keeps the scrollbar steady. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxItem

Accepts everything `ComboboxPrimitive.Item.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxGroup

Accepts everything `ComboboxPrimitive.Group.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxLabel

Accepts everything `ComboboxPrimitive.GroupLabel.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxCollection

Accepts everything `ComboboxPrimitive.Collection.Props` does, plus:

No props of its own.

### ComboboxEmpty

Accepts everything `ComboboxPrimitive.Empty.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxStatus

Accepts everything `ComboboxPrimitive.Status.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxSeparator

Accepts everything `ComboboxPrimitive.Separator.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxChips

Accepts everything `React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips>` & `ComboboxPrimitive.Chips.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxChip

Accepts everything `ComboboxPrimitive.Chip.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showRemove` | `boolean` | `true` | Shows the button that removes the chip from the selection. |
| `removeLabel` | `string` | — | The accessible name of the remove button. It defaults to "Remove" followed by the chip's text when that is a string; write the whole name to translate it: `Quitar Manzana`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxChipsInput

Accepts everything `ComboboxPrimitive.Input.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxTrigger

Accepts everything `ComboboxPrimitive.Trigger.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Show options"` | The accessible name of the chevron button, which holds only an icon. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ComboboxValue

Accepts everything `ComboboxPrimitive.Value.Props` does, plus:

No props of its own.

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `@base-ui/react`, `@ui-sdk/core`
- **Composes:** `Button`, `InputGroup`

## Guide

Demo `examples/catalog/src/demos/combobox/overview.tsx`:

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

interface Person {
  value: string;
  label: string;
}

const PEOPLE: Person[] = [
  { value: "alex", label: "Alex Morgan" },
  { value: "sam", label: "Sam Rivera" },
  { value: "jordan", label: "Jordan Lee" },
  { value: "taylor", label: "Taylor Kim" },
  { value: "casey", label: "Casey Nguyen" },
];

/** Type to narrow a list too long to scan; items can be objects with a `label`. */
export default function Overview() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-person">Person</FieldLabel>
      <Combobox items={PEOPLE}>
        <ComboboxInput id="combobox-person" placeholder="Search by name" />
        <ComboboxContent>
          <ComboboxEmpty>No matching people</ComboboxEmpty>
          <ComboboxList>
            {(item: Person) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
```

### Usage

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@robomous/ui-core";

const FRUITS = ["Apple", "Banana", "Cherry", "Grape"];

export function FruitFilter() {
  return (
    <Combobox items={FRUITS}>
      <ComboboxInput placeholder="Filter by name" aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxEmpty>No matching fruit</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
```

> **Note: The list is a function**
>
> Pass the data to `items` on `Combobox`, and give `ComboboxList` a function child, called once per
> item after filtering. There is no separate render prop, and `ComboboxEmpty` shows itself once that
> list has nothing left to call it with.

### Composition

```text
Combobox
├─ ComboboxInput
├─ ComboboxChips
│  ├─ ComboboxChip
│  └─ ComboboxChipsInput
└─ ComboboxContent
   ├─ ComboboxStatus
   └─ ComboboxList
      ├─ ComboboxGroup
      │  ├─ ComboboxLabel
      │  └─ ComboboxCollection
      │     └─ ComboboxItem
      ├─ ComboboxItem
      ├─ ComboboxSeparator
      └─ ComboboxEmpty

Combobox (virtualized)
├─ ComboboxInput
└─ ComboboxContent
   ├─ ComboboxEmpty
   └─ ComboboxVirtualList
      └─ ComboboxItem
```

### Examples

#### Filter as you type

The plain form: strings in, one string out. The reader types, the list narrows, and Enter or a click
fills the input. Use it for a list long enough that scanning is slower than typing.

Demo `examples/catalog/src/demos/combobox/single-select.tsx`:

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const FRUITS = ["Apple", "Banana", "Blueberry", "Cherry", "Grape", "Raspberry", "Strawberry"];

/** Filters as you type; `ComboboxList` takes a function child, one call per matching item. */
export default function SingleSelect() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-fruit">Fruit</FieldLabel>
      <Combobox items={FRUITS}>
        <ComboboxInput id="combobox-fruit" placeholder="Filter by name" />
        <ComboboxContent>
          <ComboboxEmpty>No matching fruit</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
```

#### Clearable

`showClear` on `ComboboxInput` swaps the trigger chevron for a clear button once a value is picked,
so emptying the field does not need the keyboard. Use it where "none" is a valid answer.

Demo `examples/catalog/src/demos/combobox/clearable.tsx`:

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const FRUITS = ["Apple", "Banana", "Cherry"];

/** `showClear` swaps the trigger chevron for a clear button once a value is picked. */
export default function Clearable() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-clearable">Fruit</FieldLabel>
      <Combobox items={FRUITS} defaultValue="Apple">
        <ComboboxInput id="combobox-clearable" showClear placeholder="Pick a fruit" />
        <ComboboxContent>
          <ComboboxEmpty>No matching fruit</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
```

#### Groups

For categorised data, make each item of `items` a group, `{ value, items }`, and render
`ComboboxGroup` with a `ComboboxLabel` and a `ComboboxCollection` for the group's own items. A group
whose items are all filtered out disappears with its label.

Demo `examples/catalog/src/demos/combobox/grouped.tsx`:

```tsx
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@robomous/ui-core";

const FOODS = [
  { value: "Fruits", items: ["Apple", "Banana", "Cherry"] },
  { value: "Vegetables", items: ["Carrot", "Spinach"] },
];

/** Groups are objects with an `items` array; filtering hides a group once none of its items match. */
export default function Grouped() {
  return (
    <Combobox items={FOODS}>
      <ComboboxInput placeholder="Search foods" aria-label="Food" className="w-full max-w-xs" />
      <ComboboxContent>
        <ComboboxEmpty>No matching foods</ComboboxEmpty>
        <ComboboxList>
          {(group: (typeof FOODS)[number]) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
```

#### Multi-select

Setting `multiple` collects values into an array. There is no input left to anchor the popup to, so
a multi-select swaps `ComboboxInput` for `ComboboxChips`, and `useComboboxAnchor` gives
`ComboboxContent` an element to position against instead.

Demo `examples/catalog/src/demos/combobox/multi-select.tsx`:

```tsx
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
  useComboboxAnchor,
} from "@robomous/ui-core";
import { useState } from "react";

interface Person {
  value: string;
  label: string;
}

const PEOPLE: Person[] = [
  { value: "alex", label: "Alex Morgan" },
  { value: "sam", label: "Sam Rivera" },
  { value: "jordan", label: "Jordan Lee" },
  { value: "taylor", label: "Taylor Kim" },
];

/** `multiple` collects values into an array; `ComboboxChips` anchors the popup instead of an input. */
export default function MultiSelect() {
  const anchor = useComboboxAnchor();
  const [value, setValue] = useState<Person[]>([PEOPLE[0], PEOPLE[2]]);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="combobox-multiple">People</FieldLabel>
      <Combobox items={PEOPLE} multiple value={value} onValueChange={setValue}>
        <ComboboxChips ref={anchor}>
          {value.map((person) => (
            <ComboboxChip key={person.value}>{person.label}</ComboboxChip>
          ))}
          <ComboboxChipsInput id="combobox-multiple" placeholder="Add a person" />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No matching people</ComboboxEmpty>
          <ComboboxList>
            {(person: Person) => (
              <ComboboxItem key={person.value} value={person}>
                {person.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
```

#### Controlled

`value` and `onValueChange` hand the selection to your state. It is `null` when nothing is chosen,
so type the state as `string | null`. Here the choice is echoed beside the field, which is the usual
reason to control it: something else on the screen follows it.

Demo `examples/catalog/src/demos/combobox/controlled.tsx`:

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@robomous/ui-core";
import { useState } from "react";

const FRUITS = ["Apple", "Banana", "Cherry"];

/** With `value` and `onValueChange` the selection lives in your state; it is `null` when empty. */
export default function Controlled() {
  const [value, setValue] = useState<string | null>("Apple");

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Combobox items={FRUITS} value={value} onValueChange={setValue}>
        <ComboboxInput showClear placeholder="Pick a fruit" aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxEmpty>No matching fruit</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <p className="text-muted-foreground">Selected: {value ?? "none"}</p>
    </div>
  );
}
```

#### Loaded as you type

For a list fetched from a server, give `Combobox` `filter={null}` so it does not filter what you
fetched, and keep the items in your state. Render a `ComboboxStatus` in `ComboboxContent` and write
its text: "Searching…" while the request runs, then the count or "No results". It is a polite live
region that stays mounted, so only its children change, and a screen reader speaks each new text.
Write it when the request starts and when it returns, not on every key; a stale response should
never reach it. Empty, it takes no space, and `className="sr-only"` keeps the text for screen
readers only.

Demo `examples/catalog/src/demos/combobox/async-search.tsx`:

```tsx
import * as React from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const PEOPLE = ["Ada Lovelace", "Alan Turing", "Annie Easley", "Grace Hopper", "Margaret Hamilton"];

/** A stand-in for a request: resolves with the people whose name contains the query. */
const search = (query: string) =>
  new Promise<string[]>((resolve) =>
    setTimeout(
      () => resolve(PEOPLE.filter((p) => p.toLowerCase().includes(query.toLowerCase()))),
      600,
    ),
  );

/**
 * A search that loads its items. `filter={null}` hands the filtering to the server, and the
 * `ComboboxStatus` says "Searching" and then how many people came back. It stays mounted and only
 * its text changes, which is what makes a screen reader speak it; the text is written when the
 * request starts and when the results arrive, not on every key.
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

  const message = !query
    ? ""
    : loading
      ? "Searching…"
      : items.length === 0
        ? "No people found"
        : `${items.length} ${items.length === 1 ? "person" : "people"} found`;

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-async">Person</FieldLabel>
      <Combobox items={items} filter={null} onInputValueChange={setQuery}>
        <ComboboxInput id="combobox-async" placeholder="Search by name" />
        <ComboboxContent>
          <ComboboxStatus>{message}</ComboboxStatus>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
```

#### Disabled

Disabled locks both the input and its trigger. Say nearby why the choice is locked.

Demo `examples/catalog/src/demos/combobox/disabled.tsx`:

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const FRUITS = ["Apple", "Banana", "Cherry"];

/** Disabled locks both the input and its trigger. */
export default function Disabled() {
  return (
    <Field data-disabled className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-disabled">Fruit</FieldLabel>
      <Combobox items={FRUITS} defaultValue="Apple" disabled>
        <ComboboxInput id="combobox-disabled" disabled placeholder="Pick a fruit" />
        <ComboboxContent>
          <ComboboxEmpty>No matching fruit</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
```

### Large and remote collections

Every match is rendered, so the cost of the list grows with the collection. Measured in Chromium
with `{ value, label }` items (ADR 0001, *Combobox and Command evaluation*;
`scripts/bench-combobox-command.ts`, compare runs on one machine):

| Items | Opens in | A key that keeps every match | All items back | Frames over 50 ms |
| --- | --- | --- | --- | --- |
| 1,000 | about 44 ms | about 22 ms | about 40 ms | 0 |
| 10,000 | about 300 ms | about 105 ms | about 375 ms | 7 |

Up to about 2,000 items nothing needs doing. Past 2,000–3,000, cap what renders or stop sending the
whole collection to the browser.

#### Cap the results with `limit`

`limit` on `Combobox` renders at most that many matches. The filter still sees every item, so the
reader reaches the rest by typing more. With `limit={100}` every step stays under about 36 ms at
10,000 items, the same as at 1,000, and nothing is added to the bundle. Say near the field that the
list is capped, so a short list is not read as a short collection.

Demo `examples/catalog/src/demos/combobox/large-collection.tsx`:

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldDescription,
  FieldLabel,
} from "@robomous/ui-core";

const ITEMS = Array.from({ length: 10_000 }, (_, index) => `Item ${index + 1}`);

/** 10,000 items, with `limit` capping what is rendered; typing narrows the matches, as usual. */
export default function LargeCollection() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-large">Item</FieldLabel>
      <Combobox items={ITEMS} limit={100}>
        <ComboboxInput
          id="combobox-large"
          placeholder="Search 10,000 items"
          aria-describedby="combobox-large-hint"
        />
        <ComboboxContent>
          <ComboboxEmpty>No matching item</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription id="combobox-large-hint">
        The list shows 100 matches at most; keep typing to narrow it.
      </FieldDescription>
    </Field>
  );
}
```

#### Filter on the server

For a collection that should not reach the browser at all, turn the built-in filter off with
`filter={null}` and replace `items` as the reader types, through `onInputValueChange`. Base UI then
shows exactly the items you give it, whatever they contain, so the server's idea of a match (a
prefix, a typo, a synonym) is the one the reader sees.

```tsx
function CitySearch() {
  const [query, setQuery] = React.useState("");
  const [items, setItems] = React.useState<string[]>([]);

  React.useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/cities?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then(setItems, () => {});
    return () => controller.abort();
  }, [query]);

  return (
    <Combobox items={items} filter={null} onInputValueChange={setQuery}>
      <ComboboxInput aria-label="City" />
      <ComboboxContent>
        <ComboboxEmpty>No matching city</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
```

The component does not debounce or drop a stale response for you: aborting the previous request in
the effect's cleanup does the second, and a debounced `query` is yours to add. To announce the
request and the count, put the words in `ComboboxStatus`, as in *Loaded as you type*.

#### Show the whole collection

> **Warning: Experimental**
>
> `ComboboxVirtualList` places its rows with UI SDK's `createVirtualizer`, a beta dependency held at
> an exact version. A minor release may change its props or `data-slot`s, and the release's
> migration guide names any such change. The rest of Combobox is stable.

A plain `ComboboxList` renders every match. That is fine to a few thousand items; past that, opening
the list and widening the filter take hundreds of milliseconds. When the reader narrows the list by
typing, cap it with `limit` on `Combobox` instead. When the whole collection must stay scrollable,
put `virtualized` on `Combobox` and `ComboboxVirtualList` in place of `ComboboxList`: only the rows
in view are in the DOM, and the arrow keys still reach every match. Here, 10,000 frames.

Demo `examples/catalog/src/demos/combobox/virtualized.tsx`:

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxVirtualList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

type Frame = { value: string; label: string };

const FRAMES: Frame[] = Array.from({ length: 10_000 }, (_, i) => ({
  value: `frame-${i + 1}`,
  label: `Frame ${i + 1}`,
}));

/**
 * 10,000 frames, every one reachable by scrolling or with the arrow keys, and only the rows in view
 * in the DOM. `virtualized` on the root, `ComboboxVirtualList` in place of `ComboboxList`.
 */
export default function Virtualized() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-frame">Frame</FieldLabel>
      <Combobox items={FRAMES} virtualized>
        <ComboboxInput id="combobox-frame" placeholder="Search 10,000 frames" />
        <ComboboxContent>
          <ComboboxEmpty>No matching frame</ComboboxEmpty>
          <ComboboxVirtualList>
            {(frame: Frame) => (
              <ComboboxItem key={frame.value} value={frame}>
                {frame.label}
              </ComboboxItem>
            )}
          </ComboboxVirtualList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
```

```tsx
<Combobox items={frames} virtualized>
  <ComboboxInput aria-label="Frame" />
  <ComboboxContent>
    <ComboboxEmpty>No matching frame</ComboboxEmpty>
    <ComboboxVirtualList>
      {(frame: Frame) => (
        <ComboboxItem key={frame.value} value={frame}>
          {frame.label}
        </ComboboxItem>
      )}
    </ComboboxVirtualList>
  </ComboboxContent>
</Combobox>
```

`items` must be a flat array: groups are not virtualized. Rows are measured as they render, so a
row may be taller than the rest; pass `estimateSize` when they differ, to keep the scrollbar steady.
Find in page sees only the rows in the DOM.

### Guidelines

**Do**

- Use a combobox when the list is long enough that typing beats scrolling.
- Write a specific `ComboboxEmpty` message that names what was searched.
- Render a `ComboboxStatus` for an asynchronous list, and keep it mounted; change its text, not its presence.
- Pass objects with `value` and `label` when an item carries more than a string.
- Cap a very large list with `limit`, or filter it on the server with `filter={null}`.
- Give the input an `aria-label` or a `FieldLabel` pointing at its `id`; the open list takes its name from it.

**Don't**

- Don't use a combobox for five options or fewer; a `Select` is simpler.
- Don't use it to run commands; that is a `Command`.
- Don't use `ComboboxInput` with `multiple`; use `ComboboxChips`.
- Don't let the reader type a value that is not in the list and expect it to stick.

### Accessibility

The input is a `combobox` with `aria-expanded` and `aria-controls`, and the popup is a `listbox` of
`option`s. Focus stays in the input while the highlighted option is announced through
`aria-activedescendant`. In a `ComboboxVirtualList`, where only some options are in the DOM, each
one carries `aria-posinset` and `aria-setsize`, so a screen reader can say where it sits in the
whole, and the highlighted option is kept in the DOM wherever the list is scrolled.

`ComboboxEmpty` and `ComboboxStatus` are polite live regions. `ComboboxEmpty` speaks when no item
matches; a count or a loading message is the text you give `ComboboxStatus`.

A `disabled` item has `aria-disabled` and is never chosen by Enter or a click, but the arrow keys
still stop on it. That is Base UI's behaviour, and the opposite of `Command`, whose arrow keys skip
disabled items. Say nearby why an option is unavailable, since the reader can land on it.

The chevron and clear buttons hold only an icon, so they are named "Show options" and "Clear". For
another language, pass `triggerLabel` and `clearLabel` to `ComboboxInput`, or `label` to a
`ComboboxTrigger` used on its own. A chip's remove button is named "Remove" and the chip's text;
`removeLabel` on `ComboboxChip` replaces the whole name.

| Key | Action |
| --- | --- |
| Arrow Down | Opens the list, then moves the highlight down. |
| Arrow Up | Moves the highlight up. |
| Enter | Chooses the highlighted item. |
| Escape | Closes the list. |
| Backspace | In a multi-select with an empty input, removes the last chip. |

## Related

- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
