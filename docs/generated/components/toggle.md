# Toggle

> A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.

```tsx
import { Toggle, toggleVariants } from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix Toggle
- **Source:** `src/components/toggle.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

One option stays on until the reader turns it off, such as bold in an editor or a view setting.

## When not to use

For a one-shot action, use Button. For a setting in a form, use Checkbox, or Switch when it applies at once.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Toggle` | `toggle` | — |

Also exported: `toggleVariants`.

## API

### Toggle

Accepts everything `React.ComponentProps<typeof TogglePrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline"` | `"default"` | — |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | — |
| `className` | `string` | — | — |

## Variants

- `Toggle` `variant`: `default` (default), `outline`
- `Toggle` `size`: `default` (default), `sm`, `lg`

## State

- `Toggle`: controlled with `pressed`, uncontrolled with `defaultPressed`; `onPressedChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Toggle`
- **`asChild`:** `Toggle`

## Guide

Demo `examples/catalog/src/demos/toggle/overview.tsx`:

```tsx
import { Avatar, AvatarFallback, AvatarImage, Badge, Toggle } from "@robomous/ui-core";
import { BellIcon, StarIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A run header: each Toggle is an independent on/off preference, and the label stays put while it flips. */
export default function Overview() {
  const [watching, setWatching] = useState(true);

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg border p-4">
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <AvatarImage src="/assets/people/daniel-okafor.svg" alt="" />
          <AvatarFallback>DO</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">run-0412</span>
            <Badge variant="info">Running · 62%</Badge>
          </div>
          <span className="text-muted-foreground">
            {watching ? "You'll be notified when it finishes" : "Not watching this run"}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <Toggle variant="outline" aria-label="Pin run">
          <StarIcon />
        </Toggle>
        <Toggle variant="outline" pressed={watching} onPressedChange={setWatching}>
          <BellIcon data-icon="inline-start" />
          Watch
        </Toggle>
      </div>
    </div>
  );
}
```

### Usage

```tsx
import { Toggle } from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";

export function WatchRun() {
  return (
    <Toggle variant="outline" defaultPressed>
      <BellIcon data-icon="inline-start" />
      Watch
    </Toggle>
  );
}
```

> **Note: The label never changes**
>
> A pressed `Toggle` is announced as "pressed" because of `aria-pressed`, so keep the same label in
> both states. Swapping "Watch" for "Unwatch" would read as "Unwatch, pressed", which says nothing
> useful.

### Composition

```text
Toggle
└─ <Icon data-icon="inline-start" | "inline-end" />   optional, beside the label
```

### Examples

#### Variants

`default` sits flush on the surface until it is pressed, which suits a dense toolbar that already
has a track around it. `outline` keeps a border in both states, so a lone toggle still reads as a
control.

Demo `examples/catalog/src/demos/toggle/variants.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";
import { TagIcon } from "@robomous/ui-core/icons";

/** `aria-pressed` carries the state; `outline` adds a border so a toolbar with no track still reads as controls. */
export default function Variants() {
  return (
    <div className="grid w-fit grid-cols-[4.5rem_3.5rem_3.5rem_auto] items-center justify-items-center gap-x-6 gap-y-4">
      <span />
      <span className="text-muted-foreground">off</span>
      <span className="text-muted-foreground">on</span>
      <span />
      <span className="justify-self-start text-muted-foreground">default</span>
      <Toggle aria-label="Show labels">
        <TagIcon />
      </Toggle>
      <Toggle defaultPressed aria-label="Show labels, pressed">
        <TagIcon />
      </Toggle>
      <span className="justify-self-start text-muted-foreground">Flush until pressed</span>
      <span className="justify-self-start text-muted-foreground">outline</span>
      <Toggle variant="outline" aria-label="Show labels, outline">
        <TagIcon />
      </Toggle>
      <Toggle variant="outline" defaultPressed aria-label="Show labels, outline pressed">
        <TagIcon />
      </Toggle>
      <span className="justify-self-start text-muted-foreground">Bordered in both states</span>
    </div>
  );
}
```

#### Sizes

Three heights, `sm`, `default` and `lg`, matched to the buttons and inputs a `Toggle` sits beside.
There is no separate square size: a bare icon already fits the minimum width.

Demo `examples/catalog/src/demos/toggle/sizes.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";

/** Three heights, matched to the buttons and inputs that sit beside a Toggle. */
export default function Sizes() {
  return (
    <div className="flex w-fit items-end gap-8">
      <div className="flex flex-col items-center gap-2">
        <Toggle variant="outline" size="sm" defaultPressed aria-label="Low battery alerts, small">
          <BellIcon />
        </Toggle>
        <span className="text-muted-foreground">sm · 24px</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Toggle variant="outline" defaultPressed aria-label="Low battery alerts">
          <BellIcon />
        </Toggle>
        <span className="text-muted-foreground">default · 28px</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Toggle variant="outline" size="lg" defaultPressed aria-label="Low battery alerts, large">
          <BellIcon />
        </Toggle>
        <span className="text-muted-foreground">lg · 32px</span>
      </div>
    </div>
  );
}
```

#### With a label

An icon and a word together read as one control, and the text makes the on state obvious without
relying on the fill alone. `data-icon="inline-start"` trims the padding on that side, as it does
on a `Button`.

Demo `examples/catalog/src/demos/toggle/with-a-label.tsx`:

```tsx
import { cn, Toggle } from "@robomous/ui-core";
import { EyeIcon, RouteIcon, TagIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const tones = {
  info: { border: "border-info", fill: "bg-info/30", chip: "bg-info" },
  success: { border: "border-success", fill: "bg-success/30", chip: "bg-success" },
  warning: { border: "border-warning", fill: "bg-warning/30", chip: "bg-warning" },
};

const detections = [
  {
    label: "pallet 0.94",
    tone: tones.info,
    box: { left: 12.9, top: 42.6, width: 15.1, height: 29 },
  },
  {
    label: "person 0.91",
    tone: tones.success,
    box: { left: 31.2, top: 46.2, width: 6.9, height: 30.1 },
  },
  {
    label: "pallet jack 0.88",
    tone: tones.warning,
    box: { left: 46.2, top: 52.4, width: 14.5, height: 40.6 },
  },
];

/** An icon and a word read as one control; `data-icon` pads the icon the way it does on a Button. */
export default function WithALabel() {
  const [masks, setMasks] = useState(true);
  const [labels, setLabels] = useState(false);
  const [tracks, setTracks] = useState(true);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border p-2">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/dock.svg"
          alt="Camera frame of loading dock A with pallets, a pallet jack and two workers"
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        {detections.map(({ label, tone, box }) => (
          <div
            key={label}
            style={{
              left: `${box.left}%`,
              top: `${box.top}%`,
              width: `${box.width}%`,
              height: `${box.height}%`,
            }}
            className={cn(
              "absolute rounded-sm border-2 transition-colors",
              tone.border,
              masks ? tone.fill : "bg-transparent",
            )}
          >
            {labels ? (
              <span
                className={cn(
                  "absolute -top-px left-0 -translate-y-full rounded-t-sm px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums",
                  tone.chip,
                )}
              >
                {label}
              </span>
            ) : null}
          </div>
        ))}
        {tracks ? (
          <svg viewBox="0 0 160 90" className="absolute inset-0 size-full" aria-hidden>
            <polyline
              points="34,70 42,69.5 49,69.2 55,68.8"
              fill="none"
              strokeWidth={1.5}
              strokeDasharray="3 2"
              className="stroke-success"
            />
          </svg>
        ) : null}
      </div>
      <div className="flex flex-col gap-2 px-1 pb-1">
        <div className="flex items-center gap-2">
          <Toggle variant="outline" pressed={masks} onPressedChange={setMasks}>
            <EyeIcon data-icon="inline-start" />
            Masks
          </Toggle>
          <Toggle variant="outline" pressed={labels} onPressedChange={setLabels}>
            <TagIcon data-icon="inline-start" />
            Labels
          </Toggle>
          <Toggle variant="outline" pressed={tracks} onPressedChange={setTracks}>
            <RouteIcon data-icon="inline-start" />
            Tracks
          </Toggle>
        </div>
        <span className="text-muted-foreground">Viewer overlays. Each one flips on its own.</span>
      </div>
    </div>
  );
}
```

#### Controlled

Use `pressed` and `onPressedChange` when the toggle drives something else, here a live reading that
starts and stops. For a plain preference with no side effect, `defaultPressed` is enough.

Demo `examples/catalog/src/demos/toggle/controlled.tsx`:

```tsx
import { Badge, cn, Toggle } from "@robomous/ui-core";
import { ActivityIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

/** `pressed` and `onPressedChange` let the Toggle drive other state; here it starts and stops a live reading. */
export default function Controlled() {
  const [live, setLive] = useState(false);
  const [reading, setReading] = useState({ fps: 29.8, latency: 41, battery: 78 });

  useEffect(() => {
    if (!live) return;
    const timer = setInterval(
      () =>
        setReading((current) => ({
          fps: 29 + Math.random() * 1.5,
          latency: Math.round(38 + Math.random() * 9),
          battery: Math.max(0, current.battery - (Math.random() < 0.2 ? 1 : 0)),
        })),
      800,
    );
    return () => clearInterval(timer);
  }, [live]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border p-2">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/aisle-3.svg"
          alt="Onboard camera view down a racking aisle with a worker near the camera"
          className={cn(
            "size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 transition-[filter,opacity] duration-300 dark:outline-white/10",
            !live && "opacity-60 grayscale",
          )}
        />
        <Badge variant={live ? "success" : "secondary"} className="absolute top-2 left-2">
          {live ? "Streaming" : "Paused"}
        </Badge>
      </div>
      <div className="flex items-center justify-between gap-3 px-1">
        <span className="flex items-center gap-2.5 font-medium">
          <img
            src="/assets/robots/atlas.svg"
            alt=""
            className="size-8 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
          rb-07 Atlas telemetry
        </span>
        <Toggle variant="outline" pressed={live} onPressedChange={setLive}>
          <ActivityIcon data-icon="inline-start" />
          Live
        </Toggle>
      </div>
      <dl className="grid grid-cols-3 gap-3 border-t px-1 pt-3 pb-1 tabular-nums">
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Frame rate</dt>
          <dd className="font-medium">{live ? `${reading.fps.toFixed(1)} fps` : "–"}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Latency</dt>
          <dd className="font-medium">{live ? `${reading.latency} ms` : "–"}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Battery</dt>
          <dd className="font-medium">{live ? `${reading.battery}%` : "–"}</dd>
        </div>
      </dl>
    </div>
  );
}
```

#### Disabled

A disabled `Toggle` keeps the state it had, on or off, and drops to half opacity. Explain nearby
why it cannot be changed rather than leaving the reader to guess.

Demo `examples/catalog/src/demos/toggle/disabled.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";
import { VideoIcon } from "@robomous/ui-core/icons";

/** A disabled Toggle keeps the state it had: off stays off, on stays on, and neither responds to a press. */
export default function Disabled() {
  return (
    <div className="flex w-full max-w-sm flex-col rounded-lg border">
      <div className="flex items-center gap-3 p-3">
        <img
          src="/assets/frames/dock.svg"
          alt=""
          loading="lazy"
          className="h-10 w-14 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium">cam-b07 · Dock A</span>
          <span className="text-muted-foreground">Off. Recording needs the Team plan.</span>
        </div>
        <Toggle variant="outline" disabled aria-label="Record cam-b07, unavailable">
          <VideoIcon />
        </Toggle>
      </div>
      <div className="flex items-center gap-3 border-t p-3">
        <img
          src="/assets/frames/dock-2.svg"
          alt=""
          loading="lazy"
          className="h-10 w-14 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium">cam-b09 · Loading bay</span>
          <span className="text-muted-foreground">On. Site policy requires recording.</span>
        </div>
        <Toggle variant="outline" defaultPressed disabled aria-label="Record cam-b09, locked on">
          <VideoIcon />
        </Toggle>
      </div>
    </div>
  );
}
```

### Guidelines

**Do**

- Use it for an option that stays on until turned off, such as a view setting or a subscription.
- Keep one label for both states and let the pressed fill show the change.
- Give an icon-only `Toggle` an `aria-label` that names what it turns on.
- Use `ToggleGroup` when several toggles belong to one set.

**Don't**

- Don't use it for a one-shot action; that is a `Button`.
- Don't use it for a setting inside a form that is saved later; a `Switch` or `Checkbox` fits better.
- Don't swap the label or icon between states; the pressed state already says it.
- Don't rely on the fill alone to show state in a row of identical icons; add text or a tooltip.

### Accessibility

A native `<button>` with `aria-pressed` set to `true` or `false` and `data-state` of `on` or `off`,
so assistive tech announces it as a toggle button. The focus ring shows on keyboard focus only.

| Key | Action |
| --- | --- |
| Enter / Space | Flips the pressed state. |
| Tab | Moves to the next control; a `disabled` toggle is skipped. |

## Related

- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
- [Switch](switch.md): A setting that applies the moment it is flipped. `role="switch"` with `aria-checked`, not a pressed button, which says something else.
- [Checkbox](checkbox.md): A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
