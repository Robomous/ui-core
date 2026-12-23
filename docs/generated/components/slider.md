# Slider

> A value, or a range of them, set in one row that names it, shows it and says it. Each thumb, the element a screen reader announces, carries its own name.

```tsx
import { Slider } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Slider
- **Source:** `src/components/slider.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader sets a value or a range on a scale where an approximate position is fine.

## When not to use

For an exact number the reader types, use Input. For a few named choices, use Select or RadioGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Slider` | `slider`, `slider-track`, `slider-step`, `slider-range`, `slider-label`, `slider-value`, `slider-thumb`, `slider-handle` | One 32px row that is the whole control, as the scrub field of a design tool: a `muted` trough, and in it a raised block, the filled range, carrying the `label` at its start; the value is written at the end (`slider-value`), on the block once the block reaches it. A thin handle (`slider-handle`) sits 6px inside the block's end, in `ring` at 45%, firmer (65%) while the reader interacts and 1.43 times longer on keyboard focus or a drag; it fades where it would cross the label or the value. A track of 12 steps or fewer draws a dot per step. Neutral roles only, in both themes: focus is the fields' (`focus-line-soft` inside, `focus-ring-field` outside), hover the fields' `field-hover` veil, and `aria-invalid` a destructive edge. The pointer is this component's, not Radix's: a press anywhere on the row puts the value there (the nearest thumb of a range), a drag follows 1:1, and a touch waits 4px to tell a drag along the slider from the page's scroll. The keys are its own too, so the thumbs of a range stop at each other (`minStepsBetweenThumbs` apart) instead of passing: arrows step, Page Up and Page Down (or Shift with an arrow) step by ten, Home and End go to the focused thumb's bounds. A keyboard step, or a controlled change, glides 150ms; a drag moves nothing on its own; under reduced motion nothing glides. Radix keeps the roles, the thumbs' positions and focus, and the form inputs; the interaction lives in `src/behaviors/slider.ts`. A Radix thumb is the element with `role="slider"`, so that is where the accessible name has to land: `label`, `aria-label` and `aria-labelledby` name the thumbs, and `aria-invalid` and `aria-describedby` land there too. A range names each thumb apart: "Price minimum" and "Price maximum", or "Price 1 of 3" for more than two values. The value is written, and announced as each thumb's `aria-valuetext`, by `valueText`, else `stepLabels`, else `format` and `locale`. |

## API

### Slider

Accepts everything `React.ComponentProps<typeof SliderPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `React.ReactNode` | — | The name written inside the slider, at the start of the block (on top when vertical). It is the thumbs' accessible name, through `aria-labelledby`, so the slider needs no other. A passed `aria-labelledby` is added after it ("Opacity" then a unit written elsewhere, say), each id once; a passed `aria-label` is ignored. |
| `thumbLabels` | `string[]` | — | An accessible name for each thumb of a range, in order, replacing the generated "minimum"/"maximum" or "n of N" names: `["Lowest price", "Highest price"]`. An entry that is left out keeps the generated name. |
| `min` | `number` | `0` | The lowest value the slider can take. |
| `max` | `number` | `100` | The highest value the slider can take. |
| `step` | `number` | `1` | The distance between two values the slider can take. |
| `minStepsBetweenThumbs` | `number` | `0` | The fewest steps kept between two thumbs of a range: a thumb that reaches the other stops there, by the pointer or the keys, and never passes it. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | `horizontal`, a 32px row; `vertical`, a 48px column that fills the height its parent gives it (at least `10rem`), the label on top, the value at the foot, and Up raising the value. |
| `inverted` | `boolean` | `false` | Grows the value from the other end: the right (the left, right to left), or the top. |
| `format` | `Intl.NumberFormatOptions` | — | How the value is written, as `Intl.NumberFormat` options: `{ style: "unit", unit: "percent" }` reads "60%", `{ style: "unit", unit: "meter-per-second", maximumFractionDigits: 1 }` reads "1.6 m/s". It writes the value and, when given, each thumb's `aria-valuetext`, so a screen reader hears the unit too. `valueText` and `stepLabels` win over it. |
| `locale` | `Intl.LocalesArgument` | — | The locale the value is written in (`"es-ES"` reads "1,6 m/s"). The runtime's when omitted; on a server-rendered page, pass it, or the server and the browser may write different text. |
| `showValue` | `boolean` | `true` | Writes the value inside the slider, at its end (at the foot when vertical): "60%", or "2–5" for a range. The handle reads below 3:1 by design because this text carries the value (DESIGN, *Surfaces, borders and focus*): a caller who sets `showValue={false}` must show the value elsewhere, next to the slider. |
| `stepLabels` | `string[]` | — | A name for each step, from `min` in order: `["XS", "S", "M", "L", "XL"]` with `min={0}`, `max={4}`. The step's name is written as the value ("M", or "S–L" for a range) and announced as each thumb's `aria-valuetext`. A value with no name in the list (the list is shorter than the steps) is written by `format` instead. `valueText` wins over it. |
| `valueText` | `(value: number) => string` | — | Writes a value by hand, for a unit `Intl.NumberFormat` has no name for: `` (v) => `${v} px` ``. Its text is written as the value ("a–b" for a range, from each thumb's text) and announced as each thumb's `aria-valuetext`. Wins over `stepLabels` and `format`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Slider`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Direction`, `radix-ui/Slider`
- **`asChild`:** `Slider`

## Guide

Demo `examples/catalog/src/demos/slider/overview.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

/**
 * One row is the whole control: the label names it, the block and its handle show where the value
 * sits, and the number at the end says it exactly, in `format`'s unit.
 */
export default function Overview() {
  const [volume, setVolume] = useState([60]);

  return (
    <div className="w-full max-w-sm">
      <Slider
        label="Volume"
        value={volume}
        onValueChange={setVolume}
        step={5}
        format={{ style: "unit", unit: "percent" }}
      />
    </div>
  );
}
```

### Usage

```tsx
import { Slider } from "@robomous/ui-core";

export function ThresholdControl() {
  return (
    <Slider
      label="Confidence"
      defaultValue={[60]}
      step={5}
      format={{ style: "unit", unit: "percent" }}
    />
  );
}
```

> **Warning: The value is always an array**
>
> Even for one thumb: `defaultValue={[60]}`, `onValueChange={([value]) => …}`. `label` writes the
> name inside the slider and names the thumbs with it, because the thumb is the element with
> `role="slider"`. Without a visible `label`, use `aria-label`, or `aria-labelledby` pointing at a
> label elsewhere; a `<label htmlFor>` names nothing here. With `label`, a passed `aria-labelledby`
> is read after it, and a passed `aria-label` is ignored.

### Composition

```text
Slider
├── slider-track
│   ├── slider-step (one per step, 12 steps or fewer)
│   └── slider-range (the block)
├── slider-label
├── slider-value
└── slider-thumb (one per value)
    └── slider-handle
```

One row is the whole control. The trough holds a raised block, `slider-range`, which is the value:
it runs from the start to the thumb, or between the two thumbs of a range. The `label` is written on
the block, at its start, and the value at the end of the row, `slider-value`, on the block once the
block reaches it; `showValue={false}` leaves it out. Each thumb draws a thin handle,
`slider-handle`, 6px inside the block's end, which fades where it would cross the label or the
value. One thumb is drawn per entry in `value` or `defaultValue`; with neither, the slider starts at
`[min]` with a single thumb.

The whole row takes the pointer: a press puts the value where it lands (the nearest thumb of a
range moves), and a drag follows it. On a touch screen a finger has to travel 4px along the slider
before it drags, so a swipe across it still scrolls the page. A touch that first moves 4px across
the slider stays the page's for the whole gesture: it never becomes a drag or a tap, even when the
page cannot scroll.

### Examples

#### Settings

A stack of rows is a settings panel: each row names its setting, shows how much with the block and
says exactly how much with the number.

Demo `examples/catalog/src/demos/slider/settings.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const PERCENT = { style: "unit", unit: "percent" } as const;
const ROWS = [
  { id: "volume", label: "Volume", initial: 100 },
  { id: "brightness", label: "Brightness", initial: 69 },
  { id: "opacity", label: "Opacity", initial: 80 },
];

/** Three settings, one row each: the block shows how much, the number says exactly. */
export default function Settings() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(ROWS.map((row) => [row.id, [row.initial]])),
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {ROWS.map((row) => (
        <Slider
          key={row.id}
          label={row.label}
          value={values[row.id]}
          onValueChange={(next) => setValues((current) => ({ ...current, [row.id]: next }))}
          format={PERCENT}
        />
      ))}
    </div>
  );
}
```

#### Min, max and step

`min`, `max` and `step` bound the track; they default to 0, 100 and 1. Name what each end means when
the extremes trade something off.

Demo `examples/catalog/src/demos/slider/min-max.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

/** `min`, `max` and `step` bound the track; labelling the ends says what the extremes mean. */
export default function MinMax() {
  const [value, setValue] = useState([10]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Slider label="Quantity" value={value} onValueChange={setValue} min={1} max={30} step={1} />
      <div className="flex justify-between text-muted-foreground">
        <span>1 (min)</span>
        <span>30 (max)</span>
      </div>
    </div>
  );
}
```

#### Steps

A track of twelve steps or fewer draws a dot per step across the empty part of the trough, so the
reader sees where the value can land. When the steps have names, pass `stepLabels`, one per step
from `min`: here `["XS", "S", "M", "L", "XL"]` over 0 to 4. The row writes "M" where it would write
"2", a range reads "S–L", and each thumb announces the name as its `aria-valuetext`. A value past
the end of the list is written as a number.

Demo `examples/catalog/src/demos/slider/steps.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const SIZES = ["XS", "S", "M", "L", "XL"];

/**
 * Twelve steps or fewer draw a dot each across the empty part of the trough; `stepLabels` names
 * each step, written and announced: "M", not "2".
 */
export default function Steps() {
  const [width, setWidth] = useState([3]);
  const [size, setSize] = useState([2]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Slider label="Width" value={width} onValueChange={setWidth} min={0} max={10} />
      <Slider
        label="Size"
        value={size}
        onValueChange={setSize}
        min={0}
        max={4}
        stepLabels={SIZES}
      />
    </div>
  );
}
```

#### Apply on release

`onValueChange` fires on every step of a drag. When the change triggers something costly, such as a
query or a re-render of thousands of rows, keep the draft in state and act in `onValueCommit`, which
fires once when the reader lets go, and once per key press.

Demo `examples/catalog/src/demos/slider/commit.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

/** `onValueChange` fires on every step of a drag; `onValueCommit` fires once, on release, for work that is costly. */
export default function Commit() {
  const [draft, setDraft] = useState([70]);
  const [committed, setCommitted] = useState(70);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Slider
        label="Threshold"
        value={draft}
        onValueChange={setDraft}
        onValueCommit={([value]) => setCommitted(value)}
        step={5}
        format={{ style: "unit", unit: "percent" }}
      />
      <p className="text-muted-foreground tabular-nums">Committed on release: {committed}%</p>
    </div>
  );
}
```

#### Units

The value is written by `Intl.NumberFormat`: pass `format` (its options) for a unit or a percentage,
and `locale` to fix the language, which is the browser's otherwise. Here a top speed in metres per
second, written in European Spanish ("1,6 m/s"), and a battery reserve in percent. `format` also
becomes each thumb's `aria-valuetext`, so a screen reader hears "1,6 m/s" where it would hear "1.6".

Demo `examples/catalog/src/demos/slider/format.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const SPEED = { style: "unit", unit: "meter-per-second", maximumFractionDigits: 1 } as const;
const PERCENT = { style: "unit", unit: "percent" } as const;

/** `format` and `locale` write the value, and the thumb's `aria-valuetext`, with Intl.NumberFormat. */
export default function Format() {
  const [speed, setSpeed] = useState([1.6]);
  const [reserve, setReserve] = useState([20]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Slider
        label="Top speed"
        value={speed}
        onValueChange={setSpeed}
        min={0.2}
        max={3}
        step={0.1}
        locale="es-ES"
        format={SPEED}
      />
      <Slider
        label="Battery reserve"
        value={reserve}
        onValueChange={setReserve}
        step={5}
        locale="en-US"
        format={PERCENT}
      />
    </div>
  );
}
```

#### Text of your own

For a unit `Intl.NumberFormat` has no name for, such as pixels or decibels, write the value with
`` valueText={(v) => `${v} px`} ``. Its text is written in the row and announced as each thumb's
`aria-valuetext`; a range joins each thumb's text, "4 px–12 px". `valueText` wins over
`stepLabels`, which wins over `format` and `locale`.

Demo `examples/catalog/src/demos/slider/units.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const ROWS = [
  {
    id: "radius",
    label: "Corner radius",
    min: 0,
    max: 24,
    initial: 8,
    text: (v: number) => `${v} px`,
  },
  { id: "blur", label: "Blur", min: 0, max: 40, initial: 12, text: (v: number) => `${v} px` },
  {
    id: "gain",
    label: "Gain",
    min: -24,
    max: 12,
    initial: 3,
    text: (v: number) => `${v > 0 ? "+" : ""}${v} dB`,
  },
];

/**
 * Units `Intl.NumberFormat` has no name for, pixels and decibels, written by `valueText`: shown in
 * the row and announced as each thumb's `aria-valuetext`.
 */
export default function Units() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(ROWS.map((row) => [row.id, [row.initial]])),
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {ROWS.map((row) => (
        <Slider
          key={row.id}
          label={row.label}
          min={row.min}
          max={row.max}
          value={values[row.id]}
          onValueChange={(next) => setValues((current) => ({ ...current, [row.id]: next }))}
          valueText={row.text}
        />
      ))}
    </div>
  );
}
```

#### Range

Two values draw two handles, and the block between them is the range chosen; the value reads
"4–9". A thumb stops at the other instead of passing it, `minStepsBetweenThumbs` apart, here one
step.

Each thumb of a range gets its own name, so a screen reader never announces the same slider twice:
"Columns minimum" and "Columns maximum" for two values, "Columns 1 of 3" and so on for more. To
word them yourself, pass `thumbLabels`, one name per thumb in order:
`thumbLabels={["Lowest price", "Highest price"]}`.

Demo `examples/catalog/src/demos/slider/range.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

/** Two values, two handles: the block between them is the range chosen, and the value reads "4–9". */
export default function Range() {
  const [span, setSpan] = useState([4, 9]);

  return (
    <div className="w-full max-w-sm">
      <Slider
        label="Columns"
        value={span}
        onValueChange={setSpan}
        min={1}
        max={12}
        minStepsBetweenThumbs={1}
      />
    </div>
  );
}
```

#### Vertical

`orientation="vertical"` fills the height its parent gives it, with a minimum of `10rem`: the label
on top, the value at the foot and the block rising from the bottom. The arrow keys follow it: Up
raises the value. Use it for mixer-style controls that sit side by side.

Demo `examples/catalog/src/demos/slider/vertical.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const CHANNELS = [
  { id: "low", label: "Low", initial: 55 },
  { id: "mid", label: "Mid", initial: 30 },
  { id: "high", label: "High", initial: 70 },
];

/** Vertical: the label on top, the value at the foot, the block rising from the bottom; Up raises it. */
export default function Vertical() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(CHANNELS.map((channel) => [channel.id, [channel.initial]])),
  );

  return (
    <div className="flex h-48 gap-2">
      {CHANNELS.map((channel) => (
        <Slider
          key={channel.id}
          label={channel.label}
          orientation="vertical"
          value={values[channel.id]}
          onValueChange={(next) => setValues((current) => ({ ...current, [channel.id]: next }))}
        />
      ))}
    </div>
  );
}
```

#### Invalid

`aria-invalid` draws a destructive edge around the row, and `aria-describedby` points every thumb at
the message that says why, in a `FieldError`.

Demo `examples/catalog/src/demos/slider/invalid.tsx`:

```tsx
import { Field, FieldError, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** `aria-invalid` draws the destructive edge; `aria-describedby` reaches the thumb, which says why. */
export default function Invalid() {
  const [reserve, setReserve] = useState([5]);
  const invalid = reserve[0] < 10;

  return (
    <Field data-invalid={invalid || undefined} className="w-full max-w-sm">
      <Slider
        label="Battery reserve"
        value={reserve}
        onValueChange={setReserve}
        step={5}
        format={{ style: "unit", unit: "percent" }}
        aria-invalid={invalid}
        aria-describedby="slider-invalid-error"
      />
      <FieldError id="slider-invalid-error">
        {invalid ? "Keep at least 10% in reserve for the return trip." : null}
      </FieldError>
    </Field>
  );
}
```

#### Disabled

Disabled drops the whole row to half opacity and takes the thumb out of the tab order. The value is
still written, so the reader sees the value they cannot change.

Demo `examples/catalog/src/demos/slider/disabled.tsx`:

```tsx
import { Slider } from "@robomous/ui-core";

/** Disabled: the thumb leaves the tab order and the whole row dims, its value still written. */
export default function Disabled() {
  return (
    <div className="w-full max-w-sm">
      <Slider
        label="Volume"
        defaultValue={[40]}
        format={{ style: "unit", unit: "percent" }}
        disabled
      />
    </div>
  );
}
```

### Guidelines

**Do**

- Name every slider with `label`, so the name is written where the value is.
- Set a `step` that matches how precise the setting really is.
- Pass `format` when the value has a unit, so the row and the screen reader both say it.
- Pass `valueText` for a unit `Intl` has no name for, and `stepLabels` for steps with names.
- Use `onValueCommit` when a change is expensive to apply.
- Keep a label short: it sits on the block, and the handle fades where it would cross it.

**Don't**

- Don't use a slider for an exact number the reader will want to type; use an `Input`.
- Don't use a slider for a few named choices; use a `Select` or `RadioGroup`.
- Don't use it to show progress; that is a `Progress`, which the reader cannot move.
- Don't rely on `<label htmlFor>`, which does not reach the thumb.
- Don't hide the value with `showValue={false}` unless the number is written elsewhere.

### Accessibility

Each thumb is a `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, so a
screen reader announces the value as it changes. The thumbs of a range are independent tab stops,
and each has its own name: the slider's name followed by "minimum" and "maximum", or by "n of N"
for more than two. `aria-invalid` and `aria-describedby` land on every thumb too. The written value
is `aria-hidden`, because each thumb already says it: `aria-valuenow`, and `aria-valuetext` when
`valueText`, `stepLabels` or `format` is given, so a screen reader hears "M", "4 px" or "60%" and
not a bare number.

The slider is drawn in neutral roles only. Keyboard focus is the fields' focus: a line of
`--focus-edge` inside the row and the field halo outside it; the handle also turns firmer and grows.
The handle is a light mark by design, below the 3:1 that WCAG 1.4.11 asks of a graphic (1.82:1 in
light and 1.61:1 in dark at rest, 2.49:1 and 2.00:1 while the reader interacts): the value is always
written as text beside it, and the block itself shows where it sits. Under reduced motion a keyboard
step moves the value in a frame.

| Key | Action |
| --- | --- |
| Arrow Right / Arrow Up | Increases the value by one step. |
| Arrow Left / Arrow Down | Decreases the value by one step. |
| Shift + Arrow | Moves by ten steps. |
| Page Up / Page Down | Moves by ten steps. |
| Home / End | Moves the focused thumb to its lowest or highest value. |
| Tab | Moves focus to the next thumb or control. |

## Related

- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [Progress](progress.md): A progress indicator that fills by `value` over `max` and feeds `aria-valuenow`. A `label` names it and brings the overall percent; `stages` names the steps, each with its own percent; `type` draws it as a bar, segments or a ring. The value moves on a spring that keeps up with bursts.
- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
