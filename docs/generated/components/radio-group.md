# RadioGroup

> One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.

```tsx
import { RadioGroup, RadioGroupItem } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix RadioGroup
- **Source:** `src/components/radio-group.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader picks exactly one of a few options and should see all of them at once.

## When not to use

For more than about six options, use Select. For picking several, use Checkbox.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `RadioGroup` | `radio-group` | — |
| `RadioGroupItem` | `radio-group-item`, `radio-group-circle`, `radio-group-indicator` | The control is a 24px button with the 16px circle drawn inside it, because WCAG 2.5.8 measures the element that takes the press. A negative margin gives the 4px back to the layout, so the circle sits where it always did. `className` lands on the button, so it takes layout (margin, alignment); the circle is drawn from the button's state. Chosen, the circle fills with `selection`, and a hover over it (or over its `Field`) mixes 10% of `foreground` into the fill (darker in light, lighter in dark); an unchosen circle does not change on hover. Invalid, an unchosen circle takes a destructive edge and a chosen one keeps its fill; both wear the destructive ring, and their focus glow turns destructive. Focus is the soft focus in the selection blue: the edge turns `selection` and `focus-ring-selection` glows outside it. A press gives the circle a little (none under reduced motion). |

## API

### RadioGroup

Accepts everything `React.ComponentProps<typeof RadioGroupPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### RadioGroupItem

Accepts everything `React.ComponentProps<typeof RadioGroupPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `RadioGroup`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/RadioGroup`
- **`asChild`:** `RadioGroup`, `RadioGroupItem`

## Guide

Demo `examples/catalog/src/demos/radio-group/overview.tsx`:

```tsx
import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";
import { useState } from "react";

const options = ["Option 1", "Option 2", "Option 3"];

/** One choice out of a few; the group is controlled with `value` and `onValueChange`. */
export default function Overview() {
  const [value, setValue] = useState(options[0]);

  return (
    <RadioGroup value={value} onValueChange={setValue} aria-label="Options">
      {options.map((option, index) => (
        <div key={option} className="flex items-center gap-2">
          <RadioGroupItem value={option} id={`rg-ov-${index}`} />
          <Label htmlFor={`rg-ov-${index}`}>{option}</Label>
        </div>
      ))}
    </RadioGroup>
  );
}
```

### Usage

```tsx
import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";
import { useState } from "react";

export function PlanPicker() {
  const [plan, setPlan] = useState("basic");

  return (
    <RadioGroup value={plan} onValueChange={setPlan} aria-label="Plan">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="basic" id="plan-basic" />
        <Label htmlFor="plan-basic">Basic</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="pro" id="plan-pro" />
        <Label htmlFor="plan-pro">Pro</Label>
      </div>
    </RadioGroup>
  );
}
```

> **Note: The item has no text**
>
> `RadioGroupItem` is only the circle. Pair each one with a `Label` through `htmlFor` and `id`, and
> name the group itself with `aria-label` or a `FieldLegend`. The group is a grid with a gap, so
> change its layout through `className`.

### Composition

```text
RadioGroup                 role="radiogroup", one tab stop
└─ RadioGroupItem          value, id, disabled, aria-invalid
```

### Examples

#### Options with descriptions

When an option needs a sentence of explanation, wrap each in a horizontal `Field`, and put the
label and description in a `FieldContent` beside the item. A `FieldSet` and `FieldLegend` name the
whole question, and `aria-describedby` ties each description to its item.

Demo `examples/catalog/src/demos/radio-group/default.tsx`:

```tsx
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";

const options = [
  { value: "standard", label: "Standard", hint: "Arrives in 5 to 7 days." },
  { value: "express", label: "Express", hint: "Arrives in 2 days." },
  { value: "pickup", label: "Pickup", hint: "Ready in the store today." },
];

/** When each option needs an explanation, give it a `FieldDescription` and tie it to the item with `aria-describedby`; the `FieldSet` legend names the whole question. */
export default function Default() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend variant="label">Delivery</FieldLegend>
      <RadioGroup defaultValue="standard">
        {options.map((option) => (
          <Field key={option.value} orientation="horizontal">
            <RadioGroupItem
              value={option.value}
              id={`delivery-${option.value}`}
              aria-describedby={`delivery-${option.value}-hint`}
            />
            <FieldContent>
              <FieldLabel htmlFor={`delivery-${option.value}`}>{option.label}</FieldLabel>
              <FieldDescription id={`delivery-${option.value}-hint`}>
                {option.hint}
              </FieldDescription>
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
```

#### Selectable cards

A `FieldLabel` wrapped around a whole `Field` turns the option into a card: it takes a border,
a hover state, a focus ring and a tint when it is checked. Use it for a few big, weighty choices,
like a plan, not for a long list.

Demo `examples/catalog/src/demos/radio-group/cards.tsx`:

```tsx
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";
import { useState } from "react";

const plans = [
  { value: "basic", title: "Basic", description: "A short sentence about this option." },
  { value: "pro", title: "Pro", description: "A short sentence about this option." },
  { value: "team", title: "Team", description: "A short sentence about this option." },
];

/** A `FieldLabel` that wraps the whole `Field` becomes the card: it takes the border, the hover and the tint of the checked option. */
export default function Cards() {
  const [plan, setPlan] = useState("basic");

  return (
    <FieldSet className="w-full max-w-md">
      <FieldLegend variant="label">Plan</FieldLegend>
      <RadioGroup value={plan} onValueChange={setPlan}>
        {plans.map((p) => (
          <FieldLabel key={p.value} htmlFor={`rg-card-${p.value}`}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{p.title}</FieldTitle>
                <FieldDescription>{p.description}</FieldDescription>
              </FieldContent>
              <RadioGroupItem value={p.value} id={`rg-card-${p.value}`} />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
```

#### In a row

The group is a `grid`; add `flex` and a gap through `className` to lay a short list of options out
in a row. Good for a few values on one scale, like a size. Keep the value
controlled when the page reacts to it, as the selection line does here.

Demo `examples/catalog/src/demos/radio-group/inline.tsx`:

```tsx
import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";
import { useState } from "react";

const sizes = ["Small", "Medium", "Large"];

/** The group is a grid; `flex` in `className` lays a short list of options out in a row. */
export default function Inline() {
  const [size, setSize] = useState("Medium");

  return (
    <div className="flex flex-col gap-3">
      <RadioGroup value={size} onValueChange={setSize} aria-label="Size" className="flex gap-6">
        {sizes.map((name) => (
          <div key={name} className="flex items-center gap-2">
            <RadioGroupItem value={name} id={`rg-size-${name}`} />
            <Label htmlFor={`rg-size-${name}`}>{name}</Label>
          </div>
        ))}
      </RadioGroup>
      <p className="text-muted-foreground">Selected: {size}</p>
    </div>
  );
}
```

#### Disabled option

A single disabled option inside an otherwise enabled group, here one that is unavailable.
Its `Label` dims with it, because the item carries `peer` for exactly that pairing. Say why it is
unavailable in the label. `disabled` on the `RadioGroup` itself locks every option, as in the
second group.

Demo `examples/catalog/src/demos/radio-group/disabled.tsx`:

```tsx
import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";

/** `disabled` on one `RadioGroupItem` removes just that option; its `Label` dims with it through `peer`. Put `disabled` on the `RadioGroup` to lock them all. */
export default function Disabled() {
  return (
    <div className="flex flex-wrap gap-12">
      <RadioGroup defaultValue="option-1" aria-label="One option disabled">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-1" id="rg-dis-1" />
          <Label htmlFor="rg-dis-1">Option 1</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-2" id="rg-dis-2" />
          <Label htmlFor="rg-dis-2">Option 2</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-3" id="rg-dis-3" disabled />
          <Label htmlFor="rg-dis-3">Option 3 (unavailable)</Label>
        </div>
      </RadioGroup>
      <RadioGroup defaultValue="option-2" disabled aria-label="Whole group disabled">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-1" id="rg-dis-all-1" />
          <Label htmlFor="rg-dis-all-1">Option 1</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-2" id="rg-dis-all-2" />
          <Label htmlFor="rg-dis-all-2">Option 2</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-3" id="rg-dis-all-3" />
          <Label htmlFor="rg-dis-all-3">Option 3</Label>
        </div>
      </RadioGroup>
    </div>
  );
}
```

#### Invalid

`aria-invalid` on an item rings it in the destructive colour without hiding which option is
selected. Here the selected option is the one the form rejects, and the `FieldError` underneath says
why; the group points at it with `aria-describedby`.

Demo `examples/catalog/src/demos/radio-group/invalid.tsx`:

```tsx
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";

const options = ["Option 1", "Option 2", "Option 3"];

/** `aria-invalid` on each item rings it in the destructive colour while the checked state still reads through; the `FieldError` below says why. */
export default function Invalid() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend variant="label">Choose one</FieldLegend>
      <RadioGroup defaultValue="option-1" aria-describedby="rg-invalid-error">
        {options.map((option, index) => (
          <Field key={option} orientation="horizontal">
            <RadioGroupItem value={`option-${index + 1}`} id={`rg-invalid-${index}`} aria-invalid />
            <FieldLabel htmlFor={`rg-invalid-${index}`}>{option}</FieldLabel>
          </Field>
        ))}
      </RadioGroup>
      <FieldError id="rg-invalid-error">Option 1 is not available for your account.</FieldError>
    </FieldSet>
  );
}
```

### Guidelines

**Do**

- Preselect the safest or most common option, so the group is never empty.
- Use radios when the reader must pick exactly one and should see all options at once.
- Name the group with a `FieldLegend` or `aria-label`, not only the items.
- Keep the option labels parallel: all verbs, or all nouns.

**Don't**

- Don't use radios for an on/off setting; that is a `Switch`.
- Don't use them for more than about six options; use a `Select`.
- Don't let the reader pick several; that is a set of `Checkbox`es.
- Don't leave an item without a label.

### Accessibility

Radix gives the group `role="radiogroup"` and each item `role="radio"` with `aria-checked`, and
keeps a single tab stop: the checked item, or the first one if none is checked. Selection follows
focus, so arrowing through the options changes the value.

The chosen circle fills with the `selection` blue, which reads at least 3:1 against every surface,
and the dot on it 4.5:1; hovering it shifts the fill. Keyboard focus turns the circle's edge blue
and lights a 3px glow of it around the circle: the system's soft focus, in blue, below 3:1 against
the page by the maintainer's choice (DESIGN, *Surfaces, borders and focus*). An invalid item keeps
its red ring (and, unchosen, a red edge), and its glow turns red on focus.

Each item is a 24×24 button with the 16px circle drawn inside it, which meets the 24px target size
(WCAG 2.5.8) without changing how tall a row is.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves focus into and out of the group, to the checked item. |
| Arrow Down / Arrow Right | Moves focus to the next item and selects it; wraps at the end. |
| Arrow Up / Arrow Left | Moves focus to the previous item and selects it; wraps at the start. |
| Space | Selects the focused item if it is not already checked. |

## Related

- [Checkbox](checkbox.md): A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.
- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
- [Switch](switch.md): A setting that applies the moment it is flipped. `role="switch"` with `aria-checked`, not a pressed button, which says something else.
- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
