# LoadingDots

> Three breathing dots for work running in the background, set inline after the words that name it.

```tsx
import { LoadingDots } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/loading-dots.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Work of unknown length is running in the background, and the words that name it, such as "Saving", sit in a line of text.

## When not to use

For a spinner in a button or beside a control, use Spinner. For work you can measure, use Progress.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `LoadingDots` | `loading-dots` | Three dots for work running in the background, set inline after the words that name it: `Saving`, `Deploying`. The dots are decoration — the label carries the meaning — so they are hidden from assistive technology, and the wrapper is a polite live region that announces the label once. |

## API

### LoadingDots

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number` | `4` | Dot diameter in px. Pass it only when the default doesn't match the adjacent type. |
| `className` | `string` | — | — |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/loading-dots/overview.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";
import { BotIcon, CircleCheckIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

const robots = [
  { id: "rb-07", name: "Atlas", frames: 312, takes: 1600 },
  { id: "rb-12", name: "Kestrel", frames: 148, takes: 2600 },
  { id: "rb-19", name: "Orca", frames: 506, takes: 3800 },
];

/**
 * A fleet sync: every robot that is still uploading carries the dots, and each
 * one swaps them for a settled count the moment it finishes. The run repeats on
 * its own, so the page always has one in flight.
 */
export default function Overview() {
  const [run, setRun] = useState(0);
  const [synced, setSynced] = useState<string[]>([]);

  useEffect(() => {
    const timers = robots.map((robot) =>
      setTimeout(() => setSynced((done) => [...done, robot.id]), robot.takes),
    );
    const last = Math.max(...robots.map((robot) => robot.takes));
    timers.push(
      setTimeout(() => {
        setSynced([]);
        setRun((n) => n + 1);
      }, last + 2400),
    );
    return () => timers.forEach(clearTimeout);
  }, [run]);

  return (
    <div className="w-full max-w-sm rounded-xl border">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <span className="font-medium">Fleet sync</span>
        <span className="text-muted-foreground tabular-nums">
          {synced.length} of {robots.length} synced
        </span>
      </div>
      <ul className="flex flex-col gap-1 p-2">
        {robots.map((robot) => (
          <li key={robot.id} className="flex items-center gap-3 rounded-md px-2 py-1.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md border text-muted-foreground">
              <BotIcon className="size-3.5" />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="font-medium">{robot.name}</span>
              <span className="font-mono text-[0.625rem] text-muted-foreground">{robot.id}</span>
            </span>
            <span className="ml-auto text-muted-foreground tabular-nums">
              {synced.includes(robot.id) ? (
                <span className="flex items-center gap-1.5">
                  <CircleCheckIcon className="size-3.5 text-success" aria-hidden />
                  {robot.frames} frames
                </span>
              ) : (
                <LoadingDots>Uploading</LoadingDots>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Usage

```tsx
import { LoadingDots } from "@robomous/ui-core";

export function SyncStatus() {
  return <LoadingDots className="text-muted-foreground">Syncing telemetry</LoadingDots>;
}
```

> **Note: The label is the status**
>
> The dots are decoration and hidden from assistive technology; the words you put in front of them
> are what is announced. Use a verb in the present tense, and never keep the dots after the work
> finishes: `Saved` with dots says the opposite of what happened.

### Composition

```text
LoadingDots           inline span, a polite live region
├─ children           the words that name the work
└─ three dots         decorative, aria-hidden
```

### Examples

#### With text

The label names the work in flight, and the dots only say it is still going. Be specific, and add a
number when you have one, so a wait longer than a second still says what is happening.

Demo `examples/catalog/src/demos/loading-dots/with-text.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";
import { RadioTowerIcon, RocketIcon, UploadIcon } from "@robomous/ui-core/icons";

const jobs = [
  { Icon: RadioTowerIcon, label: "Syncing telemetry", elapsed: "0:04" },
  { Icon: UploadIcon, label: "Uploading 312 frames", elapsed: "1:12" },
  { Icon: RocketIcon, label: "Deploying detector-v3.2", elapsed: "2:38" },
];

/** The label names the work in flight; the dots only say it is still going. */
export default function WithText() {
  return (
    <ul className="flex w-full max-w-xs flex-col divide-y rounded-xl border">
      {jobs.map(({ Icon, label, elapsed }) => (
        <li key={label} className="flex items-center gap-3 px-4 py-3">
          <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
          <LoadingDots>{label}</LoadingDots>
          <span className="ml-auto font-mono text-[0.625rem] text-muted-foreground tabular-nums">
            {elapsed}
          </span>
        </li>
      ))}
    </ul>
  );
}
```

#### Sizes

`size` is the dot diameter in pixels, 4 by default. Pass it only when the default does not sit well
beside the type: smaller next to caption text, larger next to a heading.

Demo `examples/catalog/src/demos/loading-dots/default.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";

const sizes = [
  { size: 3, type: "caption", className: "text-[0.625rem]", label: "Queued for export" },
  { size: 4, type: "body", className: "text-xs", label: "Syncing telemetry" },
  { size: 6, type: "heading", className: "text-base font-medium", label: "Preparing workspace" },
];

/** `size` is the dot diameter in px: each step sits beside the type it was drawn for. */
export default function Default() {
  return (
    <dl className="grid w-fit grid-cols-[auto_auto] items-center gap-x-8 gap-y-5">
      {sizes.map(({ size, type, className, label }) => (
        <div key={size} className="contents">
          <dt className="font-mono text-[0.625rem] text-muted-foreground tabular-nums">
            {size}px · {type}
          </dt>
          <dd>
            <LoadingDots size={size === 4 ? undefined : size} className={className}>
              {label}
            </LoadingDots>
          </dd>
        </div>
      ))}
    </dl>
  );
}
```

#### Colour

The dots take the current text colour, so a colour utility on the wrapper tints the label and dots
together. Use `text-muted-foreground` for background chatter and a status colour when the wait
belongs to that status.

Demo `examples/catalog/src/demos/loading-dots/tones.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";

const tones = [
  { className: "text-muted-foreground", label: "Syncing telemetry" },
  { className: "text-foreground", label: "Waiting for first frame" },
  { className: "text-info", label: "Training run-0419" },
  { className: "text-warning", label: "Reconnecting to rb-12" },
];

/** The dots are `currentColor`, so a text colour on the wrapper tints the label and the dots together. */
export default function Tones() {
  return (
    <dl className="grid w-fit grid-cols-[auto_auto] items-center gap-x-8 gap-y-4">
      {tones.map(({ className, label }) => (
        <div key={className} className="contents">
          <dt className="font-mono text-[0.625rem] text-muted-foreground">{className}</dt>
          <dd>
            <LoadingDots className={className}>{label}</LoadingDots>
          </dd>
        </div>
      ))}
    </dl>
  );
}
```

#### Steps of a job

In a sequence, give the dots only to the step in flight. Finished steps get a check and waiting ones
stay muted, so the reader sees where the job is without a progress bar.

Demo `examples/catalog/src/demos/loading-dots/steps.tsx`:

```tsx
import { LoadingDots } from "@robomous/ui-core";
import { CircleCheckIcon, CircleDotIcon, CircleIcon } from "@robomous/ui-core/icons";

const steps = [
  { label: "Validate model", state: "done" },
  { label: "Push to Monterrey DC-2", state: "active" },
  { label: "Warm up robots", state: "pending" },
] as const;

const icons = {
  done: <CircleCheckIcon className="size-3.5 text-success" aria-hidden />,
  active: <CircleDotIcon className="size-3.5 text-foreground" aria-hidden />,
  pending: <CircleIcon className="size-3.5 text-muted-foreground/60" aria-hidden />,
};

/** A multi-step job: only the step in flight gets the dots, so the eye finds it at once. */
export default function Steps() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4 rounded-xl border p-4">
      <div className="flex items-baseline justify-between">
        <span className="font-medium">Deploying detector-v3.2</span>
        <span className="text-muted-foreground tabular-nums">2 of 3</span>
      </div>
      <ol className="flex flex-col gap-2.5">
        {steps.map(({ label, state }) => (
          <li key={label} className="flex items-center gap-2.5">
            {icons[state]}
            {state === "active" ? (
              <LoadingDots>{label}</LoadingDots>
            ) : (
              <span className={state === "pending" ? "text-muted-foreground" : undefined}>
                {label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### In a list

In a list the dots replace a status only while it is changing. When the run finishes, swap them for
a `Badge`, so every row ends in a settled state.

Demo `examples/catalog/src/demos/loading-dots/in-context.tsx`:

```tsx
import { Avatar, AvatarFallback, AvatarImage, Badge, LoadingDots } from "@robomous/ui-core";

const runs = [
  {
    id: "run-0419",
    model: "detector-v3.2",
    state: "training",
    owner: "Daniel Okafor",
    initials: "DO",
    slug: "daniel-okafor",
  },
  {
    id: "run-0412",
    model: "segmenter-v1.4",
    state: "finished",
    owner: "Mei Tanaka",
    initials: "MT",
    slug: "mei-tanaka",
  },
  {
    id: "run-0405",
    model: "detector-v3.1",
    state: "finished",
    owner: "Daniel Okafor",
    initials: "DO",
    slug: "daniel-okafor",
  },
];

/** In a list, the dots replace a status only while it is changing. */
export default function InContext() {
  return (
    <ul className="flex w-full max-w-md flex-col divide-y rounded-lg border">
      {runs.map((run) => (
        <li key={run.id} className="flex items-center gap-3 px-3 py-2.5">
          <Avatar size="sm">
            <AvatarImage src={`/assets/people/${run.slug}.svg`} alt={run.owner} />
            <AvatarFallback>{run.initials}</AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="font-medium">{run.model}</span>
            <span className="font-mono text-muted-foreground">{run.id}</span>
          </span>
          <span className="ml-auto">
            {run.state === "training" ? (
              <LoadingDots className="text-muted-foreground">Training</LoadingDots>
            ) : (
              <Badge variant="success">Finished</Badge>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
```

### Guidelines

**Do**

- Name the work in flight: "Saving", "Uploading 312 frames".
- Use it for short, indeterminate waits that belong in a line of text.
- Swap it for a settled status as soon as the work finishes or fails.
- Inherit the text colour; set it on the wrapper if you need a tone.

**Don't**

- Don't use it with a finished verb such as "Saved".
- Don't use it without words; the dots alone say nothing.
- Don't use it when you can measure progress; show a `Progress` bar.
- Don't put it inside a button; use a `Spinner` in the icon slot.

### Accessibility

The wrapper is a polite live region (`aria-live="polite"`), so its label is announced when it
appears and the dots, hidden with `aria-hidden`, are skipped. The animation collapses under
`prefers-reduced-motion`, so the label must carry the meaning on its own.

## Related

- [Spinner](spinner.md): A spinning loading glyph that announces itself as Loading. There is no `isPending` prop on Button, so a Spinner is composed into it directly.
- [Progress](progress.md): A determinate progress bar. `value` fills it by its share of `max` (100 unless you say otherwise) and feeds `aria-valuenow`; completion is an amount, not a polarity, so there is no variant.
- [Skeleton](skeleton.md): A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.
- [Badge](badge.md): A small status or count marker with ten variants. The status ones read as a soft surface plus ink, never a stroke.
