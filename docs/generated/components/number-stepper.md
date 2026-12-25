# NumberStepper

> A single-line number field with decrement and increment buttons, a step, bounds, and parsing that follows the locale. Base UI's NumberField drawn as an InputGroup.

```tsx
import {
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Base UI NumberField
- **Source:** `src/components/number-stepper.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader nudges or types a bounded count or amount, such as items per page, a size or a percentage.

## When not to use

For a continuous choice, use Slider. For paging through results, use Pagination. For free text, use Input.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `NumberStepper` | `number-stepper` | A single-line number field with a decrement and an increment button, a step, bounds, and parsing that follows the locale. It is Base UI's `NumberField` drawn as an `InputGroup`, so a unit or a label is a child composed with `InputGroupAddon` and `InputGroupText`. The root takes the primitive's props as they are: `value` / `defaultValue` and `onValueChange` / `onValueCommitted` (the number, or `null` when the field is empty), `min`, `max`, `step`, `smallStep`, `largeStep`, `snapOnStep`, `allowOutOfRange`, `format` (`Intl.NumberFormatOptions`, for a percentage or a unit), `locale`, `disabled`, `readOnly`, `required`, `name` and `id`. `id` is the id of the input, so a `<label htmlFor>` names it. `className` lands on the root. The field does not fill its column: the control is as wide as its content, `[ - \| 12 \| + ]`, and the root is capped at `max-w-44` (11rem); the input is sized by its value between 5ch and 11ch. To fill a column, give the root `max-w-none *:grow` and the input `flex-1 max-w-none`. Uncontrolled, a form reset puts the value back to `defaultValue`; controlled, the parent owns the reset. |
| `NumberStepperDecrement` | `number-stepper-decrement` | The button that lowers the value by one `step`, and the one a pointer can hold to repeat. It is not a tab stop (the primitive gives it `tabIndex={-1}`): keyboard users step with the arrow keys in the input. It disables itself at `min`. The icon is a minus, replaceable through `children`. It is a full-height cell of the group (28px, `Input`'s height), split from the value by a hairline; its hover is instant, and a press shrinks the icon over 100ms. The invalid state is the group's alone: the buttons keep their hairline and take no `aria-invalid`. |
| `NumberStepperIncrement` | `number-stepper-increment` | The button that raises the value by one `step`, and the one a pointer can hold to repeat. It is not a tab stop (the primitive gives it `tabIndex={-1}`): keyboard users step with the arrow keys in the input. It disables itself at `max`. The icon is a plus, replaceable through `children`. It is a full-height cell like the decrement, split from the value by a hairline. It sits last in the group, so an inline-end `InputGroupAddon` (a unit) placed before it in the tree reads between the value and the button. |
| `NumberStepperInput` | `number-stepper-input` | The text field. Name it with `aria-label`, or with a `<label htmlFor>` that matches the root's `id`. Set `aria-invalid` and `aria-describedby` at the call site; the group draws the invalid ring. Arrow Up and Arrow Down step, with Shift by `largeStep` and with Alt by `smallStep`; Home and End jump to `min` and `max` when they are set. Enter and blur commit what was typed. It is sized by its value, between 5ch and 11ch; give it `flex-1` and `max-w-none` to make it fill. |

## API

### NumberStepper

Accepts everything `NumberFieldPrimitive.Root.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `step` | `number \| "any"` | `1` | Amount to increment and decrement with the buttons and arrow keys, or to scrub with pointer movement in the scrub area. To always enable step validation on form submission, specify the `min` prop explicitly in conjunction with this prop. Specify `step="any"` to always disable step validation; interactive stepping then uses a base amount of `1`, while the alt and shift keys still step by `smallStep` and `largeStep`. |
| `smallStep` | `number` | `0.1` | The small step value of the input element when incrementing while the alt key is held. Snaps to multiples of this value when `snapOnStep` is enabled. |
| `largeStep` | `number` | `10` | The large step value of the input element when incrementing while the shift key is held. Snaps to multiples of this value when `snapOnStep` is enabled. |
| `snapOnStep` | `boolean` | `false` | Whether the value should snap to the nearest step when incrementing or decrementing. |
| `allowOutOfRange` | `boolean` | `false` | When true, direct text entry may be outside the `min`/`max` range without clamping, so native range underflow/overflow validation can occur. Step-based interactions (keyboard arrows, buttons, wheel, scrub) still clamp. |
| `allowWheelScrub` | `boolean` | `false` | Whether to allow the user to scrub the input value with the mouse wheel while focused and hovering over the input. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### NumberStepperDecrement

Accepts everything `NumberFieldPrimitive.Decrement.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### NumberStepperIncrement

Accepts everything `NumberFieldPrimitive.Increment.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### NumberStepperInput

Accepts everything `NumberFieldPrimitive.Input.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `NumberStepper`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `@base-ui/react`
- **Composes:** `InputGroup`

## Guide

Demo `examples/catalog/src/demos/number-stepper/overview.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** A bounded count the reader nudges or types. Arrow keys step by 5, Shift by 25; the buttons name what they change. */
export default function Overview() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-quantity">Quantity</FieldLabel>
      <NumberStepper id="ns-quantity" defaultValue={25} min={1} max={500} step={5} largeStep={25}>
        <NumberStepperDecrement aria-label="Decrease quantity" />
        <NumberStepperInput aria-describedby="ns-quantity-hint" />
        <NumberStepperIncrement aria-label="Increase quantity" />
      </NumberStepper>
      <FieldDescription id="ns-quantity-hint">Between 1 and 500, in steps of 5.</FieldDescription>
    </Field>
  );
}
```

### Usage

```tsx
import {
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

export function ImagesPerJob() {
  return (
    <NumberStepper defaultValue={25} min={1} max={500} step={5} largeStep={25}>
      <NumberStepperDecrement aria-label="Fewer images per job" />
      <NumberStepperInput aria-label="Images per job" />
      <NumberStepperIncrement aria-label="More images per job" />
    </NumberStepper>
  );
}
```

> **Warning: Name the input, and the buttons**
>
> The input needs a name: `aria-label`, or a `<label htmlFor>` that matches the `id` on
> `NumberStepper` (the id lands on the input). The buttons are named "Decrease" and "Increase" by
> default; pass `aria-label` to translate them or to say what they change. An empty field is a
> `null` value.

### Composition

```text
NumberStepper
├── NumberStepperDecrement
├── NumberStepperInput
├── InputGroupAddon        optional: a unit, with InputGroupText
└── NumberStepperIncrement
```

`NumberStepper` renders the Base UI root and its group, drawn as an `InputGroup`, so the height,
surface (a 1px `--input` border on the faint tint), focus ring and tabular figures are the ones `Input`
has. The buttons are full-height cells, `[ − | 12 | + ]`, split from the value by hairlines. Put them
on either side of the input, as above, or both after it. A unit or a prefix is a child composed with
`InputGroupAddon` and `InputGroupText`. There is no `size` prop in v1.

The field does not fill its column. The control is as wide as its content, and the root is capped
at `max-w-44` (11rem); the input is sized by its value, between 5ch and 11ch, so a count of two
digits is not left in a wide box. To fill a column anyway, give the root `max-w-none *:grow` and
the input `flex-1 max-w-none`. The buttons answer a pointer at once (no hover transition), and a press shrinks the
icon over 100ms.

`NumberStepper` takes the primitive's props as they are, so the API is the one Base UI documents:

- **Value:** `value` or `defaultValue`, `onValueChange(value, details)` and
  `onValueCommitted(value, details)`.
- **Range and steps:** `min`, `max`, `step`, `smallStep`, `largeStep`, `snapOnStep` and
  `allowOutOfRange`.
- **Display:** `format` (`Intl.NumberFormatOptions`) and `locale`.
- **Form and state:** `disabled`, `readOnly`, `required`, `name` and `id`.

### Examples

#### Unit

`InputGroupAddon` with `InputGroupText` puts a unit beside the number. Write it before
`NumberStepperIncrement` and it reads between the value and the plus button, which always sits
last. The unit is copy, not part of what is typed.

Demo `examples/catalog/src/demos/number-stepper/with-unit.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  InputGroupAddon,
  InputGroupText,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** A unit is a child, composed with `InputGroupAddon` and `InputGroupText`: copy beside the number, never part of what is typed. */
export default function WithUnit() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-unit">Weight</FieldLabel>
      <NumberStepper id="ns-unit" defaultValue={2.5} min={0} max={10} step={0.5} largeStep={1}>
        <NumberStepperDecrement aria-label="Decrease weight" />
        <NumberStepperInput />
        <InputGroupAddon align="inline-end">
          <InputGroupText>kg</InputGroupText>
        </InputGroupAddon>
        <NumberStepperIncrement aria-label="Increase weight" />
      </NumberStepper>
    </Field>
  );
}
```

#### Percentage

`format={{ style: "percent" }}` shows the fraction 0.8 as 80%, and a typed 50 becomes 0.5. The value
you store stays a fraction; there is no factor prop.

Demo `examples/catalog/src/demos/number-stepper/percentage.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** `format` takes `Intl.NumberFormatOptions`. The value stays a fraction (0.8) while the field shows 80%, so there is no factor to apply. */
export default function Percentage() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-percent">Opacity</FieldLabel>
      <NumberStepper
        id="ns-percent"
        defaultValue={0.8}
        min={0}
        max={1}
        step={0.05}
        largeStep={0.1}
        format={{ style: "percent" }}
      >
        <NumberStepperDecrement aria-label="Decrease opacity" />
        <NumberStepperInput />
        <NumberStepperIncrement aria-label="Increase opacity" />
      </NumberStepper>
    </Field>
  );
}
```

#### Locale

`locale` decides how typed text is read and shown. With `de-DE` a decimal comma and a dot for
thousands are understood, and the value is still the number.

Demo `examples/catalog/src/demos/number-stepper/locale.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** `locale` decides how the text is read and shown: here a decimal comma and a dot for thousands. The value is still the number 1250.5. */
export default function Locale() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-locale">Gewicht (kg)</FieldLabel>
      <NumberStepper
        id="ns-locale"
        locale="de-DE"
        defaultValue={1250.5}
        min={0}
        step={0.5}
        largeStep={50}
      >
        <NumberStepperDecrement aria-label="Weniger" />
        <NumberStepperInput aria-describedby="ns-locale-hint" />
        <NumberStepperIncrement aria-label="Mehr" />
      </NumberStepper>
      <FieldDescription id="ns-locale-hint">Type 1.250,5 or 1250,5.</FieldDescription>
    </Field>
  );
}
```

#### Controlled

`onValueChange` fires on every edit that parses and on every step; `onValueCommitted` fires once
per step and when Enter or blur settles a typed value. Apply the result in `onValueCommitted` when
the change is costly.

Demo `examples/catalog/src/demos/number-stepper/controlled.tsx`:

```tsx
import { useState } from "react";
import {
  Field,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** The value is `number | null`, and `null` is an empty field. `onValueChange` fires on every edit that parses; `onValueCommitted` once per step, or when Enter or blur settles a typed value. */
export default function Controlled() {
  const [value, setValue] = useState<number | null>(8);
  const [committed, setCommitted] = useState<number | null>(8);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Field>
        <FieldLabel htmlFor="ns-batch">Batch size</FieldLabel>
        <NumberStepper
          id="ns-batch"
          value={value}
          onValueChange={setValue}
          onValueCommitted={setCommitted}
          min={1}
          max={64}
        >
          <NumberStepperDecrement aria-label="Smaller batch" />
          <NumberStepperInput />
          <NumberStepperIncrement aria-label="Larger batch" />
        </NumberStepper>
      </Field>
      <p className="text-muted-foreground tabular-nums">
        Value: {value === null ? "empty" : value}. Committed:{" "}
        {committed === null ? "empty" : committed}.
      </p>
    </div>
  );
}
```

#### At a bound

At `min` or `max` the matching button disables itself, and a press-and-hold that reaches the bound
stops there. A value typed outside the range is clamped when it is committed, unless
`allowOutOfRange` is set.

Demo `examples/catalog/src/demos/number-stepper/at-bound.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** At `max` the increment button disables itself, and so does a press-and-hold that reaches it. The arrow keys stop there too. */
export default function AtBound() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-bound">Quantity</FieldLabel>
      <NumberStepper id="ns-bound" defaultValue={10} min={1} max={10}>
        <NumberStepperDecrement aria-label="Decrease quantity" />
        <NumberStepperInput aria-describedby="ns-bound-hint" />
        <NumberStepperIncrement aria-label="Increase quantity" />
      </NumberStepper>
      <FieldDescription id="ns-bound-hint">At most 10.</FieldDescription>
    </Field>
  );
}
```

#### Disabled

Disabled dims the field and both buttons and takes the field out of the tab order. A unit beside it
stays at full contrast, because it is text that still has to be read.

Demo `examples/catalog/src/demos/number-stepper/disabled.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  InputGroupAddon,
  InputGroupText,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** Disabled drops the field and both buttons to half opacity. The unit stays at full contrast: it is text, and still has to be read. */
export default function Disabled() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-disabled">Weight</FieldLabel>
      <NumberStepper id="ns-disabled" defaultValue={12} min={1} max={30} disabled>
        <NumberStepperDecrement aria-label="Decrease weight" />
        <NumberStepperInput />
        <InputGroupAddon align="inline-end">
          <InputGroupText>kg</InputGroupText>
        </InputGroupAddon>
        <NumberStepperIncrement aria-label="Increase weight" />
      </NumberStepper>
    </Field>
  );
}
```

#### Read only

A read-only field stays focusable and selectable, and neither keys nor buttons change the value.
Use it to show a number the reader may copy but not edit.

Demo `examples/catalog/src/demos/number-stepper/read-only.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** Read only: the field takes focus and can be selected and copied, and the value does not change, by key or by button. */
export default function ReadOnly() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-read-only">Quantity</FieldLabel>
      <NumberStepper id="ns-read-only" defaultValue={248} readOnly>
        <NumberStepperDecrement aria-label="Decrease quantity" />
        <NumberStepperInput />
        <NumberStepperIncrement aria-label="Increase quantity" />
      </NumberStepper>
    </Field>
  );
}
```

#### Invalid

`Field` is anatomy, so the call site writes `data-invalid`, `aria-invalid` and `aria-describedby`.
The group draws the ring from `aria-invalid`, and the message carries the reason; colour is never
the only signal.

Demo `examples/catalog/src/demos/number-stepper/invalid.tsx`:

```tsx
import { useState } from "react";
import {
  Field,
  FieldError,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** The call site sets `data-invalid`, `aria-invalid` and `aria-describedby`; the group draws the ring and the text carries the reason. */
export default function Invalid() {
  const [quantity, setQuantity] = useState<number | null>(48);
  const invalid = quantity !== null && quantity > 32;

  return (
    <Field data-invalid={invalid} className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-invalid">Quantity</FieldLabel>
      <NumberStepper id="ns-invalid" value={quantity} onValueChange={setQuantity} min={1} max={64}>
        <NumberStepperDecrement aria-label="Decrease quantity" />
        <NumberStepperInput
          aria-invalid={invalid}
          aria-describedby={invalid ? "ns-invalid-error" : undefined}
        />
        <NumberStepperIncrement aria-label="Increase quantity" />
      </NumberStepper>
      {invalid && <FieldError id="ns-invalid-error">Enter a quantity of 32 or less.</FieldError>}
    </Field>
  );
}
```

### Behaviour that differs from what you might expect

- **Enter commits.** Base UI settles a typed value on blur only. `NumberStepperInput` also commits
  on Enter, so `onValueCommitted` fires, a value out of range is clamped in the text, and a
  surrounding form submits what the field shows.
- **Escape does not revert a draft.** `onValueChange` has already reported every edit that parsed,
  so there is no held-back draft to restore, and the key is left alone so a Dialog or Popover
  around the field still closes on it. To undo, keep the committed value yourself and set it back.
- **The buttons are not tab stops.** The primitive gives them `tabIndex={-1}`, because the
  arrow keys in the input already step. They stay reachable by pointer and by a touch screen
  reader, and are named, and a disabled one is `aria-disabled` rather than `disabled`.
- **The wheel does nothing.** `allowWheelScrub` stays off, so scrolling a page over the field never
  changes it.
- **A form reset** puts an uncontrolled value back to `defaultValue`. With `value`, the parent owns
  the reset. A reset that a script triggers while the focused field holds an uncommitted draft
  leaves that text in place until blur; a Reset button commits the draft first, by blurring it.

### Guidelines

**Do**

- Set `min` and `max` when the number has a range, and say the range in the label or description.
- Choose a `step` that matches how people think about the number, and a `largeStep` for the long way.
- Name the buttons for what they change when the label is not on screen next to them.
- Use `format` for a percentage or a unit that belongs to the number, and an addon for the rest.

**Don't**

- Don't use it for a continuous choice or a position on a scale; use a `Slider`.
- Don't use it to move between pages; use `Pagination`.
- Don't turn the wheel on: a page that scrolls past the field must not change it.
- Don't leave the range unsaid: the screen reader does not announce `min` and `max` for this field.

### Accessibility

The pattern is the WAI-ARIA Spin Button, with one deviation that comes from the primitive. The input
is a text field with `inputmode` and `aria-roledescription="Number field"`; Base UI 1.7.0 does not
give it `role="spinbutton"` or `aria-valuenow`, and `aria-valuemin` and `aria-valuemax` are not
allowed on a text field. A screen reader therefore announces the field by its name, "Number field"
and the text it holds, but not the range. When the range matters, say it in the label or in the
description the input points at with `aria-describedby`, as the examples do.

The group is a `group`. Each button names itself and has `aria-controls` pointing at the input.
Focus is visible on the input and on each button. Disabled and invalid are conveyed by attributes
and text, never by colour alone. In a right-to-left page the group mirrors; the arrow keys do not.

| Key | Action |
| --- | --- |
| Arrow Up / Arrow Down | Increases or decreases the value by one step. |
| Shift + Arrow Up / Arrow Down | Steps by the large step. |
| Alt + Arrow Up / Arrow Down | Steps by the small step. |
| Home / End | Jumps to the minimum or the maximum, when set. |
| Enter | Commits what was typed. |
| Tab | Moves focus past the buttons to the next control, committing a typed value. |

## Related

- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.
- [Slider](slider.md): A value, or a range of them, set in one row that names it, shows it and says it. Each thumb, the element a screen reader announces, carries its own name.
- [Field](field.md): Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.
- [Pagination](pagination.md): A page-by-page control built from real anchors, not buttons, so every step works without JavaScript. `isActive` marks the current page for the eye and for assistive tech together.
