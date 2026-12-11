# Progress

> A determinate progress bar. `value` fills it by its share of `max` (100 unless you say otherwise) and feeds `aria-valuenow`; completion is an amount, not a polarity, so there is no variant.

```tsx
import { Progress } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** Radix Progress
- **Source:** `src/components/progress.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Work has a known amount, such as an upload or an export, and the reader can watch how far it has come.

## When not to use

For work you cannot measure, use Spinner or AsciiLoader. For a value the reader sets, use Slider.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Progress` | `progress`, `progress-indicator` | A determinate progress bar. `value` fills it by its share of `max`, and the bar and the ARIA state always agree: a `max` that is not a number above 0 counts as 100, a `value` above `max` or below 0 is held to the nearer end, and a `value` that is missing or not a number is indeterminate. This component draws no indeterminate motion, so an indeterminate bar is an empty track with no `aria-valuenow`; use `Spinner` or `AsciiLoader` for work you cannot measure. |

## API

### Progress

Accepts everything `React.ComponentProps<typeof ProgressPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `max` | `number` | `100` | The value that counts as full. Anything that is not a number above 0 counts as 100. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Progress`
- **`asChild`:** `Progress`

## Guide

Demo `examples/catalog/src/demos/progress/overview.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

/** `value` fills the bar by its share of `max`: 42 of 120 is 35%. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span id="overview-label">Progress</span>
        <span className="text-muted-foreground tabular-nums">42 of 120</span>
      </div>
      <Progress value={42} max={120} aria-labelledby="overview-label" />
    </div>
  );
}
```

### Usage

```tsx
import { Progress } from "@robomous/ui-core";

export function ExportProgress({ done, total }: { done: number; total: number }) {
  return (
    <div className="flex flex-col gap-2">
      <span id="export-label">
        Exporting frames, {done} of {total}
      </span>
      <Progress value={(done / total) * 100} aria-labelledby="export-label" />
    </div>
  );
}
```

> **Note: It needs a name**
>
> `Progress` draws no label or number of its own, so pass `aria-label` or `aria-labelledby`. A
> count needs no conversion: pass `value={42} max={120}` and the bar fills to 35%.

### Composition

```text
Progress
└─ indicator          drawn for you, sized by `value`
```

### Examples

#### Labelled

The label and the figure live beside the bar, so you decide how the number reads: a percentage, a
count, an estimate. Wire the label to the bar with `aria-labelledby` and put `tabular-nums` on the
figure so it does not jitter as it changes.

Demo `examples/catalog/src/demos/progress/value.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

/** A single bar with a visible label and value; Progress has no label of its own. */
export default function Value() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span id="value-label">Uploading</span>
        <span className="text-muted-foreground tabular-nums">62%</span>
      </div>
      <Progress value={62} aria-labelledby="value-label" />
    </div>
  );
}
```

#### Thickness

The track is 4px tall by default and takes its height from `className`. Keep the default inside rows
and cards. Go thicker only when the bar is the main thing the reader is watching.

Demo `examples/catalog/src/demos/progress/thickness.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

/** The track is 4px by default; a `className` height thickens it where the bar is the main thing on screen. */
export default function Thickness() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress value={64} aria-label="Default thickness" />
      <Progress value={64} className="h-2" aria-label="Medium thickness" />
      <Progress value={64} className="h-3" aria-label="Large thickness" />
    </div>
  );
}
```

#### Several bars

Several bars stacked report independently, each with its own `value` and its own
accessible name. Align the labels and figures in a grid so the bars start and end together.

Demo `examples/catalog/src/demos/progress/stages.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

const items = [
  { name: "Step 1", value: 100 },
  { name: "Step 2", value: 64 },
  { name: "Step 3", value: 8 },
];

/** Several bars stacked report independently, each with its own value and label. */
export default function Stages() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {items.map(({ name, value }) => (
        <div key={name} className="grid grid-cols-[4rem_1fr_2.5rem] items-center gap-3">
          <span>{name}</span>
          <Progress value={value} aria-label={name} />
          <span className="text-right text-muted-foreground tabular-nums">{value}%</span>
        </div>
      ))}
    </div>
  );
}
```

#### Driven by state

`Progress` has no internal state: re-render it with a new `value` and the indicator slides there.
When the work finishes, swap the bar for a status instead of leaving a full bar behind.

Demo `examples/catalog/src/demos/progress/upload.tsx`:

```tsx
import { Badge, Button, Progress } from "@robomous/ui-core";
import { CircleCheckIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

/** The bar is for the wait; once the work is done, a status takes its place. */
export default function Upload() {
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);
  const done = value >= 100;

  useEffect(() => {
    if (!started || done) return;
    const timer = setTimeout(() => setValue((current) => Math.min(100, current + 8)), 250);
    return () => clearTimeout(timer);
  }, [started, done, value]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span id="upload-label">Upload</span>
        {done ? (
          <Badge variant="success">
            <CircleCheckIcon data-icon="inline-start" />
            Done
          </Badge>
        ) : (
          <span className="text-muted-foreground tabular-nums">{value}%</span>
        )}
      </div>
      <Progress value={value} aria-labelledby="upload-label" />
      <Button
        size="sm"
        className="self-start"
        disabled={started && !done}
        onClick={() => {
          setValue(0);
          setStarted(true);
        }}
      >
        {done ? "Start again" : started ? "Uploading" : "Start"}
      </Button>
    </div>
  );
}
```

#### Values that are out of range

`Progress` normalises `value` and `max` once, with Radix's rule, and gives the result to both the
bar and `aria-valuenow`, so what a reader sees and what a screen reader announces never differ.

| You pass | The bar | `aria-valuenow` |
| --- | --- | --- |
| `value` above `max` (`150` of `100`) | full | `max`, state `complete` |
| `value` below 0 | empty | `0` |
| `value` of `NaN`, `null` or none | empty | none (indeterminate) |
| `max` of 0, below 0 or `NaN` | counts as `max` of 100 | `aria-valuemax` 100 |

`NaN` is easy to reach: `(done / total) * 100` with `total = 0`. There is no indeterminate motion,
by design: an unmeasurable value draws an empty track and announces nothing, so use `Spinner` or
`AsciiLoader` for work you cannot measure instead of passing a missing `value`.

### Guidelines

**Do**

- Use it when the amount of work is known and the reader can see it advance.
- Name the work in a visible label, and wire it with `aria-labelledby`.
- Show the number beside the bar, in `tabular-nums`, when precision helps.
- Replace the bar with a status once the work completes or fails.

**Don't**

- Don't use it when you cannot measure progress; use `Spinner` or `AsciiLoader`.
- Don't convert a count to a percentage yourself; pass the count as `value` and the total as `max`.
- Don't try to colour it for success or failure. A bar shows how far, not how it ended.
- Don't leave it without an accessible name.

### Accessibility

Built on the Radix primitive, so the root is `role="progressbar"` with `aria-valuenow` taken from
`value`, `aria-valuemin` 0 and `aria-valuemax` from `max`, both normalised as in *Values that are
out of range*, so a missing or invalid `value` is announced as indeterminate. There is no visible label, so the name is
yours to give with `aria-label` or `aria-labelledby`. The bar is not focusable and has no keyboard
interaction.

## Related

- [Spinner](spinner.md): A spinning loading glyph that announces itself as Loading. There is no `isPending` prop on Button, so a Spinner is composed into it directly.
- [AsciiLoader](ascii-loader.md): Compact character loaders for work in flight, set inline with the words that name it. Frame spinners, a glyph wave for an assistant that is thinking, and a bar whose leading cell rolls through partial glyphs.
- [Skeleton](skeleton.md): A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.
- [Slider](slider.md): A value, or a range of them, on a track. One thumb per value, and each thumb, the element a screen reader announces, carries its own name.
