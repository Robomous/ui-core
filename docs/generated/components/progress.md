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

For work you cannot measure, use Spinner or LoadingDots. For a value the reader sets, use Slider.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Progress` | `progress`, `progress-indicator` | — |

## API

### Progress

Accepts everything `React.ComponentProps<typeof ProgressPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `max` | `number` | `100` | — |
| `className` | `string` | — | — |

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
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
} from "@robomous/ui-core";
import { PauseIcon, PlayIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

const EPOCHS = 100;

/** A training run: the bar and the counter share one number, and pausing stops both. */
export default function Overview() {
  const [epoch, setEpoch] = useState(42);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running || epoch >= EPOCHS) return;
    const timer = setTimeout(() => setEpoch((value) => value + 1), 700);
    return () => clearTimeout(timer);
  }, [running, epoch]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono">
          run-0419
          <Badge variant={epoch >= EPOCHS ? "success" : running ? "info" : "quiet"}>
            {epoch >= EPOCHS ? "finished" : running ? "training" : "paused"}
          </Badge>
        </CardTitle>
        <CardDescription>detector-v3.2 on pallet-detection · started Oct 28, 14:32</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <span id="run-0419-label">Epoch</span>
          <span className="text-muted-foreground tabular-nums">
            {epoch} of {EPOCHS}
          </span>
        </div>
        <Progress value={epoch} max={EPOCHS} aria-labelledby="run-0419-label" />
        <div className="flex gap-4 text-muted-foreground tabular-nums">
          <span>loss {(0.08 + 0.9 * Math.exp(-epoch / 28)).toFixed(3)}</span>
          <span>mAP {(0.71 * (1 - Math.exp(-epoch / 22))).toFixed(2)}</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          disabled={epoch >= EPOCHS}
          onClick={() => setRunning((value) => !value)}
        >
          {running ? <PauseIcon data-icon="inline-start" /> : <PlayIcon data-icon="inline-start" />}
          {running ? "Pause" : "Resume"}
        </Button>
      </CardContent>
    </Card>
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
    <div className="flex w-full max-w-sm items-start gap-3 rounded-xl border p-3">
      <img
        src="/assets/frames/conveyor.svg"
        alt=""
        loading="lazy"
        className="size-12 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-3">
          <span id="export-progress-label" className="font-medium">
            Exporting batch 0412
          </span>
          <span className="text-muted-foreground tabular-nums">62%</span>
        </div>
        <Progress value={62} aria-labelledby="export-progress-label" />
        <p className="text-muted-foreground tabular-nums">
          583 of 940 frames written to COCO JSON.
        </p>
      </div>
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
    <div className="grid w-full max-w-sm grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-5">
      <span className="text-muted-foreground">default</span>
      <Progress value={64} aria-label="Default thickness" />
      <span className="text-muted-foreground">h-2</span>
      <Progress value={64} className="h-2" aria-label="Medium thickness" />
      <span className="text-muted-foreground">h-3</span>
      <Progress value={64} className="h-3" aria-label="Large thickness" />
    </div>
  );
}
```

#### Across a fleet

Several bars stacked report one rollout independently, each with its own `value` and its own
accessible name. Align the labels and figures in a grid so the bars start and end together.

Demo `examples/catalog/src/demos/progress/stages.tsx`:

```tsx
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
} from "@robomous/ui-core";

const robots = [
  { id: "rb-07", name: "Atlas", value: 100 },
  { id: "rb-12", name: "Kestrel", value: 64 },
  { id: "rb-19", name: "Orca", value: 8 },
];

/** Several bars stacked report one rollout independently, each with its own value and label. */
export default function Stages() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Firmware 4.2.1</CardTitle>
        <CardDescription>Rolling out to Monterrey DC-2 · 2 of 3 robots left</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3.5">
        {robots.map(({ id, name, value }) => (
          <div key={id} className="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-3">
            <span className="flex flex-col leading-tight">
              <span className="font-mono">{id}</span>
              <span className="text-muted-foreground">{name}</span>
            </span>
            <Progress value={value} aria-label={`Firmware 4.2.1 on ${id}`} />
            {value === 100 ? (
              <Badge variant="success" className="justify-self-end">
                done
              </Badge>
            ) : (
              <span className="text-right text-muted-foreground tabular-nums">{value}%</span>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
```

#### Driven by state

`Progress` has no internal state: re-render it with a new `value` and the indicator slides there.
When the work finishes, swap the bar for a status instead of leaving a full bar behind.

Demo `examples/catalog/src/demos/progress/upload.tsx`:

```tsx
import { Badge, Button, Progress } from "@robomous/ui-core";
import { CircleCheckIcon, UploadIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

const FRAMES = 940;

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
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-xl border p-3">
      <div className="flex items-center gap-3">
        <img
          src="/assets/frames/aisle.svg"
          alt=""
          loading="lazy"
          className="size-12 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <span id="upload-label" className="truncate font-mono font-medium">
            frames-2026-10.zip
          </span>
          <span className="text-muted-foreground tabular-nums">
            {FRAMES} frames · 38 MB · cam-02
          </span>
        </div>
        {done ? (
          <Badge variant="success">
            <CircleCheckIcon data-icon="inline-start" />
            Uploaded
          </Badge>
        ) : (
          <span className="text-muted-foreground tabular-nums">{value}%</span>
        )}
      </div>
      <Progress value={value} aria-labelledby="upload-label" />
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground tabular-nums">
          {Math.round((value / 100) * FRAMES)} of {FRAMES} frames
        </span>
        <Button
          size="sm"
          disabled={started && !done}
          onClick={() => {
            setValue(0);
            setStarted(true);
          }}
        >
          <UploadIcon data-icon="inline-start" />
          {done ? "Upload again" : started ? "Uploading" : "Start upload"}
        </Button>
      </div>
    </div>
  );
}
```

### Guidelines

**Do**

- Use it when the amount of work is known and the reader can see it advance.
- Name the work in a visible label, and wire it with `aria-labelledby`.
- Show the number beside the bar, in `tabular-nums`, when precision helps.
- Replace the bar with a status once the work completes or fails.

**Don't**

- Don't use it when you cannot measure progress; use `Spinner` or `LoadingDots`.
- Don't convert a count to a percentage yourself; pass the count as `value` and the total as `max`.
- Don't try to colour it for success or failure. A bar shows how far, not how it ended.
- Don't leave it without an accessible name.

### Accessibility

Built on the Radix primitive, so the root is `role="progressbar"` with `aria-valuenow` taken from
`value`, `aria-valuemin` 0 and `aria-valuemax` from `max`. There is no visible label, so the name is
yours to give with `aria-label` or `aria-labelledby`. The bar is not focusable and has no keyboard
interaction.

## Related

- [Spinner](spinner.md): A spinning loading glyph that announces itself as Loading. There is no `isPending` prop on Button, so a Spinner is composed into it directly.
- [LoadingDots](loading-dots.md): Three breathing dots for work running in the background, set inline after the words that name it.
- [Skeleton](skeleton.md): A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.
- [Slider](slider.md): A value, or a range of them, on a track. One thumb per value, and each thumb, the element a screen reader announces, carries the name.
