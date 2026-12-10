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
| `ComboboxCollection` | `combobox-collection` | — |
| `ComboboxEmpty` | `combobox-empty` | — |
| `ComboboxSeparator` | `combobox-separator` | — |
| `ComboboxChips` | `combobox-chips` | — |
| `ComboboxChip` | `combobox-chip`, `combobox-chip-remove` | — |
| `ComboboxChipsInput` | `combobox-chip-input` | — |
| `ComboboxTrigger` | `combobox-trigger` | — |
| `ComboboxValue` | `combobox-value` | — |

Also exported: `Combobox`, `useComboboxAnchor`.

## API

### ComboboxInput

Accepts everything `ComboboxPrimitive.Input.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showTrigger` | `boolean` | `true` | — |
| `showClear` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | Whether the component should ignore user interaction. |
| `className` | `string` | — | — |

### ComboboxContent

Accepts everything `ComboboxPrimitive.Popup.Props` & `Pick< ComboboxPrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset" | "anchor" >` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `import("@base-ui/react/internals/useAnchorPositioning").Side` | `"bottom"` | — |
| `sideOffset` | `number \| import("@base-ui/react/internals/useAnchorPositioning").OffsetFunction` | `6` | — |
| `align` | `import("@base-ui/react/internals/useAnchorPositioning").Align` | `"start"` | — |
| `alignOffset` | `number \| import("@base-ui/react/internals/useAnchorPositioning").OffsetFunction` | `0` | — |
| `className` | `string` | — | — |

### ComboboxList

Accepts everything `ComboboxPrimitive.List.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxVirtualList

Accepts everything `Omit<ComboboxPrimitive.List.Props, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `estimateSize` | `number` | — | The height of a row before it is measured, in pixels. By default the height of the last row measured. Pass it when the rows differ in height: a close guess keeps the scrollbar steady. |
| `className` | `string` | — | — |

### ComboboxItem

Accepts everything `ComboboxPrimitive.Item.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxGroup

Accepts everything `ComboboxPrimitive.Group.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxLabel

Accepts everything `ComboboxPrimitive.GroupLabel.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxCollection

Accepts everything `ComboboxPrimitive.Collection.Props` does, plus:

No props of its own.

### ComboboxEmpty

Accepts everything `ComboboxPrimitive.Empty.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxSeparator

Accepts everything `ComboboxPrimitive.Separator.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxChips

Accepts everything `React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips>` & `ComboboxPrimitive.Chips.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxChip

Accepts everything `ComboboxPrimitive.Chip.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showRemove` | `boolean` | `true` | — |
| `className` | `string` | — | — |

### ComboboxChipsInput

Accepts everything `ComboboxPrimitive.Input.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxTrigger

Accepts everything `ComboboxPrimitive.Trigger.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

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

#### Virtualized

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
- Pass objects with `value` and `label` when an item carries more than a string.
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
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
