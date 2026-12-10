# ToggleGroup

> A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix ToggleGroup
- **Source:** `src/components/toggle-group.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A handful of options belong to one set that the reader picks from or combines, such as an alignment or a set of text styles.

## When not to use

For switching between panels of content, use Tabs. For a form field where an empty value is invalid, use RadioGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ToggleGroup` | `toggle-group` | — |
| `ToggleGroupItem` | `toggle-group-item` | — |

## API

### ToggleGroup

Accepts everything `React.ComponentProps<typeof ToggleGroupPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline"` | `"default"` | `default` has no border; `outline` draws one. |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | The toggle's height and padding: `default`, `sm` or `lg`. |
| `spacing` | `number` | `1.5` | The gap between the items in steps of the spacing scale. `0` joins them into one bar with shared borders. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | The direction the items run, and the one the arrow keys follow. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ToggleGroupItem

Accepts everything `React.ComponentProps<typeof ToggleGroupPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline"` | `"default"` | `default` has no border; `outline` draws one. |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | The toggle's height and padding: `default`, `sm` or `lg`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `ToggleGroup` `variant`: `default` (default), `outline`
- `ToggleGroup` `size`: `default` (default), `sm`, `lg`
- `ToggleGroupItem` `variant`: `default` (default), `outline`
- `ToggleGroupItem` `size`: `default` (default), `sm`, `lg`

## State

- `ToggleGroup`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/ToggleGroup`
- **Composes:** `Toggle`
- **`asChild`:** `ToggleGroup`, `ToggleGroupItem`

## Guide

Demo `examples/catalog/src/demos/toggle-group/overview.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** Exactly one option is active, so the empty value from pressing the active one is ignored. */
export default function Overview() {
  const [align, setAlign] = useState("left");

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={align}
      onValueChange={(next) => {
        if (next) setAlign(next);
      }}
      aria-label="Text alignment"
    >
      <ToggleGroupItem value="left">
        <AlignLeftIcon data-icon="inline-start" />
        Left
      </ToggleGroupItem>
      <ToggleGroupItem value="center">
        <AlignCenterIcon data-icon="inline-start" />
        Center
      </ToggleGroupItem>
      <ToggleGroupItem value="right">
        <AlignRightIcon data-icon="inline-start" />
        Right
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
```

### Usage

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { LayoutGridIcon, ListIcon } from "@robomous/ui-core/icons";

export function LayoutSwitch() {
  return (
    <ToggleGroup type="single" defaultValue="grid" aria-label="Layout">
      <ToggleGroupItem value="grid" aria-label="Grid">
        <LayoutGridIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="List">
        <ListIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
```

> **Warning: A single group can end up empty**
>
> In `type="single"`, pressing the active item turns it off and `onValueChange` receives an empty
> string. If one option must always be chosen, control the value and ignore the empty one:
> `onValueChange={(next) => next && setValue(next)}`.

### Composition

```text
ToggleGroup
└─ ToggleGroupItem
   └─ <Icon data-icon="inline-start" | "inline-end" />   optional
```

### Examples

#### Single selection

`type="single"` allows at most one pressed item and takes a string `value`. Reach for it when the
options are views of the same thing, such as a grid, a list or a table, and for a toolbar where
the whole group is one icon-only control. Pressing the active item turns it off; the
overview above ignores that empty value so one option always stays chosen.

Demo `examples/catalog/src/demos/toggle-group/single.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { LayoutGridIcon, ListIcon, TableIcon } from "@robomous/ui-core/icons";

/** `type="single"` keeps at most one segment pressed; pressing the active one turns it off again. */
export default function Single() {
  return (
    <ToggleGroup type="single" defaultValue="grid" aria-label="Layout">
      <ToggleGroupItem value="grid" aria-label="Grid">
        <LayoutGridIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="List">
        <ListIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="table" aria-label="Table">
        <TableIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
```

#### Multiple selection

`type="multiple"` takes an array in `value`, so any number of items can stay on. It suits options
that combine, such as bold, italic and underline. Text next to each icon makes
the set readable without hovering.

Demo `examples/catalog/src/demos/toggle-group/multiple.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** `type="multiple"` keeps each segment independent, and its value is an array of the ones that are on. */
export default function Multiple() {
  const [styles, setStyles] = useState(["bold"]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        type="multiple"
        variant="outline"
        value={styles}
        onValueChange={setStyles}
        aria-label="Text style"
      >
        <ToggleGroupItem value="bold">
          <BoldIcon data-icon="inline-start" />
          Bold
        </ToggleGroupItem>
        <ToggleGroupItem value="italic">
          <ItalicIcon data-icon="inline-start" />
          Italic
        </ToggleGroupItem>
        <ToggleGroupItem value="underline">
          <UnderlineIcon data-icon="inline-start" />
          Underline
        </ToggleGroupItem>
      </ToggleGroup>
      <span className="text-muted-foreground">On: {styles.join(", ") || "none"}</span>
    </div>
  );
}
```

#### Welded segments

`spacing={0}` removes the gap and welds the segments into one control, sharing borders. The first
and last item take the group's corner radius. This is the shape for a short range picker, and the
selection drives something else, so it is controlled here.

Demo `examples/catalog/src/demos/toggle-group/welded.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { useState } from "react";

const ranges = ["Day", "Week", "Month", "Year"];

/** `spacing={0}` welds the segments into one control with shared borders; the ends take the group's radius. */
export default function Welded() {
  const [range, setRange] = useState("Week");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={0}
        value={range}
        onValueChange={(next) => {
          if (next) setRange(next);
        }}
        aria-label="Range"
      >
        {ranges.map((value) => (
          <ToggleGroupItem key={value} value={value}>
            {value}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <span className="text-muted-foreground">Showing: {range}</span>
    </div>
  );
}
```

#### Sizes

`size` and `variant` are set once on the group and every item inherits them, so you cannot end up
with mismatched segments. The sizes match `Toggle`: `sm`, `default` and `lg`.

Demo `examples/catalog/src/demos/toggle-group/sizes.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";

/** Set `size` once on the group; every item inherits it, so the segments always match. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <ToggleGroup
          key={size}
          type="single"
          variant="outline"
          size={size}
          defaultValue="two"
          aria-label={`Options, ${size}`}
        >
          <ToggleGroupItem value="one">One</ToggleGroupItem>
          <ToggleGroupItem value="two">Two</ToggleGroupItem>
          <ToggleGroupItem value="three">Three</ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  );
}
```

#### Vertical

`orientation="vertical"` stacks the items, stretches them to one width and turns the arrow keys
to the column's axis: up and down move between items. Use it for a tool rail along the edge of a
canvas. Give the group a width to set the rail's thickness.

Demo `examples/catalog/src/demos/toggle-group/vertical.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { HandIcon, MousePointer2Icon, RulerIcon } from "@robomous/ui-core/icons";

/** `orientation="vertical"` stacks the segments into a slim rail, stretched to one width. */
export default function Vertical() {
  return (
    <ToggleGroup
      type="single"
      orientation="vertical"
      defaultValue="select"
      aria-label="Tools"
      className="w-9"
    >
      <ToggleGroupItem value="select" aria-label="Select">
        <MousePointer2Icon />
      </ToggleGroupItem>
      <ToggleGroupItem value="pan" aria-label="Pan">
        <HandIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="measure" aria-label="Measure">
        <RulerIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
```

### Guidelines

**Do**

- Set `variant` and `size` on the group, not on each item.
- Name the group with `aria-label`, and each icon-only item with its own.
- Choose `type="single"` for exclusive options and `type="multiple"` for independent ones.
- Keep it to a handful of items that fit on one line.

**Don't**

- Don't use it to switch between panels of content; that is `Tabs`.
- Don't use `type="single"` as a form field where an empty value is invalid; use a `RadioGroup`.
- Don't mix text and icon-only items in one group.
- Don't rely on the pressed fill alone when the labels are icons the reader may not know.

### Accessibility

In `type="single"` the group is a `radiogroup` and each item a `radio` with `aria-checked`. In
`type="multiple"` the group is a `toolbar` and each item a button with `aria-pressed`. Either way the
group is one tab stop with roving focus, so the arrow keys along its `orientation` move between
items.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves focus into and out of the group as one stop. |
| ArrowLeft / ArrowRight | Moves focus between items in a horizontal group. |
| ArrowUp / ArrowDown | Moves focus between items in a vertical group. |
| Home / End | Moves focus to the first or last item. |
| Enter / Space | Toggles the focused item. |

## Related

- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
- [ButtonGroup](button-group.md): Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.
