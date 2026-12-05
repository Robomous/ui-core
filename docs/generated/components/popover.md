# Popover

> A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.

```tsx
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix Popover
- **Source:** `src/components/popover.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader does a small, optional task in place, such as renaming something or changing one setting, without leaving the page.

## When not to use

For a decision that blocks the page, use Dialog. For a list of actions, use DropdownMenu. For a label or a hint, use Tooltip.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Popover` | `popover` | — |
| `PopoverAnchor` | `popover-anchor` | — |
| `PopoverContent` | `popover-content` | — |
| `PopoverDescription` | `popover-description` | — |
| `PopoverHeader` | `popover-header` | — |
| `PopoverTitle` | `popover-title` | — |
| `PopoverTrigger` | `popover-trigger` | — |

## API

### Popover

Accepts everything `React.ComponentProps<typeof PopoverPrimitive.Root>` does, plus:

No props of its own.

### PopoverAnchor

Accepts everything `React.ComponentProps<typeof PopoverPrimitive.Anchor>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### PopoverContent

Accepts everything `React.ComponentProps<typeof PopoverPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `"center" \| "start" \| "end"` | `"center"` | — |
| `sideOffset` | `number` | `4` | — |
| `className` | `string` | — | — |

### PopoverDescription

Accepts everything `React.ComponentProps<"p">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### PopoverHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### PopoverTitle

Accepts everything `React.ComponentProps<"h2">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### PopoverTrigger

Accepts everything `React.ComponentProps<typeof PopoverPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `Popover`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Popover`
- **`asChild`:** `PopoverAnchor`, `PopoverContent`, `PopoverTrigger`

## Guide

Demo `examples/catalog/src/demos/popover/overview.tsx`:

```tsx
import {
  Button,
  Label,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Slider,
  Switch,
} from "@robomous/ui-core";
import { SlidersHorizontalIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

// Position and size are percentages of the frame, so the boxes follow it at any width.
const detections = [
  { confidence: 0.96, left: 13.7, top: 36.9, width: 12.2, height: 21.6 },
  { confidence: 0.94, left: 50.5, top: 17.2, width: 14.1, height: 25 },
  { confidence: 0.91, left: 33.7, top: 32.6, width: 8.8, height: 15.6 },
  { confidence: 0.88, left: 69.2, top: 9.3, width: 13, height: 23 },
  { confidence: 0.82, left: 23.6, top: 75.7, width: 9.2, height: 16.4 },
  { confidence: 0.74, left: 42.7, top: 67.3, width: 9.1, height: 16 },
  { confidence: 0.63, left: 62.8, top: 60.3, width: 9.1, height: 16.1 },
  { confidence: 0.55, left: 76.3, top: 54.8, width: 9.1, height: 16.1 },
  { confidence: 0.41, left: 10.9, top: 83.9, width: 8.8, height: 15.7 },
];

/** A viewer toolbar: the setting opens in place, applies live and closes by clicking away. */
export default function Overview() {
  const [threshold, setThreshold] = useState(50);
  const [labels, setLabels] = useState(true);
  const visible = detections.filter((box) => box.confidence >= threshold / 100);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-2 py-2.5 pr-2.5 pl-4">
        <div className="flex flex-col">
          <span className="font-mono text-sm font-medium">detector-v3.2</span>
          <span className="text-muted-foreground tabular-nums">
            {visible.length} detections in this frame
          </span>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <SlidersHorizontalIcon data-icon="inline-start" />
              <span className="tabular-nums">Confidence {(threshold / 100).toFixed(2)}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72">
            <PopoverHeader>
              <PopoverTitle>Detections</PopoverTitle>
              <PopoverDescription>Hide boxes below the confidence threshold.</PopoverDescription>
            </PopoverHeader>
            <Slider
              aria-label="Confidence threshold"
              value={[threshold]}
              onValueChange={([next]) => setThreshold(next)}
              step={5}
            />
            <div className="flex items-center justify-between">
              <Label htmlFor="pop-overview-labels">Show labels</Label>
              <Switch id="pop-overview-labels" checked={labels} onCheckedChange={setLabels} />
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <div className="relative aspect-video border-t">
        <img
          src="/assets/frames/conveyor.svg"
          alt="Overhead frame of two sorting belts carrying parcels under a scanner gantry"
          className="size-full object-cover"
        />
        {visible.map((box) => (
          <span
            key={`${box.left}-${box.top}`}
            className="absolute rounded-sm border-2 border-info"
            style={{
              left: `${box.left}%`,
              top: `${box.top}%`,
              width: `${box.width}%`,
              height: `${box.height}%`,
            }}
          >
            {labels && (
              <span className="absolute -top-5 -left-0.5 rounded-xs bg-info px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
                parcel {box.confidence.toFixed(2)}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
```

### Usage

```tsx
import {
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";

export function RenameRobot() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Rename robot</Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Rename</PopoverTitle>
          <PopoverDescription>Shown in the fleet list and on mission logs.</PopoverDescription>
        </PopoverHeader>
        <Input defaultValue="Atlas" aria-label="Robot name" />
        <Button size="sm">Save</Button>
      </PopoverContent>
    </Popover>
  );
}
```

> **Note: There is no PopoverClose**
>
> Nothing inside the content closes it on its own. To close from a Save or Cancel button, keep
> `open` in state and set it to `false`. A click outside or Escape still dismisses it.

### Composition

```text
Popover
├─ PopoverTrigger
├─ PopoverAnchor              optional; positions the content against another element
└─ PopoverContent             w-72 by default; portals itself
   ├─ PopoverHeader           optional layout
   │  ├─ PopoverTitle
   │  └─ PopoverDescription
   └─ …your content
```

### Examples

#### Rename

The classic: a single field, opened from the thing it changes. `PopoverContent` is free-form beyond
the optional header, so a form drops straight in. With no `PopoverClose`, the demo owns `open` and
closes it on save.

Demo `examples/catalog/src/demos/popover/rename.tsx`:

```tsx
import {
  Badge,
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  toast,
} from "@robomous/ui-core";
import { PencilIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** There is no PopoverClose, so own `open`: Save and Cancel close it, and so does a click away. */
export default function Rename() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("Atlas");
  const [draft, setDraft] = useState(saved);

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card p-2.5 pr-3">
      <img
        src="/assets/robots/atlas.svg"
        alt=""
        loading="lazy"
        className="size-14 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          {saved} <Badge variant="success">On mission</Badge>
        </span>
        <span className="text-muted-foreground">
          <span className="font-mono">rb-07</span> · AMR · Monterrey DC-2
        </span>
      </div>
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(saved);
          setOpen(next);
        }}
      >
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">
            <PencilIcon data-icon="inline-start" />
            Rename
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80">
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              setSaved(draft.trim());
              setOpen(false);
              toast.success(`Renamed to ${draft.trim()}`);
            }}
          >
            <PopoverHeader>
              <PopoverTitle>Rename robot</PopoverTitle>
              <PopoverDescription>Shown in the fleet list and on mission logs.</PopoverDescription>
            </PopoverHeader>
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Robot name"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={!draft.trim()}>
                Save
              </Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}
```

#### Choosing several options

A popover stays open while the reader interacts with it, so it suits a multi-select that a menu
would close after every pick. Show the result on the trigger, here as a count, so the choice is
visible once the popover is gone.

Demo `examples/catalog/src/demos/popover/labels.tsx`:

```tsx
import {
  Button,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
import { TagsIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

// Position and size are percentages of the frame.
const classes = [
  {
    name: "pallet",
    boxes: [
      { left: 12.9, top: 42.6, width: 15.1, height: 29 },
      { left: 79, top: 46.6, width: 21, height: 36 },
      { left: 92.1, top: 46.3, width: 7.9, height: 35.5 },
    ],
  },
  {
    name: "person",
    boxes: [
      { left: 31.2, top: 46.2, width: 6.9, height: 30.1 },
      { left: 85, top: 38.5, width: 4.8, height: 21.2 },
    ],
  },
  { name: "pallet-jack", boxes: [{ left: 46.2, top: 52.4, width: 14.5, height: 40.6 }] },
  { name: "forklift", boxes: [] },
];

/** A multi-select that stays open while the reader ticks several options, and shows the count on its trigger. */
export default function Labels() {
  const [selected, setSelected] = useState(["pallet", "person"]);
  const drawn = classes.filter((item) => selected.includes(item.name));

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-2 py-2 pr-2 pl-3.5">
        <span className="font-mono text-sm font-medium">frame-0184.jpg</span>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">
              <TagsIcon data-icon="inline-start" />
              <span className="tabular-nums">Classes · {selected.length}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-60" align="end">
            <PopoverHeader>
              <PopoverTitle>Classes</PopoverTitle>
              <PopoverDescription>Only these are drawn on the frame.</PopoverDescription>
            </PopoverHeader>
            <FieldGroup className="gap-2">
              {classes.map(({ name, boxes }) => (
                <Field key={name} orientation="horizontal">
                  <Checkbox
                    id={`pop-class-${name}`}
                    checked={selected.includes(name)}
                    onCheckedChange={(checked) =>
                      setSelected((current) =>
                        checked ? [...current, name] : current.filter((item) => item !== name),
                      )
                    }
                  />
                  <FieldLabel htmlFor={`pop-class-${name}`} className="flex-1 font-normal">
                    {name}
                  </FieldLabel>
                  <span className="text-muted-foreground tabular-nums">{boxes.length}</span>
                </Field>
              ))}
            </FieldGroup>
          </PopoverContent>
        </Popover>
      </div>
      <div className="relative aspect-video border-t">
        <img
          src="/assets/frames/dock.svg"
          alt="Camera frame of loading dock A with four roll-up doors, pallets and two workers"
          className="size-full object-cover"
        />
        {drawn.flatMap(({ name, boxes }) =>
          boxes.map((box) => (
            <span
              key={`${name}-${box.left}-${box.top}`}
              className="absolute rounded-sm border-2 border-info"
              style={{
                left: `${box.left}%`,
                top: `${box.top}%`,
                width: `${box.width}%`,
                height: `${box.height}%`,
              }}
            />
          )),
        )}
        <span className="absolute bottom-2 left-2 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium shadow-sm tabular-nums">
          {drawn.reduce((total, item) => total + item.boxes.length, 0)} detections drawn
        </span>
      </div>
    </div>
  );
}
```

#### Aligned to an edge

`align` sets which edge of the trigger the content lines up with: `start`, `center` (the default)
or `end`. A trigger on the trailing edge of a card opens with `align="end"`, so the popover grows
inward. `side` and `sideOffset` work the same way.

Demo `examples/catalog/src/demos/popover/align.tsx`:

```tsx
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
import { CircleHelpIcon } from "@robomous/ui-core/icons";

const versions = [
  { name: "v3.0", map: 0.62 },
  { name: "v3.1", map: 0.68 },
  { name: "v3.2", map: 0.71 },
];

/** A trigger on the card's trailing edge opens with `align="end"`, so the popover grows inward instead of off the page. */
export default function Align() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Mean average precision</CardTitle>
        <CardDescription>detector-v3.2 on the validation set</CardDescription>
        <CardAction>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="About this metric">
                <CircleHelpIcon />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64">
              <PopoverHeader>
                <PopoverTitle>mAP@0.5</PopoverTitle>
                <PopoverDescription>
                  The average precision across classes, counting a detection as correct when it
                  overlaps the label by at least half.
                </PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
        </CardAction>
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-3xl font-semibold tracking-tight tabular-nums">0.71</span>
          <span className="text-muted-foreground tabular-nums">+0.03 vs v3.1</span>
        </div>
        <ul className="flex h-14 items-end gap-3" aria-label="mAP by model version">
          {versions.map((version, index) => (
            <li key={version.name} className="flex flex-col items-center gap-1">
              <span
                className={
                  index === versions.length - 1
                    ? "w-8 rounded-sm bg-foreground"
                    : "w-8 rounded-sm bg-muted"
                }
                style={{ height: `${version.map * 56}px` }}
              />
              <span className="text-[10px] text-muted-foreground">{version.name}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
```

#### Anchored elsewhere

`PopoverAnchor` positions the content against a different element than the one that opens it. Here
the popover hangs from the camera's name rather than the info button beside it.

Demo `examples/catalog/src/demos/popover/anchor.tsx`:

```tsx
import {
  Badge,
  Button,
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";
import { InfoIcon } from "@robomous/ui-core/icons";

/** PopoverAnchor positions the content against a different element than the one that opens it. */
export default function Anchor() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card p-2.5 pr-2.5">
      <img
        src="/assets/frames/aisle-2.svg"
        alt="Latest frame from cam-02: two workers in a racking aisle"
        loading="lazy"
        className="h-12 w-[4.5rem] shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <Popover>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <PopoverAnchor asChild>
            <span className="w-fit font-mono text-sm font-medium">cam-02</span>
          </PopoverAnchor>
          <span className="truncate text-muted-foreground">Aisle 14 · Monterrey DC-2</span>
        </div>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Camera details">
            <InfoIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72" align="start">
          <PopoverHeader>
            <PopoverTitle className="flex items-center justify-between">
              Camera status
              <Badge variant="success">Online</Badge>
            </PopoverTitle>
            <PopoverDescription>Monterrey DC-2, streaming since 03:12.</PopoverDescription>
          </PopoverHeader>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 tabular-nums">
            <dt className="text-muted-foreground">Resolution</dt>
            <dd className="text-right">1920 × 1080</dd>
            <dt className="text-muted-foreground">Frame rate</dt>
            <dd className="text-right">15 fps</dd>
            <dt className="text-muted-foreground">Retention</dt>
            <dd className="text-right">30 days</dd>
            <dt className="text-muted-foreground">Last frame</dt>
            <dd className="text-right">2 s ago</dd>
          </dl>
        </PopoverContent>
      </Popover>
    </div>
  );
}
```

### Guidelines

**Do**

- Use a popover for a small, optional task the reader starts and finishes in place.
- Show the current value on the trigger so the setting is readable while the popover is closed.
- Align to the edge nearest the screen border with `align="end"` or `align="start"`.
- Own `open` in state when a Save or Cancel button needs to close it.

**Don't**

- Don't use a popover for a decision that blocks the page; that is a Dialog.
- Don't put a list of actions in one; a DropdownMenu has the right keyboard model.
- Don't use it for a label or a hint; a Tooltip is lighter.
- Don't nest long, scrolling content in it; a Sheet has room.

### Accessibility

The trigger carries `aria-haspopup="dialog"` and `aria-expanded`, and the content is a
`role="dialog"` surface that Radix focuses on open and returns focus from on close. Unlike a
Dialog, the page behind stays interactive.

| Key | Action |
| --- | --- |
| Enter / Space | Opens the popover from its trigger, and closes it again. |
| Tab | Moves focus through the controls inside the popover. |
| Shift+Tab | Moves focus backwards through the controls. |
| Escape | Closes the popover and returns focus to the trigger. |

## Related

- [Dialog](dialog.md): A modal surface that blocks the page behind it until the reader answers. Radix wires the title and description as its accessible name, and the exit animation stays because nothing is waiting on the trigger.
- [HoverCard](hover-card.md): A preview that appears when the pointer rests on its trigger. It is a pointer enhancement, so it must never be the only route to what it shows.
- [Tooltip](tooltip.md): A short label that appears near its trigger on hover or focus. `TooltipProvider` owns the shared `delayDuration`, which defaults to `0` here, and the content inverts with the page.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
