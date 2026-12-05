# Slider

> A value, or a range of them, on a track. One thumb per value, and each thumb, the element a screen reader announces, carries the name.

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
| `Slider` | `slider`, `slider-track`, `slider-range`, `slider-thumb` | A Radix thumb is the element with `role="slider"`, so that is where the accessible name has to land; on the root it names nothing a screen reader announces. `aria-label` and `aria-labelledby` are therefore forwarded to every thumb instead of the root. |

## API

### Slider

Accepts everything `React.ComponentProps<typeof SliderPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `min` | `number` | `0` | — |
| `max` | `number` | `100` | — |
| `className` | `string` | — | — |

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
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  Slider,
} from "@robomous/ui-core";
import { useState } from "react";

const DEFAULTS = { confidence: 60, iou: 45 };

const DETECTIONS = [
  {
    label: "pallet",
    score: 0.93,
    box: "top-[42.6%] left-[12.9%] h-[29%] w-[15.1%] border-info",
    tag: "bg-info-surface text-info",
  },
  {
    label: "person",
    score: 0.88,
    box: "top-[46.2%] left-[31.2%] h-[30.1%] w-[6.9%] border-success",
    tag: "bg-success-surface text-success",
  },
  {
    label: "pallet jack",
    score: 0.81,
    box: "top-[52.4%] left-[46.2%] h-[40.6%] w-[14.5%] border-warning",
    tag: "bg-warning-surface text-warning",
  },
  {
    label: "pallet",
    score: 0.67,
    box: "top-[46.6%] left-[79%] h-[36%] w-[21%] border-info",
    tag: "bg-info-surface text-info",
  },
  {
    label: "person",
    score: 0.41,
    box: "top-[38.5%] left-[85%] h-[21.2%] w-[4.8%] border-destructive",
    tag: "bg-destructive/10 text-destructive",
  },
];

/** Two continuous knobs with a live readout each: the thumb is the control, the number is the exact value. */
export default function Overview() {
  const [confidence, setConfidence] = useState([DEFAULTS.confidence]);
  const [iou, setIou] = useState([DEFAULTS.iou]);
  const changed = confidence[0] !== DEFAULTS.confidence || iou[0] !== DEFAULTS.iou;
  const shown = DETECTIONS.filter((detection) => detection.score * 100 >= confidence[0]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Inference settings</CardTitle>
        <CardDescription>detector-v3.2 on cam-b07, Dock A.</CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="sm"
            disabled={!changed}
            onClick={() => {
              setConfidence([DEFAULTS.confidence]);
              setIou([DEFAULTS.iou]);
            }}
          >
            Reset
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
          <img
            src="/assets/frames/dock.svg"
            alt="Dock A seen by cam-b07, with detections drawn over the frame"
            className="size-full object-cover"
          />
          <div className="absolute inset-0 rounded-lg outline outline-1 -outline-offset-1 outline-foreground/10" />
          {shown.map((detection) => (
            <div
              key={`${detection.label}-${detection.score}`}
              className={`absolute rounded-[3px] border-2 ${detection.box}`}
            >
              <span
                className={`absolute -top-0.5 -left-0.5 rounded-br-[3px] px-1 text-[0.625rem] leading-4 whitespace-nowrap tabular-nums ${detection.tag}`}
              >
                {detection.label} {detection.score.toFixed(2)}
              </span>
            </div>
          ))}
          <span className="absolute right-2 bottom-2 rounded-full bg-background/85 px-2 py-0.5 text-[0.625rem] text-foreground tabular-nums backdrop-blur-sm">
            {shown.length} {shown.length === 1 ? "detection" : "detections"}
          </span>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label id="confidence-label">Confidence threshold</Label>
            <span className="text-muted-foreground tabular-nums">{confidence[0]}%</span>
          </div>
          <Slider
            aria-labelledby="confidence-label"
            value={confidence}
            onValueChange={setConfidence}
            step={5}
          />
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label id="iou-label">NMS overlap (IoU)</Label>
            <span className="text-muted-foreground tabular-nums">{(iou[0] / 100).toFixed(2)}</span>
          </div>
          <Slider aria-labelledby="iou-label" value={iou} onValueChange={setIou} step={5} />
        </div>
      </CardContent>
    </Card>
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
> `aria-labelledby` are forwarded to every thumb, because the thumb is the element with
> `role="slider"`. A `<label htmlFor>` names nothing here, so point `aria-labelledby` at the visible
> label instead.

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

/** `min`, `max` and `step` bound the track; labelling the ends says what the extremes cost. */
export default function MinMax() {
  const [fps, setFps] = useState([10]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-xl border p-5">
      <div className="flex items-center justify-between">
        <Label id="sampling-rate-label">Frame sampling</Label>
        <span className="font-medium tabular-nums">{fps[0]} fps</span>
      </div>
      <Slider
        aria-labelledby="sampling-rate-label"
        value={fps}
        onValueChange={setFps}
        min={1}
        max={30}
        step={1}
      />
      <div className="flex justify-between text-muted-foreground">
        <span>1 fps, smaller dataset</span>
        <span>30 fps, every frame</span>
      </div>
      <p className="border-t pt-3 text-muted-foreground tabular-nums">
        cam-b07 at Dock A adds about {(fps[0] * 3600).toLocaleString("en-US")} frames per hour to
        pallet-detection.
      </p>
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

const TOTAL = 1840;

/** `onValueChange` fires on every step of a drag; `onValueCommit` fires once, on release, for work that is costly. */
export default function Commit() {
  const [draft, setDraft] = useState([70]);
  const [applied, setApplied] = useState(70);
  // Stand-in for a server query: a stricter threshold keeps fewer detections.
  const pending = Math.round(TOTAL * (1 - applied / 100) ** 1.4);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl border p-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label id="review-threshold-label">Auto-approve above</Label>
          <span className="font-medium tabular-nums">{draft[0]}%</span>
        </div>
        <Slider
          aria-labelledby="review-threshold-label"
          value={draft}
          onValueChange={setDraft}
          onValueCommit={([value]) => setApplied(value)}
          step={5}
        />
        <p className="text-muted-foreground">
          Batch 41 of pallet-detection, scored by detector-v3.2. The counts update on release.
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 border-t pt-4 tabular-nums">
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Auto-approved</dt>
          <dd className="text-sm font-medium">{(TOTAL - pending).toLocaleString("en-US")}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Needs a reviewer</dt>
          <dd className="text-sm font-medium">{pending.toLocaleString("en-US")}</dd>
        </div>
      </dl>
    </div>
  );
}
```

#### Range

Two values render two thumbs, and the filled track between them is the selection. `minStepsBetweenThumbs`
keeps them from meeting, here at least two steps (10%) apart.

Demo `examples/catalog/src/demos/slider/range.tsx`:

```tsx
import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** Two values, two thumbs: the filled track between them is the selection. */
export default function Range() {
  const [range, setRange] = useState([20, 80]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-xl border p-5">
      <div className="flex items-baseline justify-between">
        <span className="flex flex-col gap-0.5">
          <Label id="charge-window-label">Charge window</Label>
          <span className="text-muted-foreground">Atlas, rb-07</span>
        </span>
        <span className="font-medium tabular-nums">
          {range[0]}–{range[1]}%
        </span>
      </div>
      <Slider
        aria-labelledby="charge-window-label"
        value={range}
        onValueChange={setRange}
        step={5}
        minStepsBetweenThumbs={2}
      />
      <p className="text-muted-foreground tabular-nums">
        Atlas docks below {range[0]}% and leaves the dock at {range[1]}%.
      </p>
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
  { id: "exposure", label: "Exposure", initial: 55 },
  { id: "gain", label: "Gain", initial: 30 },
  { id: "gamma", label: "Gamma", initial: 70 },
];

/** `orientation="vertical"` fills the height it is given, so the parent sets it; Up raises the value. */
export default function Vertical() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(CHANNELS.map((channel) => [channel.id, [channel.initial]])),
  );
  const [exposure, gain, gamma] = CHANNELS.map((channel) => values[channel.id][0]);

  return (
    <div className="flex w-fit items-center gap-6 rounded-xl border p-4">
      <div className="relative w-44 overflow-hidden rounded-lg">
        <img
          src="/assets/frames/aisle.svg"
          alt="Racking aisle seen by cam-a12, adjusted by the sliders"
          className="aspect-square size-full object-cover"
          style={{
            filter: `brightness(${0.5 + exposure / 100}) contrast(${0.7 + gamma / 150}) saturate(${0.6 + gain / 100})`,
          }}
        />
        <div className="absolute inset-0 rounded-lg outline outline-1 -outline-offset-1 outline-foreground/10" />
        <span className="absolute bottom-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[0.625rem] text-foreground backdrop-blur-sm whitespace-nowrap">
          cam-a12 · Aisle 14
        </span>
      </div>
      <div className="flex gap-5">
        {CHANNELS.map((channel) => (
          <div key={channel.id} className="flex flex-col items-center gap-3">
            <span className="font-medium tabular-nums">{values[channel.id][0]}</span>
            <div className="h-40">
              <Slider
                aria-labelledby={`${channel.id}-label`}
                orientation="vertical"
                value={values[channel.id]}
                onValueChange={(next) =>
                  setValues((current) => ({ ...current, [channel.id]: next }))
                }
              />
            </div>
            <Label id={`${channel.id}-label`}>{channel.label}</Label>
          </div>
        ))}
      </div>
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
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-xl border p-5">
      <div className="flex items-center justify-between">
        <Label id="sampling-label">Frame sampling</Label>
        <span className="font-medium tabular-nums">12 fps</span>
      </div>
      <Slider aria-labelledby="sampling-label" defaultValue={[12]} min={1} max={30} disabled />
      <p className="text-muted-foreground">Set by the camera profile on cam-02, Aisle 14.</p>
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
reader announces the value as it changes. The thumbs of a range are independent tab stops.

| Key | Action |
| --- | --- |
| Arrow Right / Arrow Up | Increases the value by one step. |
| Arrow Left / Arrow Down | Decreases the value by one step. |
| Home / End | Jumps to the minimum or maximum. |
| Page Up / Page Down | Moves by a larger step. |
| Tab | Moves focus to the next thumb or control. |

## Related

- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [Progress](progress.md): A determinate progress bar. `value` fills it by its share of `max` (100 unless you say otherwise) and feeds `aria-valuenow`; completion is an amount, not a polarity, so there is no variant.
- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
