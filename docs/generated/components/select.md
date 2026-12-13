# Select

> A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.

```tsx
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Select
- **Source:** `src/components/select.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader picks one value from four or more options in a form, or where space is tight.

## When not to use

For two or three options to compare, use RadioGroup. For a long list the reader searches by typing, use Combobox.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Select` | — | The root: holds the value and the open state of a select. Renders no element; `select` is not in the page. |
| `SelectContent` | `select-content` | The list. It opens beside the trigger, never over it: below and aligned to its start unless the call site picks another `side` or `align`, and on the opposite side when there is no room. It has no exit animation, so it is gone on the frame a choice or Escape closes it. |
| `SelectGroup` | `select-group` | — |
| `SelectItem` | `select-item` | — |
| `SelectLabel` | `select-label` | — |
| `SelectScrollDownButton` | `select-scroll-down-button` | — |
| `SelectScrollUpButton` | `select-scroll-up-button` | — |
| `SelectSeparator` | `select-separator` | — |
| `SelectTrigger` | `select-trigger` | — |
| `SelectValue` | `select-value` | — |

## API

### Select

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Root>` does, plus:

No props of its own.

### SelectContent

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `"item-aligned" \| "popper"` | `"popper"` | `popper` opens the list beside the trigger, at least as wide as it. `item-aligned` opens it over the trigger so the selected option sits where the value was, as a native select does; it hides the trigger and ignores `side`, `align` and `sideOffset`. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | The side of the trigger the list opens on. Pick it for the place: `top` in a status bar at the foot of a window, `bottom` in a form or a toolbar. It flips to the opposite side when there is no room. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | How the list lines up with the trigger along that side: `end` for a filter at the end of a toolbar. |
| `sideOffset` | `number` | `6` | The gap between the trigger and the list, in pixels. |
| `collisionPadding` | `React.ComponentProps<typeof SelectPrimitive.Content>["collisionPadding"]` | `12` | How close to the edge of the viewport the list may come before it flips or shifts, in pixels. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SelectGroup

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Group>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SelectItem

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SelectLabel

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Label>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SelectScrollDownButton

Accepts everything `React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SelectScrollUpButton

Accepts everything `React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SelectSeparator

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SelectTrigger

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default"` | `"default"` | The trigger's height: `sm` is shorter than `default`. |
| `multiline` | `boolean` | `false` | Let the closed trigger wrap and grow to its value instead of clamping it to one line. The trigger is `whitespace-nowrap` by default — lifting that is part of the prop's job, because `line-clamp-none` alone leaves a long value on one line, overflowing the box. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SelectValue

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Value>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Select`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.
- `Select`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Select`
- **`asChild`:** `SelectContent`, `SelectGroup`, `SelectItem`, `SelectLabel`, `SelectScrollDownButton`, `SelectScrollUpButton`, `SelectSeparator`, `SelectTrigger`, `SelectValue`

## Guide

Demo `examples/catalog/src/demos/select/overview.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";

/** The trigger shows the chosen value, or a placeholder when nothing is chosen yet. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="select-fruit">Fruit</FieldLabel>
        <Select defaultValue="apple">
          <SelectTrigger id="select-fruit" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
            <SelectItem value="blueberry">Blueberry</SelectItem>
            <SelectItem value="cherry">Cherry</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel htmlFor="select-color">Color</FieldLabel>
        <Select>
          <SelectTrigger id="select-color" className="w-full">
            <SelectValue placeholder="Choose a color" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="red">Red</SelectItem>
            <SelectItem value="green">Green</SelectItem>
            <SelectItem value="blue">Blue</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
```

### Usage

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

export function FruitPicker() {
  return (
    <Select defaultValue="apple">
      <SelectTrigger aria-label="Fruit">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
      </SelectContent>
    </Select>
  );
}
```

> **Note: Give the trigger a name**
>
> `SelectTrigger` shows the chosen value but not a label. Name it with `aria-label`, or put it in a
> `Field` and point a `FieldLabel` at it with `htmlFor` and the trigger's `id`.

> **Note: Where the list opens**
>
> The list opens below the trigger, aligned to its start and at least as wide, and flips above it
> when there is no room below. Where below is the wrong place, pick the side with `side` and
> `align` on `SelectContent`, as the examples under *Side* and *In place* do.

### Composition

```text
Select
├─ SelectTrigger
│  └─ SelectValue
└─ SelectContent
   ├─ SelectScrollUpButton
   ├─ SelectGroup
   │  ├─ SelectLabel
   │  └─ SelectItem
   ├─ SelectSeparator
   └─ SelectScrollDownButton
```

### Examples

#### Controlled

Use `value` and `onValueChange` when something else follows the choice. Here the line under the
field echoes it. Mark an option you cannot offer yet with `disabled` on its
`SelectItem`; it stays visible but cannot be chosen.

Demo `examples/catalog/src/demos/select/controlled.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";
import { useState } from "react";

/** Control it with `value` and `onValueChange`; a `disabled` item stays visible but cannot be chosen. */
export default function Controlled() {
  const [value, setValue] = useState("option-1");

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Field>
        <FieldLabel htmlFor="select-controlled">Option</FieldLabel>
        <Select value={value} onValueChange={setValue}>
          <SelectTrigger id="select-controlled" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="option-1">Option 1</SelectItem>
            <SelectItem value="option-2">Option 2</SelectItem>
            <SelectItem value="option-3">Option 3</SelectItem>
            <SelectItem value="option-4" disabled>
              Option 4
            </SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <p className="text-muted-foreground">Selected: {value}</p>
    </div>
  );
}
```

#### Groups

`SelectGroup` and `SelectLabel` split a long list into named sections, with `SelectSeparator`
between them. Reach for groups once a list passes about seven items and has a natural category.

Demo `examples/catalog/src/demos/select/groups.tsx`:

```tsx
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";

/** `SelectGroup` and `SelectLabel` split a long list into named sections. */
export default function Groups() {
  return (
    <Select defaultValue="apple">
      <SelectTrigger className="w-full max-w-xs" aria-label="Food">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Fruits</SelectLabel>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Vegetables</SelectLabel>
          <SelectItem value="carrot">Carrot</SelectItem>
          <SelectItem value="spinach">Spinach</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
```

#### With icons

An icon placed inside a `SelectItem` is part of its text, so the closed trigger repeats it. Use
icons when the options differ in kind, such as channels or file types, and skip them when they
would be the same on every row.

Demo `examples/catalog/src/demos/select/with-icons.tsx`:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";
import { BellIcon, MailIcon, MessageSquareIcon } from "@robomous/ui-core/icons";

/** An icon inside a `SelectItem` is part of its text, so the closed trigger shows it too. */
export default function WithIcons() {
  return (
    <Select defaultValue="email">
      <SelectTrigger className="w-full max-w-xs" aria-label="Channel">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="email">
          <MailIcon />
          Email
        </SelectItem>
        <SelectItem value="message">
          <MessageSquareIcon />
          Message
        </SelectItem>
        <SelectItem value="push">
          <BellIcon />
          Notification
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
```

#### Sizes

Two trigger heights: `default` for a form, `sm` for a dense toolbar or table header. Both keep the
same radius scale as the rest of the field controls.

Demo `examples/catalog/src/demos/select/sizes.tsx`:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

/** Two trigger heights: `default` and `sm`. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select defaultValue="option-1">
        <SelectTrigger className="w-40" aria-label="Default size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="option-1">Default</SelectItem>
          <SelectItem value="option-2">Option 2</SelectItem>
        </SelectContent>
      </Select>
      <Select defaultValue="option-1">
        <SelectTrigger size="sm" className="w-40" aria-label="Small size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="option-1">Small</SelectItem>
          <SelectItem value="option-2">Option 2</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
```

#### Multiline

The trigger is `whitespace-nowrap` by default, so a long value clips. `multiline` lets the closed
trigger wrap and grow to its value instead; the demo sets the two side by side. `line-clamp-none` on its own would leave the value on
one line, overflowing the box, so the prop does both jobs together.

Demo `examples/catalog/src/demos/select/multiline.tsx`:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

const LONG = "A long option label that does not fit on one line inside a narrow trigger";

/** `multiline` lets a long value wrap instead of clamping to one line. */
export default function Multiline() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-muted-foreground">Default</span>
        <Select defaultValue="long">
          <SelectTrigger className="w-full" aria-label="Clamped">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="long">{LONG}</SelectItem>
            <SelectItem value="short">Short option</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">multiline</code>
        <Select defaultValue="long">
          <SelectTrigger multiline className="w-full" aria-label="Multiline">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="long">{LONG}</SelectItem>
            <SelectItem value="short">Short option</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
```

#### Side

`side` on `SelectContent` picks the side of the trigger the list opens on: `bottom` (the default),
`top`, `right` or `left`. `align` lines it up with the trigger's `start` (the default), `center` or
`end`, and `sideOffset` sets the gap in pixels. Whatever the side, the list flips to the opposite
one when it would not fit, keeping `collisionPadding` (12px) from the edge of the viewport.

Demo `examples/catalog/src/demos/select/side.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ToggleGroup,
  ToggleGroupItem,
} from "@robomous/ui-core";
import { useState } from "react";

type Side = "bottom" | "top" | "right" | "left";

const SIDES: Side[] = ["bottom", "top", "right", "left"];
const ROBOTS = ["AMR-07", "AMR-12", "AMR-17", "AMR-21", "AGV-03", "AGV-05"];

/** `side` on `SelectContent` picks where the list opens; it flips when there is no room. */
export default function Side() {
  const [side, setSide] = useState<Side>("bottom");

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={0}
        value={side}
        onValueChange={(value) => value && setSide(value as Side)}
        aria-label="Side"
      >
        {SIDES.map((value) => (
          <ToggleGroupItem key={value} value={value}>
            {value}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Field>
        <FieldLabel htmlFor="select-side">Assign to robot</FieldLabel>
        <Select>
          <SelectTrigger id="select-side" className="w-full" aria-describedby="select-side-hint">
            <SelectValue placeholder="Choose a robot" />
          </SelectTrigger>
          <SelectContent side={side}>
            {ROBOTS.map((robot) => (
              <SelectItem key={robot} value={robot}>
                {robot}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription id="select-side-hint">Opens on the side chosen above.</FieldDescription>
      </Field>
    </div>
  );
}
```

#### In place

Choose the side for the place the select sits in, and check it there. A select in a status bar at
the foot of a window opens upward, over the work rather than off the window. A filter at the end of
a toolbar opens below and aligned to its end, so the list stays under the toolbar instead of
running past it.

Demo `examples/catalog/src/demos/select/placement.tsx`:

```tsx
import {
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";
import { ServerIcon, SunriseIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

type Status = "online" | "charging" | "fault";

const STATUS_LABEL: Record<Status, string> = {
  online: "Online",
  charging: "Charging",
  fault: "Fault",
};
const STATUS_BADGE = { online: "success", charging: "info", fault: "destructive" } as const;

const ROBOTS: { id: string; zone: string; status: Status }[] = [
  { id: "AMR-07", zone: "Aisle 4", status: "online" },
  { id: "AMR-12", zone: "Dock B", status: "charging" },
  { id: "AMR-21", zone: "Picking 2", status: "online" },
  { id: "AGV-05", zone: "Outbound", status: "fault" },
];

/**
 * Each select opens on the side its place calls for: the toolbar filter below and aligned to its
 * end, the status bar selects upward, away from the edge of the window.
 */
export default function Placement() {
  const [status, setStatus] = useState<"all" | Status>("all");
  const robots = ROBOTS.filter((robot) => status === "all" || robot.status === status);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <span className="font-medium">Fleet · almacen-norte</span>
        <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
          <SelectTrigger size="sm" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="bottom" align="end">
            <SelectItem value="all">All statuses</SelectItem>
            {(Object.keys(STATUS_LABEL) as Status[]).map((value) => (
              <SelectItem key={value} value={value}>
                {STATUS_LABEL[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <ul className="divide-y">
        {robots.map((robot) => (
          <li key={robot.id} className="flex items-center justify-between gap-2 px-3 py-2">
            <span className="font-mono">{robot.id}</span>
            <span className="text-muted-foreground">{robot.zone}</span>
            <Badge variant={STATUS_BADGE[robot.status]}>{STATUS_LABEL[robot.status]}</Badge>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-1 border-t bg-muted/40 px-2 py-1">
        <Select defaultValue="production">
          <SelectTrigger size="sm" aria-label="Environment">
            <ServerIcon />
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem value="production">Production</SelectItem>
            <SelectItem value="staging">Staging</SelectItem>
            <SelectItem value="simulation">Simulation</SelectItem>
          </SelectContent>
        </Select>
        <Select defaultValue="morning">
          <SelectTrigger size="sm" aria-label="Shift">
            <SunriseIcon />
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem value="morning">Morning shift</SelectItem>
            <SelectItem value="afternoon">Afternoon shift</SelectItem>
            <SelectItem value="night">Night shift</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto pr-1 text-muted-foreground">Synced 12s ago</span>
      </div>
    </div>
  );
}
```

#### Position

`SelectContent` defaults to `position="popper"`: the list opens beside the trigger and leaves it in
view. `position="item-aligned"` lays the list over the trigger instead, so the selected option sits
where the value was, as a native select does. It hides the trigger and ignores `side`, `align` and
`sideOffset`; keep it for a select that stands alone, where nothing around it needs to stay visible.

Demo `examples/catalog/src/demos/select/position.tsx`:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

const OPTIONS = ["Option 1", "Option 2", "Option 3"];

/** `popper` (the default) opens the list below the trigger; `item-aligned` lays it over the trigger. */
export default function Position() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-4">
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">popper</code>
        <Select defaultValue="Option 2">
          <SelectTrigger className="w-full" aria-label="Popper">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">item-aligned</code>
        <Select defaultValue="Option 2">
          <SelectTrigger className="w-full" aria-label="Item-aligned">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="item-aligned">
            {OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
```

#### Disabled

Disabled keeps the arrow cursor and drops to half opacity: nothing will respond to a press. Say
nearby why the choice is locked.

Demo `examples/catalog/src/demos/select/disabled.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";

/** A disabled select keeps its value but nothing responds to a press. */
export default function Disabled() {
  return (
    <Field data-disabled className="w-full max-w-xs">
      <FieldLabel htmlFor="select-disabled">Option</FieldLabel>
      <Select defaultValue="option-1" disabled>
        <SelectTrigger id="select-disabled" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="option-1">Option 1</SelectItem>
          <SelectItem value="option-2">Option 2</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
```

### Guidelines

**Do**

- Use a select for four or more options, or when space is tight.
- Preselect the common choice with `defaultValue`, or give `SelectValue` a placeholder.
- Group long lists with `SelectGroup` and `SelectLabel`.
- Make the trigger full width inside a form so its edge lines up with the inputs around it.
- Pick `side` and `align` for where the select sits: `top` in a status bar, `end` at the end of a toolbar.

**Don't**

- Don't use a select for two or three options the reader should compare; use a `RadioGroup`.
- Don't hide an action in a select; commands belong in a `DropdownMenu`.
- Don't put long lists with search needs in a select; use a `Combobox`.
- Don't leave the trigger without a label or an `aria-label`.
- Don't add the placeholder as an option; it belongs to `SelectValue` and shows only while nothing is chosen.

### Accessibility

Radix renders the trigger as a `button` with `role="combobox"` and `aria-expanded`, and the open list
as a `listbox` of `option`s, so a screen reader announces the value and the position in the list.
The chosen option carries `aria-selected` and a check, and its weight rises, so the mark is not
colour alone. The list leaves on the frame a choice or Escape closes it, with no exit animation,
and focus goes back to the trigger.
Inside a `<form>`, pass `name` and Radix adds a hidden native `<select>` so the value posts.

| Key | Action |
| --- | --- |
| Space / Enter / Arrow Down | Opens the list from the trigger. |
| Arrow Up / Arrow Down | Moves the highlight between options. |
| Enter / Space | Chooses the highlighted option and closes. |
| Escape | Closes the list without changing the value. |
| Type a letter | Jumps to the option that starts with it. |

## Related

- [Combobox](combobox.md): A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
