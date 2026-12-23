# Progress

> A progress indicator that fills by `value` over `max` and feeds `aria-valuenow`. A `label` names it and brings the overall percent; `stages` names the steps, each with its own percent; `type` draws it as a bar, segments or a ring. The value moves on a spring that keeps up with bursts.

```tsx
import { Progress } from "@robomous/ui-core";
import type { ProgressAnnouncement, ProgressType } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** Radix Progress
- **Source:** `src/components/progress.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Work has a known amount, such as an upload, an export or a batch with named steps, and the reader can watch how far it has come.

## When not to use

For a wait too short to measure or with no place for a caption, use Spinner or AsciiLoader. For a value the reader sets, use Slider.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Progress` | `progress-value`, `progress-label`, `progress-ring`, `progress-indicator`, `progress-header`, `progress-segments`, `progress-track`, `progress-stages`, `progress`, `progress-status` | A progress indicator. `value` fills it by its share of `max`, and the drawing and the ARIA state always agree: a `max` that is not a number above 0 counts as 100, a `value` above `max` or below 0 is held to the nearer end, and a `value` that is missing or not a number is indeterminate, drawn as a loop with no `aria-valuenow`. With no `label` and no `stages`, a `bar` is the bare 4px track of 0.6 and the root is that track. A `label` adds a header with the caption (which names the progressbar) and the overall percent; `stages` names the steps of the work, each with its own percent. `type` draws it as one track (`bar`), a cell per stage (`segments`) or a ring (`circle`). The value moves on a spring that keeps up with bursts of updates and counts up in tabular numbers; reduced motion draws it at once. |

Also exported: `ProgressAnnouncement`, `ProgressType`.

## API

### Progress

Accepts everything `React.ComponentProps<typeof ProgressPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `max` | `number` | `100` | The value that counts as full. Anything that is not a number above 0 counts as 100. |
| `type` | `ProgressType` | `"bar"` | How it draws: `bar`, one track; `segments`, one cell per stage (ten unnamed cells when there are no `stages`); `circle`, a ring with the caption and the percent beside it. |
| `label` | `React.ReactNode` | — | The visible caption: what is progressing. It names the progressbar (unless `aria-label` or `aria-labelledby` is passed) and brings a header with the overall percent. |
| `stages` | `string[]` | — | The names of the steps of the work, in order, each an equal share of it. On `bar` they are a legend under the track, on `segments` one cell each; every stage shows a check once done and its own percent while it is the current one. Ignored by `circle`. |
| `announce` | `boolean` | `false` | Speak stage changes and completion in a polite live region beside the progressbar, never per value. Turn it on for the one progress a view is about, not for every row of a list. |
| `indeterminateLabel` | `React.ReactNode` | `"Preparing"` | What the header says in place of the percent while the value is indeterminate. |
| `announcementLabel` | `(announcement: ProgressAnnouncement) => string` | `defaultAnnouncement` | The words `announce` speaks, from the stage and the name. Defaults to English. |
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

/** A caption, the overall percent in the header, and every stage named with its own share. */
export default function Overview() {
  return (
    <div className="w-full max-w-md">
      <Progress
        label="Processing batch 0412"
        value={58}
        stages={["Capture", "Detection", "Review", "Report"]}
      />
    </div>
  );
}
```

### Usage

```tsx
import { Progress } from "@robomous/ui-core";

const STAGES = ["Capture", "Detection", "Review", "Report"];

export function BatchProgress({ done, total }: { done: number; total: number }) {
  return <Progress label="Processing batch" value={done} max={total} stages={STAGES} announce />;
}
```

> **Note: It needs a name**
>
> `label` is the visible caption and the accessible name. Without one, pass `aria-label` or
> `aria-labelledby`: the bare bar draws no words of its own. A count needs no conversion: pass
> `value={42} max={120}` and it fills to 35%.

### Composition

```text
Progress                     role="progressbar", data-type="bar" | "segments" | "circle"
├─ header                    with `label`: the caption and the overall percent
│  ├─ label
│  └─ value                  counts up in tabular numbers; a word while indeterminate
├─ track                     bar: one; segments: one per stage
│  └─ indicator              drawn for you, moved by a spring
├─ stages                    bar with `stages`: the legend, a check or a percent per stage
└─ ring                      circle: the track and the arc
status                       with `announce`: a polite live region beside the progressbar
```

Without `label` or `stages`, a `bar` is the bare 4px track of 0.6 and the root is that track, so
`className` sizes it. With either, the root is the column that holds the header, the track and
the legend.

### Examples

#### Labelled

`label` draws the caption, names the progressbar, and moves the overall percent into a header
beside it, in `tabular-nums` so it does not jitter as it counts.

Demo `examples/catalog/src/demos/progress/value.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

/** `label` draws the caption, names the progressbar and brings the percent into the header. */
export default function Value() {
  return (
    <div className="w-full max-w-sm">
      <Progress label="Uploading" value={62} />
    </div>
  );
}
```

#### Named stages

`stages` names the steps of the work, each an equal share of it. A stage that is done takes a
check, the current one shows how far into it the work is, and the rest wait in muted ink. The
legend follows the drawn fill frame by frame, so a check never lands before the bar does. Use it
when the reader's question is "which step, and how much of it is left?". With five stages or more
on a narrow column, the names truncate; prefer stages of similar weight.

Demo `examples/catalog/src/demos/progress/stages.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

const STAGES = ["Capture", "Detection", "Review", "Report"];

/** Done stages take a check, the current one shows its own percent, the rest wait in muted ink. */
export default function Stages() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress label="Batch 0412" value={12} stages={STAGES} />
      <Progress label="Batch 0413" value={71} stages={STAGES} />
      <Progress label="Batch 0414" value={100} stages={STAGES} />
    </div>
  );
}
```

#### Types

`type="bar"` is one track with the stages as a legend under it. `type="segments"` draws a cell per
stage, with its name under it; without `stages` it draws ten unnamed cells. `type="circle"` is a
ring with the caption and the percent on one line, for rows and dense panels; it ignores `stages`.

Demo `examples/catalog/src/demos/progress/types.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

const STAGES = ["Capture", "Detection", "Review", "Report"];

/** One value, three drawings: a track, a cell per stage, and a ring for a row. */
export default function Types() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress type="bar" label="Bar" value={64} stages={STAGES} />
      <Progress type="segments" label="Segments" value={64} stages={STAGES} />
      <Progress type="circle" label="Circle" value={64} />
    </div>
  );
}
```

#### Indeterminate

Pass `value={null}` while the length of the work is unknown. The bar runs stripes, the segments
light in turn and the ring turns; the header says "Preparing" (`indeterminateLabel`) in place of
the percent, and no stage is lit. The loops are linear, so they read as constant work, and under
reduced motion they hold still.

Demo `examples/catalog/src/demos/progress/indeterminate.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

const STAGES = ["Capture", "Detection", "Review", "Report"];

/** No value yet: each type loops, the header says so in words, and no stage is lit. */
export default function Indeterminate() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress type="bar" label="Bar" value={null} stages={STAGES} />
      <Progress type="segments" label="Segments" value={null} stages={STAGES} />
      <Progress type="circle" label="Circle" value={null} />
    </div>
  );
}
```

#### Driven by state

`Progress` has no state of its own: re-render it with a new `value` and the fill moves there on a
critically damped spring. It never overshoots, and a value that arrives while it is moving keeps
its speed instead of restarting, so a burst of updates reads as one motion and the bar has caught
up about 250ms after the last one. The number counts up with it. Under reduced motion the value is
drawn at once. With `announce`, a polite live region beside the progressbar says when the stage
changes and when the work completes, never per value; turn it on for the one progress a view is
about.

Demo `examples/catalog/src/demos/progress/upload.tsx`:

```tsx
import { Badge, Button, Progress } from "@robomous/ui-core";
import { CircleCheckIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

const STAGES = ["Upload", "Scan", "Index"];
const STEPS = [8, 19, 23, 41, 57, 58, 74, 88, 96, 100];
/** Six values in 250ms, the way a sync reports when it catches up after a stall. */
const BURST = [6, 11, 19, 24, 33, 41];

/**
 * Driven by state: the bar starts indeterminate, then follows each value on a spring that keeps
 * up when several arrive at once. Stage changes are announced, once each, and so is completion;
 * a status beside the actions says it in words too.
 */
export default function Upload() {
  const [value, setValue] = useState<number | null>(0);
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);
  const done = value !== null && value >= 100;

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stop, []);

  const start = () => {
    stop();
    setRunning(true);
    setValue(null);
    let at = 900;
    for (const step of STEPS) {
      timers.current.push(window.setTimeout(() => setValue(step), at));
      at += 450;
    }
    timers.current.push(window.setTimeout(() => setRunning(false), at));
  };

  const burst = () => {
    stop();
    const from = value ?? 0;
    BURST.forEach((step, i) => {
      timers.current.push(window.setTimeout(() => setValue(Math.min(100, from + step)), i * 50));
    });
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Dataset upload" value={value} stages={STAGES} announce />
      <div className="flex items-center gap-2">
        <Button size="sm" disabled={running} onClick={start}>
          {done ? "Start again" : running ? "Uploading" : "Start"}
        </Button>
        <Button size="sm" variant="outline" disabled={running || done} onClick={burst}>
          Burst of updates
        </Button>
        {done ? (
          <Badge variant="success" className="ml-auto">
            <CircleCheckIcon data-icon="inline-start" />
            Done
          </Badge>
        ) : null}
      </div>
    </div>
  );
}
```

#### In a list

Several indicators report independently, each with its own `value` and its own name. In a list,
the ring keeps each row to one line.

Demo `examples/catalog/src/demos/progress/several.tsx`:

```tsx
import { Progress } from "@robomous/ui-core";

const items = [
  { name: "Robot 01", value: 100 },
  { name: "Robot 02", value: 64 },
  { name: "Robot 03", value: 8 },
];

/** Several bars stacked report independently; in a list, the ring keeps each row to one line. */
export default function Several() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {items.map(({ name, value }) => (
        <Progress key={name} type="circle" label={name} value={value} />
      ))}
    </div>
  );
}
```

#### Thickness

The bare bar is 4px tall and takes its height from `className`. Keep the default inside rows and
cards. Go thicker only when the bar is the main thing the reader is watching. A bar with a label
or stages is 8px and its segments 6px.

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

#### Values that are out of range

`Progress` normalises `value` and `max` once, with Radix's rule, and gives the result to the
drawing, the header and `aria-valuenow`, so what a reader sees and what a screen reader announces
never differ.

| You pass | The drawing | `aria-valuenow` |
| --- | --- | --- |
| `value` above `max` (`150` of `100`) | full | `max`, state `complete` |
| `value` below 0 | empty | `0` |
| `value` of `NaN`, `null` or none | the indeterminate loop | none (indeterminate) |
| `max` of 0, below 0 or `NaN` | counts as `max` of 100 | `aria-valuemax` 100 |

`NaN` is easy to reach: `(done / total) * 100` with `total = 0`, and it reads as indeterminate.

#### Colour

The fill is `--progress`, blue-600 in light and blue-400 in dark, on the `muted` track. It is a
measurement, not the one action, so it is not `primary`: a charcoal fill on a grey track reads as
a disabled control. It reads at least 4.8:1 on the track and 5.3:1 on the page in both themes.

### Guidelines

**Do**

- Use it when the amount of work is known and the reader can see it advance.
- Name the work with `label`, and the steps with `stages` when the reader asks which step it is on.
- Turn on `announce` for the one progress a view is about.
- Pass the count as `value` and the total as `max`.

**Don't**

- Don't announce every progress in a list; the live region is for the one that matters.
- Don't use stages of very different weight: each is an equal share of the bar.
- Don't try to colour it for success or failure. A bar shows how far, not how it ended; say how it ended with a status.
- Don't leave it without an accessible name.

### Accessibility

Built on the Radix primitive, so the root is `role="progressbar"` with `aria-valuenow` taken from
`value`, `aria-valuemin` 0 and `aria-valuemax` from `max`, both normalised as in *Values that are
out of range*; an indeterminate value has no `aria-valuenow`. `label` names it through
`aria-labelledby`, and an `aria-label` or `aria-labelledby` you pass wins. A progressbar's children
are presentational, so the header figure and the stage legend are hidden from assistive technology
and the stage is spoken instead by `announce`: a `role="status"` region outside the progressbar
whose text changes only when the stage does ("Processing batch: Detection, stage 2 of 4", then
"Processing batch: complete"). Translate it with `announcementLabel`. The indicator is not
focusable and has no keyboard interaction. Motion follows `prefers-reduced-motion`: the value is
drawn at once and the loops hold still.

## Related

- [Spinner](spinner.md): A spinning loading glyph that announces itself as Loading. There is no `isPending` prop on Button, so a Spinner is composed into it directly.
- [AsciiLoader](ascii-loader.md): Compact character loaders for work in flight, set inline with the words that name it. Frame spinners, a glyph wave for an assistant that is thinking, and a bar whose leading cell rolls through partial glyphs.
- [Skeleton](skeleton.md): A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.
- [Slider](slider.md): A value, or a range of them, set in one row that names it, shows it and says it. Each thumb, the element a screen reader announces, carries its own name.
