# AsciiLoader

> Compact character loaders for work in flight, set inline with the words that name it. Frame spinners, a glyph wave for an assistant that is thinking, and a bar whose leading cell rolls through partial glyphs.

```tsx
import { AsciiLoader, asciiLoaderVariants } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/ascii-loader.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Work is running in the background or an assistant is thinking, and the words that name it, such as "Deploying" or "Thinking", sit in a line of text or a transcript. With a `value`, a bar that reads like a terminal's.

## When not to use

For a spinner inside a button or beside a control, use Spinner. For a progress bar that fills a container, use Progress. For content whose shape is known, use Skeleton.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `AsciiLoader` | `ascii-loader-label`, `ascii-loader` | A compact character loader for work in flight, set inline with the words that name it: a frame spinner, a glyph wave for an assistant that is thinking, or a bar, `[#######-··] 74%`, whose leading cell fills through a ramp of partial glyphs so progress rolls rather than jumps. The glyphs are decoration and hidden from assistive technology; `children` is the label. A spinner, the wave and the indeterminate bar are a polite `role="status"` region named by the label. A bar with a `value` is a `role="progressbar"` with `aria-valuenow`. Every loader on the page steps on one shared 80 ms clock, and only while it is on screen: off screen, or under `prefers-reduced-motion`, a spinner holds a still frame and a bar shows its value without rolling to it. |

Also exported: `asciiLoaderVariants`.

## API

### AsciiLoader

Accepts everything `Omit<React.ComponentProps<"span">, "role">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"braille" \| "line" \| "arc" \| "blocks" \| "dots" \| "wave" \| "bar"` | `"braille"` | What the glyphs draw. `braille`, `line`, `arc`, `blocks` and `dots` are frame spinners for work of unknown length; `wave` is a glyph wave for an assistant that is thinking; `bar` is a progress bar, determinate with a `value` and an indeterminate sweep without one. |
| `tone` | `"accent" \| "inherit"` | `"accent"` | Who colours the glyphs. `accent` paints the moving edge `info`, the track `muted-foreground` and the filled part `foreground`, whatever the text colour. `inherit` draws every glyph in the current text colour, for a status-coloured line or a solid surface the accent would sink into. |
| `value` | `number \| null` | — | The bar's progress, from 0 to 100, clamped. A number makes `variant="bar"` determinate; `null`, or no value, draws the indeterminate sweep. Other variants ignore it. |
| `showLabel` | `boolean` | `true` | Whether the label is drawn. `false` keeps it for assistive technology only, for a loader whose surroundings already say what is loading. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `AsciiLoader` `variant`: `braille` (default), `line`, `arc`, `blocks`, `dots`, `wave`, `bar`
- `AsciiLoader` `tone`: `accent` (default), `inherit`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/ascii-loader/overview.tsx`:

```tsx
import { AsciiLoader } from "@robomous/ui-core";

/** A deploy transcript: finished lines are plain text, and each line still running carries a loader. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-md min-w-0 flex-col gap-1 rounded-lg bg-muted/50 p-3 font-mono text-xs/6">
      <p className="text-muted-foreground">$ robomous deploy warehouse-north</p>
      <p className="flex gap-2">
        <span className="text-muted-foreground">ok</span>
        <span className="min-w-0 flex-1 truncate">build warehouse-north@418</span>
        <span className="text-muted-foreground tabular-nums">41.2s</span>
      </p>
      <p className="flex gap-2">
        <span className="text-muted-foreground">ok</span>
        <span className="min-w-0 flex-1 truncate">tests · 212 of 212</span>
        <span className="text-muted-foreground tabular-nums">18.7s</span>
      </p>
      <p className="flex min-w-0">
        <AsciiLoader>Uploading image to zone-c</AsciiLoader>
      </p>
      <p className="flex min-w-0">
        <AsciiLoader variant="bar" value={74}>
          Inspection B-0412
        </AsciiLoader>
      </p>
      <p className="flex min-w-0">
        <AsciiLoader variant="bar">Waiting for AMR-07</AsciiLoader>
      </p>
    </div>
  );
}
```

### Usage

```tsx
import { AsciiLoader } from "@robomous/ui-core";

export function DeployStatus({ percent }: { percent?: number }) {
  return (
    <AsciiLoader variant="bar" value={percent}>
      Deploying warehouse-north
    </AsciiLoader>
  );
}
```

> **Note: The label is the status**
>
> The glyphs are decoration and hidden from assistive technology; the words you pass as `children`
> are what is announced. Use a verb in the present tense, and never keep a loader after the work
> finishes: `Saved` beside a spinner says the opposite of what happened.

### Composition

```text
AsciiLoader           inline span: role="status", or role="progressbar" for a bar with a value
├─ glyphs             fixed 1ch cells in Geist Mono, aria-hidden; data-running while it steps
└─ label              children, in mono; sr-only with showLabel={false}
```

### Examples

#### Spinners

Five frame spinners for work of unknown length: `braille` (the default), `line`, `arc`, `blocks`
and `dots`. They differ only in the glyphs they cycle through, so pick the one that suits the
surface: `line` reads as a terminal, `dots` as a quiet line of text.

Demo `examples/catalog/src/demos/ascii-loader/spinners.tsx`:

```tsx
import { AsciiLoader } from "@robomous/ui-core";

const variants = ["braille", "line", "arc", "blocks", "dots"] as const;

/** The five frame spinners, for work of unknown length. Each steps on the same 80 ms clock. */
export default function Spinners() {
  return (
    <dl className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 text-xs">
      {variants.map((variant) => (
        <div key={variant} className="contents">
          <dt className="font-mono text-muted-foreground">{variant}</dt>
          <dd className="min-w-0">
            <AsciiLoader variant={variant}>Loading flows</AsciiLoader>
          </dd>
        </div>
      ))}
    </dl>
  );
}
```

#### Progress

`variant="bar"` with a `value` from 0 to 100 is a determinate bar, `[#######-··]  74%`. When the
value changes, the bar rolls to it over 600 ms, its leading cell climbing the ramp `·.:-=+*#`, while
`aria-valuenow` takes the new value at once. The number is right-aligned in four cells, so the bar
never moves as it grows.

Demo `examples/catalog/src/demos/ascii-loader/progress.tsx`:

```tsx
import { AsciiLoader, Button } from "@robomous/ui-core";
import { PlayIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

const STEPS = [0, 12, 38, 74, 100];
const BATCH = [6, 14, 27, 33, 52, 61, 74, 81, 93, 100];

/** A determinate bar. Its leading cell climbs a ramp of partial glyphs, so a new value rolls in. */
export default function Progress() {
  const [value, setValue] = useState(38);
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRunning(false);
  };
  useEffect(() => stop, []);

  const run = () => {
    stop();
    setRunning(true);
    setValue(0);
    let at = 400;
    BATCH.forEach((next, i) => {
      timers.current.push(window.setTimeout(() => setValue(next), at));
      at += 300 + ((i * 271) % 500);
    });
    timers.current.push(window.setTimeout(() => setRunning(false), at));
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <AsciiLoader variant="bar" value={value} className="text-xs">
        Inspection B-0412
      </AsciiLoader>
      <div className="flex flex-wrap items-center gap-2">
        {STEPS.map((step) => (
          <Button
            key={step}
            size="sm"
            variant={value === step ? "secondary" : "outline"}
            aria-pressed={value === step}
            className="tabular-nums"
            onClick={() => {
              stop();
              setValue(step);
            }}
          >
            {step}
          </Button>
        ))}
        <Button size="sm" disabled={running} onClick={run}>
          <PlayIcon data-icon="inline-start" />
          {running ? "Running batch…" : "Run batch"}
        </Button>
      </div>
    </div>
  );
}
```

#### Indeterminate

Leave out `value`, or pass `null`, and the bar sweeps a `<=>` along its track. It is a status, not a
progressbar, because there is no value to announce. Switch to a `value` as soon as you have one.

Demo `examples/catalog/src/demos/ascii-loader/indeterminate.tsx`:

```tsx
import { AsciiLoader } from "@robomous/ui-core";

/** A bar with no `value` sweeps a `<=>` along its track: work that will end, at a pace nobody knows. */
export default function Indeterminate() {
  return (
    <AsciiLoader variant="bar" className="text-xs">
      Waiting for AMR-07
    </AsciiLoader>
  );
}
```

#### Thinking

`variant="wave"` sends a sine through ten cells drawn on a `·.oO` ramp. Put it where the reply will
appear, with a label such as `Thinking` or `Searching the runbook`.

Demo `examples/catalog/src/demos/ascii-loader/thinking.tsx`:

```tsx
import { AsciiLoader } from "@robomous/ui-core";

/** An assistant that is thinking: a glyph wave in the reply's place, muted like the text around it. */
export default function Thinking() {
  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-1 rounded-lg border p-3 text-xs">
      <span className="text-muted-foreground">Assistant · warehouse-north</span>
      <p>Why did AGV-03 stop in aisle 4?</p>
      <p className="flex min-w-0 text-muted-foreground">
        <AsciiLoader variant="wave">Thinking</AsciiLoader>
      </p>
    </div>
  );
}
```

#### Colour

The moving edge is the only accent: `tone="accent"`, the default, paints it with `info`, the track
with `muted-foreground` and the filled part with `foreground`. `tone="inherit"` draws every glyph in
the text colour, so a colour utility on the loader tints the label and the glyphs together. Use it
for a status-coloured line, or on a solid surface the accent would sink into.

Demo `examples/catalog/src/demos/ascii-loader/tones.tsx`:

```tsx
import { AsciiLoader } from "@robomous/ui-core";

/** `tone="inherit"` draws every glyph in the text colour, so a status colour tints the label and the glyphs together. */
export default function Tones() {
  return (
    <div className="flex flex-col gap-3 text-xs">
      <AsciiLoader>Accent, the default</AsciiLoader>
      <AsciiLoader tone="inherit" className="text-muted-foreground">
        Syncing in the background
      </AsciiLoader>
      <AsciiLoader tone="inherit" className="text-warning">
        Retrying in 30 s
      </AsciiLoader>
    </div>
  );
}
```

#### Steps of a job

In a sequence, give the loader only to the step in flight. Finished steps get a check and waiting
ones stay muted, so the reader sees where the job is without a progress bar.

Demo `examples/catalog/src/demos/ascii-loader/steps.tsx`:

```tsx
import { AsciiLoader } from "@robomous/ui-core";
import { CircleCheckIcon, CircleIcon } from "@robomous/ui-core/icons";

const steps = [
  { label: "Build image", state: "done" },
  { label: "Run tests", state: "active" },
  { label: "Roll out to zone C", state: "pending" },
] as const;

/** In a sequence, only the step in flight gets a loader, so the eye finds it at once. */
export default function Steps() {
  return (
    <ol className="flex flex-col gap-2.5 text-xs">
      {steps.map(({ label, state }) => (
        <li key={label} className="flex items-center gap-2.5">
          {state === "active" ? (
            <AsciiLoader>{label}</AsciiLoader>
          ) : (
            <>
              {state === "done" ? (
                <CircleCheckIcon className="size-3.5 text-success" aria-hidden />
              ) : (
                <CircleIcon className="size-3.5 text-muted-foreground" aria-hidden />
              )}
              <span className={state === "pending" ? "text-muted-foreground" : undefined}>
                {label}
              </span>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
```

#### In a list

In a list the loader replaces a status only while it is changing. When the run finishes, swap it for
a `Badge`, so every row ends in a settled state.

Demo `examples/catalog/src/demos/ascii-loader/in-list.tsx`:

```tsx
import { AsciiLoader, Badge } from "@robomous/ui-core";

const jobs = [
  { name: "Nightly export", running: true },
  { name: "Map rebuild", running: false },
  { name: "Firmware check", running: false },
];

/** In a list, the loader stands in for a status only while it is changing, then a Badge settles it. */
export default function InList() {
  return (
    <ul className="flex w-full max-w-xs flex-col gap-2">
      {jobs.map(({ name, running }) => (
        <li key={name} className="flex items-center justify-between gap-3">
          <span className="font-medium">{name}</span>
          {running ? (
            <AsciiLoader variant="dots" className="text-xs text-muted-foreground">
              Running
            </AsciiLoader>
          ) : (
            <Badge variant="success">Finished</Badge>
          )}
        </li>
      ))}
    </ul>
  );
}
```

### Guidelines

**Do**

- Name the work in flight: "Deploying", "Uploading 312 frames".
- Pass a `value` to the bar as soon as you can measure the work.
- Swap the loader for a settled status as soon as the work finishes or fails.
- Use `tone="inherit"` when the line has a status colour of its own.

**Don't**

- Don't use it with a finished verb such as "Saved".
- Don't use it without words; the glyphs alone say nothing.
- Don't put it inside a button; use a `Spinner` in the icon slot.
- Don't stretch it to fill a container; that is a `Progress` bar.

### Accessibility

A spinner, the wave and the indeterminate bar are a polite `role="status"` region named by the
label, so it is announced when it appears and again when its words change. A bar with a `value` is
a `role="progressbar"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, named by the same
label. The glyphs, the brackets and the drawn number are `aria-hidden` in every variant.

Every loader on the page steps on one shared 80 ms clock, and only while it is on screen. Off
screen, or under `prefers-reduced-motion`, a spinner holds a still frame in the track colour and a
bar draws its value without rolling to it, so the label and the number carry the meaning on their
own. The cells are a fixed `1ch` wide with tabular numbers, so a glyph change never moves the text
beside it.

The edge paints with `info`, which reads 6.8:1 on the page in light and 10.9:1 in dark (6.5:1 and
9.8:1 on `muted/50`). Against the filled glyphs it is closer, 2.6:1 and 1.7:1, so the edge is told
from the fill by its glyph as well as its colour.

## Related

- [Spinner](spinner.md): A spinning loading glyph that announces itself as Loading. There is no `isPending` prop on Button, so a Spinner is composed into it directly.
- [Progress](progress.md): A progress indicator that fills by `value` over `max` and feeds `aria-valuenow`. A `label` names it and brings the overall percent; `stages` names the steps, each with its own percent; `type` draws it as a bar, segments or a ring. The value moves on a spring that keeps up with bursts.
- [Skeleton](skeleton.md): A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.
- [LoadingDots](loading-dots.md): Deprecated in 0.7 for AsciiLoader. Three breathing dots for work running in the background, set inline after the words that name it.
