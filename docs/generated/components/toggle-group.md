# ToggleGroup

> A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix ToggleGroup
- **Source:** `src/components/toggle-group.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A handful of options belong to one set that the reader picks from or combines, such as an alignment or a set of text styles.

## When not to use

For switching between panels of content, use Tabs. For a form field where an empty value is invalid, use RadioGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ToggleGroup` | `toggle-group` | — |
| `ToggleGroupItem` | `toggle-group-item` | — |

## API

### ToggleGroup

Accepts everything `React.ComponentProps<typeof ToggleGroupPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline"` | `"default"` | — |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | — |
| `spacing` | `number` | `1.5` | — |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | — |
| `className` | `string` | — | — |

### ToggleGroupItem

Accepts everything `React.ComponentProps<typeof ToggleGroupPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline"` | `"default"` | — |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | — |
| `className` | `string` | — | — |

## Variants

- `ToggleGroup` `variant`: `default` (default), `outline`
- `ToggleGroup` `size`: `default` (default), `sm`, `lg`
- `ToggleGroupItem` `variant`: `default` (default), `outline`
- `ToggleGroupItem` `size`: `default` (default), `sm`, `lg`

## State

- `ToggleGroup`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/ToggleGroup`
- **Composes:** `Toggle`
- **`asChild`:** `ToggleGroup`, `ToggleGroupItem`

## Guide

Demo `examples/catalog/src/demos/toggle-group/overview.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import {
  MapPinIcon,
  PentagonIcon,
  SquareDashedIcon,
  type LucideIcon,
} from "@robomous/ui-core/icons";
import { useState } from "react";

const tools: { value: string; label: string; Icon: LucideIcon }[] = [
  { value: "box", label: "Box", Icon: SquareDashedIcon },
  { value: "polygon", label: "Polygon", Icon: PentagonIcon },
  { value: "point", label: "Point", Icon: MapPinIcon },
];

/** An annotation tool picker: exactly one tool is active, so a press on the active one is ignored. */
export default function Overview() {
  const [tool, setTool] = useState("box");

  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border p-2">
      <div className="flex items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          variant="outline"
          value={tool}
          onValueChange={(next) => {
            if (next) setTool(next);
          }}
          aria-label="Annotation tool"
        >
          {tools.map(({ value, label, Icon }) => (
            <ToggleGroupItem key={value} value={value}>
              <Icon data-icon="inline-start" />
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <span className="pr-1 text-muted-foreground tabular-nums">frame-0142</span>
      </div>
      <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/dock.svg"
          alt="Camera frame of loading dock A with staged pallets and two workers"
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <svg
          viewBox="0 0 160 90"
          className="absolute inset-0 size-full fill-info/25 stroke-info"
          strokeWidth={1.5}
          aria-hidden
        >
          {tool === "box" ? <rect x="20.6" y="38.3" width="24.2" height="26.1" rx="1" /> : null}
          {tool === "polygon" ? (
            <polygon points="21,64.4 22.5,44 31,38.3 44.5,42 43.5,64.4" />
          ) : null}
          {tool === "point" ? <circle cx="32.7" cy="51.4" r="2.5" className="fill-info" /> : null}
        </svg>
      </div>
    </div>
  );
}
```

### Usage

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { LayoutGridIcon, ListIcon } from "@robomous/ui-core/icons";

export function LayoutSwitch() {
  return (
    <ToggleGroup type="single" defaultValue="grid" aria-label="Dataset layout">
      <ToggleGroupItem value="grid" aria-label="Grid">
        <LayoutGridIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="List">
        <ListIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
```

> **Warning: A single group can end up empty**
>
> In `type="single"`, pressing the active item turns it off and `onValueChange` receives an empty
> string. If one option must always be chosen, control the value and ignore the empty one:
> `onValueChange={(next) => next && setValue(next)}`.

### Composition

```text
ToggleGroup
└─ ToggleGroupItem
   └─ <Icon data-icon="inline-start" | "inline-end" />   optional
```

### Examples

#### Single selection

`type="single"` allows at most one pressed item and takes a string `value`. Reach for it when the
options are views of the same thing, such as a grid, a list or a table, and for a toolbar where
the whole group is one icon-only control.

Demo `examples/catalog/src/demos/toggle-group/single.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { LayoutGridIcon, ListIcon, TableIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const frames = [
  { name: "frame-0417", boxes: 6, size: "2.1 MB", scene: "dock" },
  { name: "frame-0418", boxes: 4, size: "1.9 MB", scene: "floor" },
  { name: "frame-0419", boxes: 9, size: "2.4 MB", scene: "conveyor" },
];

const frameSrc = (scene: string) => `/assets/frames/${scene}.svg`;
const edge = "outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10";

/** `type="single"` keeps at most one segment pressed; pressing the active one turns it off again. */
export default function Single() {
  const [layout, setLayout] = useState("grid");

  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">pallet-detection</span>
          <span className="text-muted-foreground tabular-nums">18,204 frames</span>
        </div>
        <ToggleGroup
          type="single"
          value={layout}
          onValueChange={setLayout}
          aria-label="Dataset layout"
        >
          <ToggleGroupItem value="grid" aria-label="Grid">
            <LayoutGridIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List">
            <ListIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="table" aria-label="Table">
            <TableIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      {layout === "grid" ? (
        <div className="grid grid-cols-3 gap-2">
          {frames.map((frame) => (
            <div key={frame.name} className="flex flex-col gap-1">
              <img
                src={frameSrc(frame.scene)}
                alt=""
                loading="lazy"
                className={`aspect-video w-full rounded-md object-cover ${edge}`}
              />
              <span className="truncate tabular-nums">{frame.name}</span>
            </div>
          ))}
        </div>
      ) : null}
      {layout === "list" ? (
        <ul className="flex flex-col gap-2">
          {frames.map((frame) => (
            <li key={frame.name} className="flex items-center gap-3">
              <img
                src={frameSrc(frame.scene)}
                alt=""
                loading="lazy"
                className={`h-8 w-14 shrink-0 rounded-md object-cover ${edge}`}
              />
              <span className="flex-1 tabular-nums">{frame.name}</span>
              <span className="text-muted-foreground tabular-nums">{frame.boxes} boxes</span>
            </li>
          ))}
        </ul>
      ) : null}
      {layout === "table" ? (
        <div className="grid grid-cols-[1fr_auto_auto] gap-x-6 gap-y-1.5 tabular-nums">
          <span className="text-muted-foreground">Frame</span>
          <span className="text-muted-foreground">Boxes</span>
          <span className="text-muted-foreground">Size</span>
          {frames.map((frame) => (
            <div key={frame.name} className="contents">
              <span>{frame.name}</span>
              <span>{frame.boxes}</span>
              <span>{frame.size}</span>
            </div>
          ))}
        </div>
      ) : null}
      {layout === "" ? <p className="text-muted-foreground">No layout selected.</p> : null}
    </div>
  );
}
```

#### Multiple selection

`type="multiple"` takes an array in `value`, so any number of items can stay on. It suits layers
you can show together, such as boxes, masks and labels over a frame. Text next to each icon makes
the set readable without hovering.

Demo `examples/catalog/src/demos/toggle-group/multiple.tsx`:

```tsx
import { cn, ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { BoxIcon, ScanIcon, TagIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const detections = [
  { label: "pallet 0.94", box: { left: 26.9, top: 41.4, width: 13.1, height: 27.3 } },
  { label: "person 0.92", box: { left: 42.6, top: 45.6, width: 6.7, height: 29.3 } },
  { label: "pallet jack 0.89", box: { left: 57.2, top: 52.8, width: 15.5, height: 42.4 } },
];

/** `type="multiple"` keeps each segment independent, and its value is an array of the ones that are on. */
export default function Multiple() {
  const [layers, setLayers] = useState(["boxes", "labels"]);
  const has = (layer: string) => layers.includes(layer);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border p-2">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/dock-2.svg"
          alt="Camera frame of loading dock A with pallets, a pallet jack and a worker"
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        {detections.map(({ label, box }) => (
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
              has("boxes") ? "border-info" : "border-transparent",
              has("masks") && "bg-info/30",
            )}
          >
            {has("labels") ? (
              <span className="absolute -top-px left-0 -translate-y-full rounded-t-sm bg-info px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
                {label}
              </span>
            ) : null}
          </div>
        ))}
      </div>
      <ToggleGroup
        type="multiple"
        variant="outline"
        value={layers}
        onValueChange={setLayers}
        aria-label="Frame overlays"
        className="self-center"
      >
        <ToggleGroupItem value="boxes">
          <BoxIcon data-icon="inline-start" />
          Boxes
        </ToggleGroupItem>
        <ToggleGroupItem value="masks">
          <ScanIcon data-icon="inline-start" />
          Masks
        </ToggleGroupItem>
        <ToggleGroupItem value="labels">
          <TagIcon data-icon="inline-start" />
          Labels
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
```

#### Welded segments

`spacing={0}` removes the gap and welds the segments into one control, sharing borders. The first
and last item take the group's corner radius. This is the shape for a short range picker, and the
selection drives something else, so it is controlled here.

Demo `examples/catalog/src/demos/toggle-group/welded.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { useState } from "react";

const latency = {
  "1h": { p95: 38, bars: [34, 36, 35, 38, 37, 36, 38, 35] },
  "24h": { p95: 41, bars: [36, 39, 41, 40, 44, 41, 38, 40] },
  "7d": { p95: 44, bars: [40, 43, 45, 42, 46, 44, 47, 43] },
  "30d": { p95: 47, bars: [42, 45, 49, 46, 44, 50, 48, 47] },
} as const;
type Range = keyof typeof latency;

/** `spacing={0}` welds the segments into one control with shared borders; the ends take the group's radius. */
export default function Welded() {
  const [range, setRange] = useState<Range>("24h");
  const { p95, bars } = latency[range];

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">Inference latency</span>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          value={range}
          onValueChange={(next) => {
            if (next) setRange(next as Range);
          }}
          aria-label="Metric range"
        >
          {(Object.keys(latency) as Range[]).map((value) => (
            <ToggleGroupItem key={value} value={value}>
              {value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="flex items-end justify-between gap-6">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-2xl font-medium">{p95} ms</span>
          <span className="text-muted-foreground">p95, last {range}</span>
        </div>
        <div className="flex h-10 items-end gap-1" aria-hidden>
          {bars.map((value, index) => (
            <div
              key={index}
              className="w-1.5 rounded-sm bg-muted-foreground/40 transition-[height]"
              style={{ height: `${(value / 52) * 100}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
```

#### Sizes

`size` and `variant` are set once on the group and every item inherits them, so you cannot end up
with mismatched segments. The sizes match `Toggle`: `sm`, `default` and `lg`.

Demo `examples/catalog/src/demos/toggle-group/sizes.tsx`:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";

/** Set `size` once on the group; every item inherits it, so the segments always match. */
export default function Sizes() {
  return (
    <div className="grid w-fit grid-cols-[4rem_auto] items-center gap-x-8 gap-y-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="contents">
          <span className="text-muted-foreground">{size}</span>
          <ToggleGroup
            type="single"
            variant="outline"
            size={size}
            defaultValue="fp16"
            aria-label={`Precision, ${size}`}
          >
            <ToggleGroupItem value="fp32">FP32</ToggleGroupItem>
            <ToggleGroupItem value="fp16">FP16</ToggleGroupItem>
            <ToggleGroupItem value="int8">INT8</ToggleGroupItem>
          </ToggleGroup>
        </div>
      ))}
    </div>
  );
}
```

#### Vertical

`orientation="vertical"` stacks the items, stretches them to one width and turns the arrow keys
to the column's axis: up and down move between items. Use it for a tool rail along the edge of a
canvas or a map. Give the group a width to set the rail's thickness.

Demo `examples/catalog/src/demos/toggle-group/vertical.tsx`:

```tsx
import { Badge, cn, ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { HandIcon, MousePointer2Icon, RulerIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const hints: Record<string, string> = {
  select: "Click a dock to inspect it",
  pan: "Drag to move the map",
  measure: "Click two points to measure",
};

/** `orientation="vertical"` stacks the segments into a slim tool rail, stretched to one width. */
export default function Vertical() {
  const [tool, setTool] = useState("select");

  return (
    <div className="w-full max-w-sm rounded-xl border p-2">
      <div
        className={cn(
          "relative aspect-video overflow-hidden rounded-lg bg-muted",
          tool === "select" && "cursor-default",
          tool === "pan" && "cursor-grab",
          tool === "measure" && "cursor-crosshair",
        )}
      >
        <img
          src="/assets/frames/yard.svg"
          alt="Overhead view of the truck yard with trailers backed into dock doors D01 to D12"
          className={cn(
            "size-full origin-left object-cover outline outline-1 -outline-offset-1 outline-black/10 transition-transform duration-300 dark:outline-white/10",
            tool === "pan" && "scale-125",
          )}
        />
        {tool === "select" ? (
          <div className="absolute top-[20.6%] left-[53%] h-[36.7%] w-[4.1%] rounded-sm border-2 border-info">
            <span className="absolute -top-px left-0 -translate-y-full rounded-t-sm bg-info px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
              D05 · trailer
            </span>
          </div>
        ) : null}
        {tool === "measure" ? (
          <>
            <svg viewBox="0 0 160 90" className="absolute inset-0 size-full" aria-hidden>
              <line
                x1="11.3"
                y1="62"
                x2="24.1"
                y2="62"
                strokeWidth={1.5}
                strokeDasharray="3 2"
                className="stroke-info"
              />
              <circle cx="11.3" cy="62" r="1.5" className="fill-info" />
              <circle cx="24.1" cy="62" r="1.5" className="fill-info" />
            </svg>
            <span className="absolute top-[71%] left-[10%] rounded-xs bg-info px-1 text-[0.625rem] text-background tabular-nums">
              4.2 m
            </span>
          </>
        ) : null}
        <ToggleGroup
          type="single"
          orientation="vertical"
          value={tool}
          onValueChange={(next) => {
            if (next) setTool(next);
          }}
          aria-label="Map tool"
          className="absolute top-2 left-2 w-9 rounded-lg border bg-background p-0.5 shadow-xs"
        >
          <ToggleGroupItem value="select" aria-label="Select">
            <MousePointer2Icon />
          </ToggleGroupItem>
          <ToggleGroupItem value="pan" aria-label="Pan">
            <HandIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="measure" aria-label="Measure">
            <RulerIcon />
          </ToggleGroupItem>
        </ToggleGroup>
        <Badge variant="secondary" className="absolute bottom-2 left-2">
          Querétaro Hub · {hints[tool]}
        </Badge>
      </div>
    </div>
  );
}
```

### Guidelines

**Do**

- Set `variant` and `size` on the group, not on each item.
- Name the group with `aria-label`, and each icon-only item with its own.
- Choose `type="single"` for exclusive options and `type="multiple"` for independent ones.
- Keep it to a handful of items that fit on one line.

**Don't**

- Don't use it to switch between panels of content; that is `Tabs`.
- Don't use `type="single"` as a form field where an empty value is invalid; use a `RadioGroup`.
- Don't mix text and icon-only items in one group.
- Don't rely on the pressed fill alone when the labels are icons the reader may not know.

### Accessibility

In `type="single"` the group is a `radiogroup` and each item a `radio` with `aria-checked`. In
`type="multiple"` the group is a `toolbar` and each item a button with `aria-pressed`. Either way the
group is one tab stop with roving focus, so the arrow keys along its `orientation` move between
items.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves focus into and out of the group as one stop. |
| ArrowLeft / ArrowRight | Moves focus between items in a horizontal group. |
| ArrowUp / ArrowDown | Moves focus between items in a vertical group. |
| Home / End | Moves focus to the first or last item. |
| Enter / Space | Toggles the focused item. |

## Related

- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
- [ButtonGroup](button-group.md): Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.
