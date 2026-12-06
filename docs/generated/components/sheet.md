# Sheet

> A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.

```tsx
import {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix Dialog
- **Source:** `src/components/sheet.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Work needs more room than a dialog, such as details about a row the reader can still see behind it, in a panel from the edge of the screen.

## When not to use

For a short yes or no question, use Dialog. For a touch-first panel from the bottom that is dragged shut, use Drawer.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Sheet` | `sheet` | — |
| `SheetTrigger` | `sheet-trigger` | — |
| `SheetClose` | `sheet-close` | — |
| `SheetContent` | `sheet-content`, `sheet-close` | — |
| `SheetHeader` | `sheet-header` | — |
| `SheetFooter` | `sheet-footer` | — |
| `SheetTitle` | `sheet-title` | — |
| `SheetDescription` | `sheet-description` | — |

## API

### Sheet

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Root>` does, plus:

No props of its own.

### SheetTrigger

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SheetClose

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Close>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SheetContent

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"right"` | — |
| `showCloseButton` | `boolean` | `true` | — |
| `className` | `string` | — | — |

### SheetHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SheetFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SheetTitle

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Title>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SheetDescription

Accepts everything `React.ComponentProps<typeof SheetPrimitive.Description>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `Sheet`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Dialog`
- **Composes:** `Button`
- **`asChild`:** `SheetTrigger`, `SheetClose`, `SheetContent`, `SheetTitle`, `SheetDescription`

## Guide

Demo `examples/catalog/src/demos/sheet/overview.tsx`:

```tsx
import {
  Badge,
  Button,
  Progress,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@robomous/ui-core";
import { useState } from "react";

const robots = [
  {
    id: "rb-07",
    image: "/assets/robots/atlas.svg",
    name: "Atlas",
    kind: "AMR",
    status: "On mission",
    tone: "success",
    battery: 82,
    zone: "Aisle 14",
    firmware: "4.2.1",
    missions: 17,
    uptime: "99.2%",
    still: "aisle",
    view: "Aisle 14: racking with cartons on pallets, a forklift and a worker in a yellow vest",
  },
  {
    id: "rb-12",
    image: "/assets/robots/kestrel.svg",
    name: "Kestrel",
    kind: "Tugger",
    status: "Charging",
    tone: "info",
    battery: 34,
    zone: "Dock B",
    firmware: "4.2.1",
    missions: 9,
    uptime: "97.8%",
    still: "dock-2",
    view: "Dock B: roll-up doors, a pallet jack and a worker",
  },
  {
    id: "rb-19",
    image: "/assets/robots/orca.svg",
    name: "Orca",
    kind: "Pallet mover",
    status: "Needs attention",
    tone: "warning",
    battery: 9,
    zone: "Charging bay",
    firmware: "4.1.8",
    missions: 3,
    uptime: "91.4%",
    still: "floor",
    view: "The charging bay seen from above, with a yellow forklift in the travel lane",
  },
] as const;

/** A list row opens a detail sheet: the reader keeps the fleet in view and loses nothing by closing it. */
export default function Overview() {
  const [open, setOpen] = useState(false);
  const [robot, setRobot] = useState<(typeof robots)[number]>(robots[0]);

  return (
    <div className="w-full max-w-md">
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">
        {robots.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted/60"
              onClick={() => {
                setRobot(r);
                setOpen(true);
              }}
            >
              <img
                src={r.image}
                alt=""
                className="size-10 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium">
                  <span className="font-mono">{r.id}</span> {r.name}
                </span>
                <span className="truncate text-muted-foreground">
                  {r.zone} · <span className="tabular-nums">{r.battery}%</span> battery
                </span>
              </span>
              <Badge variant={r.tone}>{r.status}</Badge>
            </button>
          </li>
        ))}
      </ul>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2.5">
              <img
                src={robot.image}
                alt=""
                className="size-8 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
              <span>
                <span className="font-mono">{robot.id}</span> {robot.name}
              </span>
            </SheetTitle>
            <SheetDescription>
              {robot.kind} · Monterrey DC-2 · {robot.status.toLowerCase()}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-5 px-6">
            <img
              src={`/assets/frames/${robot.still}.svg`}
              alt={`Latest camera frame near ${robot.name}. ${robot.view}`}
              className="aspect-[2/1] w-full rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Battery</span>
                <span className="font-medium tabular-nums">{robot.battery}%</span>
              </div>
              <Progress value={robot.battery} aria-label="Battery" />
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {[
                ["Zone", robot.zone],
                ["Firmware", robot.firmware],
                ["Missions today", String(robot.missions)],
                ["Uptime, 30 days", robot.uptime],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <SheetFooter className="flex-row justify-end border-t">
            <SheetClose asChild>
              <Button variant="outline">Close</Button>
            </SheetClose>
            <Button>Return to dock</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
```

### Usage

```tsx
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";

export function RunFilters() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Filters</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the training runs shown.</SheetDescription>
        </SheetHeader>
        <SheetFooter className="flex-row justify-end border-t">
          <SheetClose asChild>
            <Button>Apply</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
```

> **Note: The body has no padding of its own**
>
> `SheetHeader` and `SheetFooter` carry `p-6`, but whatever you put between them does not. Give
> your body `px-6` so it lines up with the header, and `flex-1 overflow-y-auto` if it can grow.

### Composition

```text
Sheet
├─ SheetTrigger
└─ SheetContent               portals itself with its overlay; side="right" by default
   ├─ SheetHeader
   │  ├─ SheetTitle
   │  └─ SheetDescription
   ├─ …your body
   ├─ SheetFooter
   │  └─ SheetClose
   └─ (corner close button)   showCloseButton, on by default
```

### Examples

#### Sides

`side` picks the edge the panel slides from. `top` and `bottom` span the full width and size to
their content; `left` and `right` run the full height at three quarters of the viewport, capped at
`sm:max-w-sm`. Right suits details about something in view, left suits navigation, the others
suit short, transient input.

Demo `examples/catalog/src/demos/sheet/sides.tsx`:

```tsx
import {
  Badge,
  Button,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  cn,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";
import type { ReactNode } from "react";

const frames = ["aisle", "dock", "conveyor"];

const sites = [
  { name: "Monterrey DC-2", robots: "14 robots online", active: true },
  { name: "Guadalajara DC-1", robots: "6 robots online", active: false },
  { name: "Laredo Cross-dock", robots: "9 robots online", active: false },
  { name: "Querétaro Hub", robots: "3 robots online", active: false },
];

const sides: Record<
  "top" | "right" | "bottom" | "left",
  { title: ReactNode; description: ReactNode; body: ReactNode }
> = {
  top: {
    title: "Search frames",
    description: "Find a frame by name or camera.",
    body: (
      <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-6 pb-6">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search frames"
            placeholder="frame-0184 or cam-a12"
            className="pl-8 font-mono"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["cam-b07", "cam-a12", "cam-c03", "forklift"].map((tag) => (
            <Badge key={tag} variant="quiet" className="font-mono">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    ),
  },
  right: {
    title: (
      <span className="flex items-center gap-2.5">
        <img
          src="/assets/robots/atlas.svg"
          alt=""
          className="size-8 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        rb-07 Atlas
      </span>
    ),
    description: "Monterrey DC-2, last seen 12 s ago.",
    body: (
      <div className="flex flex-col gap-5 px-6">
        <img
          src="/assets/frames/aisle.svg"
          alt="Latest camera frame of Aisle 14, where Atlas is working"
          className="aspect-[2/1] w-full rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          {[
            ["Battery", "82%"],
            ["Zone", "Aisle 14"],
            ["Firmware", "4.2.1"],
            ["Missions today", "17"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    ),
  },
  bottom: {
    title: "Quick actions",
    description: "For the 3 frames you selected.",
    body: (
      <div className="mx-auto flex w-full max-w-sm flex-col gap-3 px-6 pb-6">
        <div className="grid grid-cols-3 gap-2">
          {frames.map((still) => (
            <img
              key={still}
              src={`/assets/frames/${still}.svg`}
              alt=""
              className="aspect-[3/2] w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
          ))}
        </div>
        <Button variant="outline">Send to review</Button>
        <Button variant="outline">Add to batch-0043</Button>
      </div>
    ),
  },
  left: {
    title: "Sites",
    description: "Switch to another site.",
    body: (
      <ul className="flex flex-col gap-1 px-3">
        {sites.map((site) => (
          <li key={site.name}>
            <a
              href="#"
              aria-current={site.active ? "page" : undefined}
              className={cn(
                "flex flex-col gap-0.5 rounded-md px-3 py-2 transition-colors hover:bg-muted",
                site.active && "bg-muted",
              )}
            >
              <span className="text-sm font-medium">{site.name}</span>
              <span className="text-muted-foreground tabular-nums">{site.robots}</span>
            </a>
          </li>
        ))}
      </ul>
    ),
  },
};

const placement: Record<keyof typeof sides, string> = {
  top: "col-start-2 row-start-1",
  left: "col-start-1 row-start-2",
  right: "col-start-3 row-start-2",
  bottom: "col-start-2 row-start-3",
};

/** `side` picks the edge the panel slides from; right is the default. */
export default function Sides() {
  return (
    <div className="relative isolate w-full max-w-sm overflow-hidden rounded-xl border">
      <img
        src="/assets/frames/yard.svg"
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-background/60 backdrop-blur-[1px]" />
      <div className="grid h-52 grid-cols-[auto_1fr_auto] grid-rows-[auto_1fr_auto] place-items-center gap-2 p-3">
        <span className="col-start-2 row-start-2 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm">
          Fleet overview
        </span>
        {(Object.keys(sides) as (keyof typeof sides)[]).map((side) => (
          <Sheet key={side}>
            <SheetTrigger asChild>
              <Button variant="secondary" size="sm" className={`${placement[side]} capitalize`}>
                {side}
              </Button>
            </SheetTrigger>
            <SheetContent side={side}>
              <SheetHeader>
                <SheetTitle>{sides[side].title}</SheetTitle>
                <SheetDescription>{sides[side].description}</SheetDescription>
              </SheetHeader>
              {sides[side].body}
            </SheetContent>
          </Sheet>
        ))}
      </div>
    </div>
  );
}
```

#### Filters

Use a sheet for a form that is too big for a popover but should leave the page in view behind it.
`SheetClose` on Apply dismisses it, while Reset leaves it open so the reader can start over.

Demo `examples/catalog/src/demos/sheet/filters.tsx`:

```tsx
import {
  Badge,
  Button,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Slider,
  ToggleGroup,
  ToggleGroupItem,
} from "@robomous/ui-core";
import { ListFilterIcon } from "@robomous/ui-core/icons";

const runs = [
  { id: "run-0419", model: "detector-v3.2", map: "0.71", status: "Running", tone: "info" },
  { id: "run-0412", model: "detector-v3.2", map: "0.69", status: "Finished", tone: "success" },
  { id: "run-0408", model: "segmenter-v1.4", map: "0.58", status: "Failed", tone: "destructive" },
] as const;

/** Header and footer frame the panel; the body between them is free-form, and Apply closes it. */
export default function Filters() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Training runs</span>
          <span className="text-muted-foreground tabular-nums">128 runs · 9 shown</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">
              <ListFilterIcon data-icon="inline-start" />
              Filters
              <Badge variant="quiet" className="tabular-nums">
                3
              </Badge>
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Narrow the training runs shown.</SheetDescription>
            </SheetHeader>
            <FieldGroup className="px-6">
              <Field>
                <FieldLabel>Status</FieldLabel>
                <ToggleGroup
                  type="multiple"
                  variant="outline"
                  defaultValue={["running"]}
                  aria-label="Status"
                >
                  <ToggleGroupItem value="running">Running</ToggleGroupItem>
                  <ToggleGroupItem value="finished">Finished</ToggleGroupItem>
                  <ToggleGroupItem value="failed">Failed</ToggleGroupItem>
                </ToggleGroup>
              </Field>
              <Field>
                <FieldLabel htmlFor="sheet-filters-model">Model</FieldLabel>
                <Select defaultValue="detector-v3.2">
                  <SelectTrigger id="sheet-filters-model" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All models</SelectItem>
                    <SelectItem value="detector-v3.2">detector-v3.2</SelectItem>
                    <SelectItem value="detector-v3.1">detector-v3.1</SelectItem>
                    <SelectItem value="segmenter-v1.4">segmenter-v1.4</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>GPU node</FieldLabel>
                <div className="flex flex-col gap-2">
                  {["gpu-a100-01", "gpu-a100-02", "gpu-l4-01"].map((name) => (
                    <Field key={name} orientation="horizontal">
                      <Checkbox
                        id={`sheet-filters-${name}`}
                        defaultChecked={name !== "gpu-l4-01"}
                      />
                      <FieldLabel
                        htmlFor={`sheet-filters-${name}`}
                        className="font-mono font-normal"
                      >
                        {name}
                      </FieldLabel>
                    </Field>
                  ))}
                </div>
              </Field>
              <Field>
                <FieldLabel>Minimum mAP</FieldLabel>
                <Slider aria-label="Minimum mAP" defaultValue={[60]} step={5} />
              </Field>
            </FieldGroup>
            <SheetFooter className="flex-row justify-end border-t">
              <Button variant="outline">Reset</Button>
              <SheetClose asChild>
                <Button>Apply</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
      <ul className="divide-y border-t">
        {runs.map((run) => (
          <li key={run.id} className="flex items-center gap-3 px-4 py-2">
            <span className="font-mono font-medium">{run.id}</span>
            <span className="flex-1 truncate text-muted-foreground">{run.model}</span>
            <span className="text-muted-foreground tabular-nums">mAP {run.map}</span>
            <Badge variant={run.tone} className="w-16">
              {run.status}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

#### Long content

The panel is a full-height flex column, so a body with `flex-1 overflow-y-auto` scrolls on its own
between a header and footer that stay put. Reach for it when the content is a log, a list or a
long form.

Demo `examples/catalog/src/demos/sheet/scrolling.tsx`:

```tsx
import {
  Badge,
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";
import { ScrollTextIcon } from "@robomous/ui-core/icons";

const epochs = Array.from({ length: 48 }, (_, index) => ({
  epoch: index + 1,
  loss: (1.84 / (1 + index * 0.28)).toFixed(3),
  map: (0.32 + 0.4 * (1 - Math.exp(-index / 12))).toFixed(2),
}));

/** The panel is a full-height flex column, so a `flex-1 overflow-y-auto` body scrolls between a fixed header and footer. */
export default function Scrolling() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl border bg-card p-3">
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span className="font-mono text-sm font-medium">run-0412</span>
            <Badge variant="success">Finished</Badge>
          </span>
          <span className="truncate text-muted-foreground">
            detector-v3.2 · pallet-detection · Oct 28, 14:32
          </span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              <ScrollTextIcon data-icon="inline-start" />
              View log
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>run-0412 log</SheetTitle>
              <SheetDescription>detector-v3.2 · one line per epoch.</SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto border-t px-6 py-2 font-mono text-xs tabular-nums">
              {epochs.map(({ epoch, loss, map }) => (
                <div key={epoch} className="flex justify-between border-b border-dashed py-1.5">
                  <span>epoch {String(epoch).padStart(2, "0")}</span>
                  <span className="text-muted-foreground">
                    loss {loss} · mAP {map}
                  </span>
                </div>
              ))}
            </div>
            <SheetFooter className="flex-row justify-end border-t">
              <SheetClose asChild>
                <Button variant="outline">Close</Button>
              </SheetClose>
              <Button>Download .log</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg bg-border text-center">
        {[
          ["Epochs", "48"],
          ["Final loss", "0.126"],
          ["mAP", "0.71"],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5 bg-muted px-3 py-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
```

#### Without the corner button

`showCloseButton={false}` removes the corner X when the footer already says how to leave, as in an
export with Cancel and Export. Escape and a click on the overlay still dismiss it.

Demo `examples/catalog/src/demos/sheet/no-close-button.tsx`:

```tsx
import {
  Button,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";
import { DownloadIcon } from "@robomous/ui-core/icons";

/** `showCloseButton={false}`: the footer's own buttons are the only way out besides Escape. */
export default function NoCloseButton() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card p-2.5 pr-3">
      <img
        src="/assets/frames/floor-2.svg"
        alt=""
        loading="lazy"
        className="size-14 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-mono text-sm font-medium">shelf-inspection-2026</span>
        <span className="text-muted-foreground tabular-nums">4,812 annotations · 11 batches</span>
      </div>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm">
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
        </SheetTrigger>
        <SheetContent showCloseButton={false}>
          <SheetHeader>
            <SheetTitle>Export dataset</SheetTitle>
            <SheetDescription>
              <span className="font-mono">shelf-inspection-2026</span> · 4,812 annotations across 11
              batches.
            </SheetDescription>
          </SheetHeader>
          <FieldGroup className="px-6">
            <Field>
              <FieldLabel htmlFor="sheet-export-format">Format</FieldLabel>
              <Select defaultValue="coco">
                <SelectTrigger id="sheet-export-format" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="coco">COCO JSON</SelectItem>
                  <SelectItem value="yolo">YOLO TXT</SelectItem>
                  <SelectItem value="voc">Pascal VOC</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="sheet-export-annotated" defaultChecked />
              <FieldLabel htmlFor="sheet-export-annotated" className="font-normal">
                Only annotated frames
              </FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="sheet-export-split" />
              <FieldLabel htmlFor="sheet-export-split" className="font-normal">
                Split into train and validation sets
              </FieldLabel>
            </Field>
          </FieldGroup>
          <SheetFooter className="flex-row justify-end border-t">
            <SheetClose asChild>
              <Button variant="outline">Cancel</Button>
            </SheetClose>
            <SheetClose asChild>
              <Button>Export</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
```

### Guidelines

**Do**

- Use `right` for details about a row or object the reader can still see behind it.
- Pair a scrolling body with a fixed `SheetFooter` so the primary action never scrolls away.
- Give every sheet a `SheetTitle`; it is the panel's accessible name.
- Close the sheet from the footer action when the work is done, with `SheetClose`.

**Don't**

- Don't use a sheet for a short yes/no question; that is a Dialog.
- Don't stack sheets or open a dialog from one for the same decision.
- Don't put the page's primary navigation in a `right` sheet; keep it on the left.
- Don't forget `px-6` on the body; unpadded content sits against the edge.

### Accessibility

It is a Radix Dialog underneath: `role="dialog"`, labelled by `SheetTitle` and described by
`SheetDescription`, with focus trapped inside and returned on close to whatever opened it: the
trigger, or the control that set `open` when there is no `SheetTrigger`.

| Key | Action |
| --- | --- |
| Enter / Space | Opens the sheet from its trigger. |
| Tab | Moves focus to the next control, wrapping at the end. |
| Shift+Tab | Moves focus to the previous control. |
| Escape | Closes the sheet and returns focus to whatever opened it. |

## Related

- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [Drawer](drawer.md): A panel that slides in and can be dragged shut, built on vaul rather than Radix. `direction` picks the edge it opens from, and only the bottom drawer gets a drag handle.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
