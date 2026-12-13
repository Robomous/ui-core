# Slider

> A value, or a range of them, on a track. One thumb per value, and each thumb, the element a screen reader announces, carries its own name.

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
| `Slider` | `slider`, `slider-track`, `slider-range`, `slider-thumb` | A Radix thumb is the element with `role="slider"`, so that is where the accessible name has to land; on the root it names nothing a screen reader announces. `aria-label` and `aria-labelledby` are therefore forwarded to the thumbs instead of the root. A range names each thumb apart: "Price minimum" and "Price maximum", or "Price 1 of 3" for more than two values. The range fills with `selection`. A focused thumb wears the soft focus in the selection blue: its edge turns `selection` and `focus-ring-selection` glows outside it. |

## API

### Slider

Accepts everything `React.ComponentProps<typeof SliderPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `thumbLabels` | `string[]` | — | An accessible name for each thumb of a range, in order, replacing the generated "minimum"/"maximum" or "n of N" names: `["Lowest price", "Highest price"]`. An entry that is left out keeps the generated name. |
| `min` | `number` | `0` | The lowest value the slider can take. |
| `max` | `number` | `100` | The highest value the slider can take. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Slider`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Slider`
- **`asChild`:** `Slider`

## Guide

Demo `examples/catalog/src/demos/slider/overview.tsx`:

```tsx
import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** A continuous value with a live readout: the thumb is the control, the number is the exact value. */
export default function Overview() {
  const [volume, setVolume] = useState([60]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-volume-label">Volume</Label>
        <span className="text-muted-foreground tabular-nums">{volume[0]}%</span>
      </div>
      <Slider
        aria-labelledby="slider-volume-label"
        value={volume}
        onValueChange={setVolume}
        step={5}
      />
    </div>
  );
}
```

### Usage

```tsx
import { Slider } from "@robomous/ui-core";

export function ThresholdControl() {
  return <Slider aria-label="Confidence threshold" defaultValue={[60]} step={5} />;
}
```

> **Warning: The value is always an array**
>
> Even for one thumb: `defaultValue={[60]}`, `onValueChange={([value]) => …}`. `aria-label` and
> `aria-labelledby` name the thumbs, because the thumb is the element with `role="slider"`. A
> `<label htmlFor>` names nothing here, so point `aria-labelledby` at the visible label instead.

### Composition

```text
Slider
```

One thumb is drawn per entry in `value` or `defaultValue`. With neither, the slider starts at `[min]`
with a single thumb.

### Examples

#### Min, max and step

`min`, `max` and `step` bound the track; they default to 0, 100 and 1. Show the live number beside
the label, and name what each end means when the extremes trade something off.

Demo `examples/catalog/src/demos/slider/min-max.tsx`:

```tsx
import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** `min`, `max` and `step` bound the track; labelling the ends says what the extremes mean. */
export default function MinMax() {
  const [value, setValue] = useState([10]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-min-max-label">Quantity</Label>
        <span className="font-medium tabular-nums">{value[0]}</span>
      </div>
      <Slider
        aria-labelledby="slider-min-max-label"
        value={value}
        onValueChange={setValue}
        min={1}
        max={30}
        step={1}
      />
      <div className="flex justify-between text-muted-foreground">
        <span>1 (min)</span>
        <span>30 (max)</span>
      </div>
    </div>
  );
}
```

#### Apply on release

`onValueChange` fires on every step of a drag. When the change triggers something costly, such as a
query or a re-render of thousands of rows, keep the draft in state and act in `onValueCommit`, which
fires once when the reader lets go.

Demo `examples/catalog/src/demos/slider/commit.tsx`:

```tsx
import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** `onValueChange` fires on every step of a drag; `onValueCommit` fires once, on release, for work that is costly. */
export default function Commit() {
  const [draft, setDraft] = useState([70]);
  const [committed, setCommitted] = useState(70);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-commit-label">Threshold</Label>
        <span className="font-medium tabular-nums">{draft[0]}%</span>
      </div>
      <Slider
        aria-labelledby="slider-commit-label"
        value={draft}
        onValueChange={setDraft}
        onValueCommit={([value]) => setCommitted(value)}
        step={5}
      />
      <p className="text-muted-foreground tabular-nums">Committed on release: {committed}%</p>
    </div>
  );
}
```

#### Range

Two values render two thumbs, and the filled track between them is the selection. `minStepsBetweenThumbs`
keeps them from meeting, here at least two steps (10%) apart.

Each thumb of a range gets its own name, so a screen reader never announces the same slider twice:
"Range minimum" and "Range maximum" for two values, "Range 1 of 3" and so on for more. To word them
yourself, pass `thumbLabels`, one name per thumb in order: `thumbLabels={["Lowest price", "Highest price"]}`.

Demo `examples/catalog/src/demos/slider/range.tsx`:

```tsx
import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** Two values, two thumbs: the filled track between them is the selection. */
export default function Range() {
  const [range, setRange] = useState([20, 80]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-range-label">Range</Label>
        <span className="font-medium tabular-nums">
          {range[0]}–{range[1]}%
        </span>
      </div>
      <Slider
        aria-labelledby="slider-range-label"
        value={range}
        onValueChange={setRange}
        step={5}
        minStepsBetweenThumbs={2}
      />
    </div>
  );
}
```

#### Vertical

`orientation="vertical"` fills the height its parent gives it, with a minimum of `10rem`, and the
arrow keys follow it: Up raises the value. Use it for mixer-style controls that sit side by side.

Demo `examples/catalog/src/demos/slider/vertical.tsx`:

```tsx
import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

const CHANNELS = [
  { id: "low", label: "Low", initial: 55 },
  { id: "mid", label: "Mid", initial: 30 },
  { id: "high", label: "High", initial: 70 },
];

/** `orientation="vertical"` fills the height it is given, so the parent sets it; Up raises the value. */
export default function Vertical() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(CHANNELS.map((channel) => [channel.id, [channel.initial]])),
  );

  return (
    <div className="flex gap-5">
      {CHANNELS.map((channel) => (
        <div key={channel.id} className="flex flex-col items-center gap-3">
          <span className="font-medium tabular-nums">{values[channel.id][0]}</span>
          <div className="h-40">
            <Slider
              aria-labelledby={`slider-${channel.id}-label`}
              orientation="vertical"
              value={values[channel.id]}
              onValueChange={(next) => setValues((current) => ({ ...current, [channel.id]: next }))}
            />
          </div>
          <Label id={`slider-${channel.id}-label`}>{channel.label}</Label>
        </div>
      ))}
    </div>
  );
}
```

#### Disabled

Disabled drops the whole control to half opacity and takes the thumb out of the tab order. Keep the
readout visible so the reader still sees the value they cannot change.

Demo `examples/catalog/src/demos/slider/disabled.tsx`:

```tsx
import { Label, Slider } from "@robomous/ui-core";

/** Disabled: the thumb leaves the tab order and the whole control dims. */
export default function Disabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-disabled-label">Volume</Label>
        <span className="font-medium tabular-nums">40%</span>
      </div>
      <Slider aria-labelledby="slider-disabled-label" defaultValue={[40]} disabled />
    </div>
  );
}
```

### Guidelines

**Do**

- Show the current value as text beside the slider; a thumb position is only approximate.
- Set a `step` that matches how precise the setting really is.
- Use `onValueCommit` when a change is expensive to apply.
- Name the slider with `aria-labelledby` pointing at the visible label.

**Don't**

- Don't use a slider for an exact number the reader will want to type; use an `Input`.
- Don't use a slider for a few named choices; use a `Select` or `RadioGroup`.
- Don't use it to show progress; that is a `Progress`, which the reader cannot move.
- Don't rely on `<label htmlFor>`, which does not reach the thumb.

### Accessibility

Each thumb is a `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, so a screen
reader announces the value as it changes. The thumbs of a range are independent tab stops, and each has
its own name: the slider's name followed by "minimum" and "maximum", or by "n of N" for more than two.

The range fills with the `selection` blue, the colour every control that is on shares. Keyboard
focus turns the thumb's edge blue and lights a 3px glow of it around the thumb: the system's soft
focus, in blue, below 3:1 against the page by the maintainer's choice (DESIGN, *Surfaces, borders
and focus*).

| Key | Action |
| --- | --- |
| Arrow Right / Arrow Up | Increases the value by one step. |
| Arrow Left / Arrow Down | Decreases the value by one step. |
| Home / End | Jumps to the minimum or maximum. |
| Page Up / Page Down | Moves by a larger step. |
| Tab | Moves focus to the next thumb or control. |

## Related

- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [Progress](progress.md): A progress indicator that fills by `value` over `max` and feeds `aria-valuenow`. A `label` names it and brings the overall percent; `stages` names the steps, each with its own percent; `type` draws it as a bar, segments or a ring. The value moves on a spring that keeps up with bursts.
- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
