# Tabs

> Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants } from "@robomous/ui-core";
```

- **Category:** Navigation
- **Built on:** Radix Tabs
- **Source:** `src/components/tabs.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Panels share one region and the reader looks at one at a time, such as the Metrics and Logs sections of a page.

## When not to use

For stacked sections that can be open together, use Accordion. For a set of options rather than panels, use ToggleGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Tabs` | `tabs` | — |
| `TabsList` | `tabs-list` | — |
| `TabsTrigger` | `tabs-trigger` | — |
| `TabsContent` | `tabs-content` | — |

Also exported: `tabsListVariants`.

## API

### Tabs

Accepts everything `React.ComponentProps<typeof TabsPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | How the list and its panels are laid out. Radix also announces it as `aria-orientation` on the list and uses it to pick the keys: ArrowLeft and ArrowRight when horizontal, ArrowUp and ArrowDown when vertical. |
| `className` | `string` | — | — |

### TabsList

Accepts everything `React.ComponentProps<typeof TabsPrimitive.List>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "line"` | `"default"` | — |
| `className` | `string` | — | — |

### TabsTrigger

Accepts everything `React.ComponentProps<typeof TabsPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TabsContent

Accepts everything `React.ComponentProps<typeof TabsPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

- `TabsList` `variant`: `default` (default), `line`

## State

- `Tabs`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Tabs`
- **`asChild`:** `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`

## Guide

Demo `examples/catalog/src/demos/tabs/overview.tsx`:

```tsx
import { Badge, Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

const versions = [
  { name: "v3.2", note: "epoch 38 · 12 days ago", status: "Production" },
  { name: "v3.1", note: "epoch 35 · Oct 2, 09:15", status: "Archived" },
  { name: "v3.0", note: "epoch 40 · Sep 11, 16:48", status: "Archived" },
];

/** A model page: one underlined row switches between the sections that share the region below it. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-lg border p-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">detector-v3.2</span>
        <Badge variant="success">Production</Badge>
      </div>
      <Tabs defaultValue="evaluation">
        <TabsList variant="line" aria-label="Model sections" className="w-full">
          <TabsTrigger value="evaluation">Evaluation</TabsTrigger>
          <TabsTrigger value="versions">Versions</TabsTrigger>
          <TabsTrigger value="deployments">
            Deployments
            <Badge variant="quiet" className="tabular-nums">
              4
            </Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="evaluation" className="pt-3">
          <dl className="grid grid-cols-3 gap-3 tabular-nums">
            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">mAP@50</dt>
              <dd className="text-sm font-medium">0.912</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Recall</dt>
              <dd className="text-sm font-medium">0.884</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-muted-foreground">Frames</dt>
              <dd className="text-sm font-medium">8,240</dd>
            </div>
          </dl>
        </TabsContent>
        <TabsContent value="versions" className="pt-3">
          <ul className="flex flex-col gap-2">
            {versions.map((version) => (
              <li key={version.name} className="flex items-center justify-between gap-3">
                <span className="font-medium">{version.name}</span>
                <span className="text-muted-foreground tabular-nums">{version.note}</span>
                <Badge variant={version.status === "Production" ? "success" : "quiet"}>
                  {version.status}
                </Badge>
              </li>
            ))}
          </ul>
        </TabsContent>
        <TabsContent value="deployments" className="pt-3">
          <ul className="flex flex-col gap-2">
            {["Monterrey DC-2", "Guadalajara DC-1", "Laredo Cross-dock", "Querétaro Hub"].map(
              (site, index) => (
                <li key={site} className="flex items-center justify-between gap-3">
                  <span className="font-medium">{site}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {index < 2 ? "Full traffic" : "Canary · 10%"}
                  </span>
                </li>
              ),
            )}
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

### Usage

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

export function DatasetSections() {
  return (
    <Tabs defaultValue="schema">
      <TabsList aria-label="Dataset sections">
        <TabsTrigger value="schema">Schema</TabsTrigger>
        <TabsTrigger value="batches">Batches</TabsTrigger>
      </TabsList>
      <TabsContent value="schema">
        Six classes: person, forklift, pallet, box, cone, vehicle.
      </TabsContent>
      <TabsContent value="batches">148 batches, 1.2M frames in total.</TabsContent>
    </Tabs>
  );
}
```

> **Note: Name the list, match the values**
>
> `TabsList` has no visible label, so give it an `aria-label` describing what it switches between.
> Each `TabsTrigger` is paired with its panel by `value`, so a trigger whose value has no matching
> `TabsContent` selects an empty region.

### Composition

```text
Tabs
├─ TabsList
│  └─ TabsTrigger
└─ TabsContent
```

### Examples

#### Variants

`default` raises the active trigger on a muted track: it reads as a segmented control and suits
a short set in a card or a toolbar. `line` clears the track and underlines the active trigger,
which is the quieter choice for the main sections of a page.

Demo `examples/catalog/src/demos/tabs/variants.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `default` raises the active trigger on a muted track; `line` clears the track and underlines it instead. */
export default function Variants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <span className="text-muted-foreground">default</span>
        <Tabs defaultValue="metrics">
          <TabsList aria-label="Training run sections">
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="checkpoints">Checkpoints</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>
          <TabsContent value="metrics" className="pt-1 text-muted-foreground tabular-nums">
            run-0419: mAP@50 0.912 at epoch 38, validation loss 0.241.
          </TabsContent>
          <TabsContent value="checkpoints" className="pt-1 text-muted-foreground tabular-nums">
            7 checkpoints saved, the latest at epoch 35.
          </TabsContent>
          <TabsContent value="logs" className="pt-1 text-muted-foreground">
            Streaming from gpu-node-03.
          </TabsContent>
        </Tabs>
      </div>
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <span className="text-muted-foreground">line</span>
        <Tabs defaultValue="general">
          <TabsList variant="line" aria-label="Workspace settings" className="w-full">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="api-keys">API keys</TabsTrigger>
          </TabsList>
          <TabsContent value="general" className="pt-2 text-muted-foreground">
            Workspace name, region and default export format.
          </TabsContent>
          <TabsContent value="members" className="pt-2 text-muted-foreground tabular-nums">
            14 members across four roles.
          </TabsContent>
          <TabsContent value="api-keys" className="pt-2 text-muted-foreground tabular-nums">
            3 active keys, 1 expires in 6 days.
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
```

#### With icons

An icon with `data-icon="inline-start"` leads the label and the trigger trims its padding on that
side. Use it when the sections are kinds of view and a glyph speeds up scanning; keep the words,
since the icons alone are rarely enough.

Demo `examples/catalog/src/demos/tabs/with-icons.tsx`:

```tsx
import { Badge, Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";
import { ImageIcon, ScanIcon, VideoIcon } from "@robomous/ui-core/icons";

const edge = "outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10";

/** An icon with `data-icon="inline-start"` leads a label and trims the padding on its side. */
export default function WithIcons() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl border p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">cam-a12 · Aisle 14</span>
          <span className="text-muted-foreground tabular-nums">frame-0417 · Oct 28, 14:32</span>
        </div>
        <Badge variant="success">Online</Badge>
      </div>
      <Tabs defaultValue="frame">
        <TabsList aria-label="Frame views">
          <TabsTrigger value="frame">
            <ImageIcon data-icon="inline-start" />
            Frame
          </TabsTrigger>
          <TabsTrigger value="annotations">
            <ScanIcon data-icon="inline-start" />
            Annotations
          </TabsTrigger>
          <TabsTrigger value="stream">
            <VideoIcon data-icon="inline-start" />
            Stream
          </TabsTrigger>
        </TabsList>
        <TabsContent value="frame" className="pt-2">
          <img
            src="/assets/frames/aisle.svg"
            alt="Raw camera frame of a racking aisle with a forklift and a worker in a yellow vest"
            className={`aspect-video w-full rounded-lg object-cover ${edge}`}
          />
        </TabsContent>
        <TabsContent value="annotations" className="pt-2">
          <div className="relative aspect-video overflow-hidden rounded-lg">
            <img
              src="/assets/frames/aisle.svg"
              alt="The same frame with the forklift and the worker boxed"
              className={`size-full object-cover ${edge}`}
            />
            <div className="absolute top-[36.2%] left-[51%] h-[15.1%] w-[4.2%] rounded-sm border-2 border-info">
              <span className="absolute -top-px left-0 -translate-y-full rounded-t-sm bg-info px-1 text-[0.625rem] text-background tabular-nums whitespace-nowrap">
                forklift 0.94
              </span>
            </div>
            <div className="absolute top-[40%] left-[56.5%] h-[17.2%] w-[3.9%] rounded-sm border-2 border-success">
              <span className="absolute -bottom-px left-0 translate-y-full rounded-b-sm bg-success px-1 text-[0.625rem] text-background tabular-nums whitespace-nowrap">
                person 0.88
              </span>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="stream" className="pt-2">
          <div className="relative aspect-video overflow-hidden rounded-lg">
            <img
              src="/assets/frames/aisle-2.svg"
              alt="Live view of the aisle with two workers close to the camera"
              className={`size-full object-cover ${edge}`}
            />
            <Badge variant="secondary" className="absolute bottom-2 left-2 tabular-nums">
              1080p · 30 fps · 180 ms
            </Badge>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

#### Vertical

`orientation="vertical"` places `TabsList` beside its panels. The triggers fill the list's width
and left-align their labels, and the `line` underline moves to the trailing edge. The list is
announced as vertical and answers to ArrowUp and ArrowDown instead of ArrowLeft and ArrowRight. It
suits a settings page with a few sections and a lot of room.

Demo `examples/catalog/src/demos/tabs/vertical.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@robomous/ui-core";

/** `orientation="vertical"` puts the list beside its panels; triggers fill the list's width and align left. */
export default function Vertical() {
  return (
    <div className="w-full max-w-md rounded-lg border p-4">
      <Tabs defaultValue="telemetry" orientation="vertical" className="gap-6">
        <TabsList aria-label="Robot sections" className="w-32 shrink-0">
          <TabsTrigger value="telemetry">Telemetry</TabsTrigger>
          <TabsTrigger value="missions">Missions</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
        </TabsList>
        <TabsContent value="telemetry" className="flex items-start gap-3">
          <img
            src="/assets/robots/atlas.svg"
            alt=""
            className="size-12 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
          <div className="flex flex-col gap-1">
            <span className="font-medium">rb-07 Atlas</span>
            <span className="text-muted-foreground tabular-nums">
              Reports every 2 seconds. Battery 82%, no faults.
            </span>
          </div>
        </TabsContent>
        <TabsContent value="missions" className="flex flex-col gap-1">
          <span className="font-medium">Next mission</span>
          <span className="text-muted-foreground tabular-nums">Aisle 14 sweep at 06:30.</span>
        </TabsContent>
        <TabsContent value="maintenance" className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="font-medium">Firmware 2.4.1</span>
            <Badge variant="success">Up to date</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Avatar size="sm">
              <AvatarImage src="/assets/people/tom-becker.svg" alt="" />
              <AvatarFallback>TB</AvatarFallback>
            </Avatar>
            <span className="text-muted-foreground">Service window Friday with Tom Becker.</span>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

#### Controlled

Pass `value` and `onValueChange` when something outside the list has to move the selection, such as
a Continue button in a multi-step form. The tabs stay clickable, so a reader can still jump back.

Demo `examples/catalog/src/demos/tabs/controlled.tsx`:

```tsx
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";
import { ArrowRightIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const steps = ["data", "model", "review"];
const frames = ["dock", "dock-2", "floor"];

/** `value` and `onValueChange` let something outside the list, here a button, move the selection. */
export default function Controlled() {
  const [step, setStep] = useState("data");

  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">New training run</span>
        <span className="text-muted-foreground tabular-nums">
          Step {steps.indexOf(step) + 1} of {steps.length}
        </span>
      </div>
      <Tabs value={step} onValueChange={setStep}>
        <TabsList aria-label="New training run">
          <TabsTrigger value="data">Data</TabsTrigger>
          <TabsTrigger value="model">Model</TabsTrigger>
          <TabsTrigger value="review">Review</TabsTrigger>
        </TabsList>
        <TabsContent value="data" className="flex min-h-24 flex-col items-start gap-3 pt-2">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {frames.map((frame) => (
                <img
                  key={frame}
                  src={`/assets/frames/${frame}.svg`}
                  alt=""
                  loading="lazy"
                  className="size-8 rounded-md object-cover ring-2 ring-background"
                />
              ))}
            </div>
            <p className="text-muted-foreground tabular-nums">
              pallet-detection, 18,204 frames across 41 batches.
            </p>
          </div>
          <Button size="sm" onClick={() => setStep("model")}>
            Continue to model
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </TabsContent>
        <TabsContent value="model" className="flex min-h-24 flex-col items-start gap-3 pt-2">
          <p className="text-muted-foreground tabular-nums">
            Fine-tune detector-v3.2 for 40 epochs on one GPU.
          </p>
          <Button size="sm" onClick={() => setStep("review")}>
            Continue to review
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </TabsContent>
        <TabsContent value="review" className="flex min-h-24 flex-col items-start gap-3 pt-2">
          <p className="text-muted-foreground tabular-nums">Estimated 3 h 20 min on gpu-node-03.</p>
          <Button size="sm">Start run</Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

#### Manual activation

By default a trigger activates the moment it receives focus, so arrowing across the row shows
every panel in turn. When a panel is costly to render or load, set `activationMode="manual"`: the
arrow keys then only move focus, and Enter or Space opens the panel.

Demo `examples/catalog/src/demos/tabs/manual.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

const failures = [
  { src: "/assets/frames/dock.svg", frame: "frame-2210" },
  { src: "/assets/frames/dock-2.svg", frame: "frame-4875" },
  { src: "/assets/frames/aisle-night.svg", frame: "frame-7302" },
];

/** `activationMode="manual"` makes the arrow keys only move focus; Enter or Space opens the panel. */
export default function Manual() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border p-4">
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">Evaluation report · run-0419</span>
        <span className="text-muted-foreground">
          Arrow keys move focus; Enter or Space opens a panel.
        </span>
      </div>
      <Tabs defaultValue="summary" activationMode="manual">
        <TabsList aria-label="Evaluation report">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="confusion">Confusion matrix</TabsTrigger>
          <TabsTrigger value="errors">Failure cases</TabsTrigger>
        </TabsList>
        <TabsContent value="summary" className="pt-2 text-muted-foreground tabular-nums">
          Six classes, 8,240 validation frames, mAP@50 0.912.
        </TabsContent>
        <TabsContent value="confusion" className="pt-2 text-muted-foreground tabular-nums">
          Rendered on demand: forklift and vehicle are confused 4.1% of the time.
        </TabsContent>
        <TabsContent value="errors" className="flex flex-col gap-2 pt-2">
          <span className="text-muted-foreground tabular-nums">
            Loaded on demand: 312 frames where the model missed a pallet.
          </span>
          <div className="grid grid-cols-3 gap-2">
            {failures.map(({ src, frame }) => (
              <div key={frame} className="flex flex-col gap-1">
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="aspect-video w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                />
                <span className="text-muted-foreground tabular-nums">{frame}</span>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

#### Disabled

A `disabled` trigger stays in the row, dimmed and unselectable, so the set of sections doesn't
shift under the reader. Use it for a section that exists but is not available yet.

Demo `examples/catalog/src/demos/tabs/disabled.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `disabled` on a single `TabsTrigger` dims it and blocks selection without removing it from the row. */
export default function Disabled() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border p-4">
      <div className="flex items-center gap-3">
        <img
          src="/assets/frames/aisle.svg"
          alt=""
          loading="lazy"
          className="size-10 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">shelf-inspection-2026</span>
          <span className="text-muted-foreground">
            Exports unlock after the first batch is approved.
          </span>
        </div>
      </div>
      <Tabs defaultValue="schema">
        <TabsList aria-label="Dataset sections">
          <TabsTrigger value="schema">Schema</TabsTrigger>
          <TabsTrigger value="batches">Batches</TabsTrigger>
          <TabsTrigger value="exports" disabled>
            Exports
          </TabsTrigger>
        </TabsList>
        <TabsContent value="schema" className="pt-2 text-muted-foreground">
          Five classes: pallet, forklift, person, box, damaged-box.
        </TabsContent>
        <TabsContent value="batches" className="pt-2 text-muted-foreground tabular-nums">
          4 batches in review, 12,480 frames total.
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

### Guidelines

**Do**

- Keep labels short nouns that name the section, such as Metrics or Logs.
- Show three to six tabs in a row, and keep their order stable.
- Use `variant="line"` for a page's main sections and `default` for a compact switch inside a card.
- Give `TabsList` an `aria-label`.

**Don't**

- Don't use tabs for steps that must happen in order; show progress instead.
- Don't put actions in a tab label; a tab shows content, it does not run anything.
- Don't nest tabs inside tabs.
- Don't hide content a reader needs to compare; panels show one at a time.

### Accessibility

Radix Tabs gives the list `role="tablist"`, each trigger `role="tab"` with `aria-selected`, and each
panel `role="tabpanel"` linked back to its trigger. `orientation` reaches the list as
`aria-orientation`, so a vertical list is announced as one. The list is one tab stop with roving
focus, and the active panel is the next stop after it.

| Key | Action |
| --- | --- |
| Tab | Moves focus into the list on the active trigger, then on to its panel. |
| ArrowLeft / ArrowRight | Moves focus between triggers in a horizontal list, and selects them unless activation is manual. |
| ArrowUp / ArrowDown | Does the same in a vertical list. Each pair is ignored in the other orientation. |
| Home / End | Moves focus to the first or last trigger. |
| Enter / Space | Selects the focused trigger when activation is manual. |

## Related

- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
- [Accordion](accordion.md): A stack of headings that each disclose a region. The arrows, Home and End move between them; `type` decides whether one or many stay open.
- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
- [Breadcrumb](breadcrumb.md): A trail of links ending in the page you're on. The last crumb is a `BreadcrumbPage`, not a link, and the separators between crumbs are decorative.
