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
| `SelectContent` | `select-content` | — |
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
| `position` | `"item-aligned" \| "popper"` | `"item-aligned"` | `item-aligned` opens the list over the trigger so the selected option sits on it, as a native select does; `popper` opens it beside the trigger like a popover. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | How the list lines up with the trigger. It applies to `popper`; `item-aligned` ignores it. |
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

#### Position

`SelectContent` defaults to `position="item-aligned"`, which lays the list over the trigger so the
selected option sits where the value was, as a native select does. `position="popper"` opens below
the trigger like a menu and matches its width. Use it in toolbars, where covering the trigger
would hide the context.

Demo `examples/catalog/src/demos/select/position.tsx`:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

const OPTIONS = ["Option 1", "Option 2", "Option 3"];

/** `item-aligned` (the default) lays the list over the trigger; `popper` opens it below. */
export default function Position() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-4">
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">item-aligned</code>
        <Select defaultValue="Option 2">
          <SelectTrigger className="w-full" aria-label="Item-aligned">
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
        <code className="text-muted-foreground">popper</code>
        <Select defaultValue="Option 2">
          <SelectTrigger className="w-full" aria-label="Popper">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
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

**Don't**

- Don't use a select for two or three options the reader should compare; use a `RadioGroup`.
- Don't hide an action in a select; commands belong in a `DropdownMenu`.
- Don't put long lists with search needs in a select; use a `Combobox`.
- Don't leave the trigger without a label or an `aria-label`.

### Accessibility

Radix renders the trigger as a `button` with `role="combobox"` and `aria-expanded`, and the open list
as a `listbox` of `option`s, so a screen reader announces the value and the position in the list.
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
