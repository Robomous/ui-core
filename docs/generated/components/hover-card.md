# HoverCard

> A preview that appears when the pointer rests on its trigger. It is a pointer enhancement, so it must never be the only route to what it shows.

```tsx
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix HoverCard
- **Source:** `src/components/hover-card.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A reader with a mouse hovers a link or a name and gets a glanceable preview, such as a person's name, role and two numbers, that is not needed to finish anything.

## When not to use

For a short label that also opens on focus, use Tooltip. For content with controls, or anything touch readers need, use Popover.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `HoverCard` | `hover-card` | — |
| `HoverCardTrigger` | `hover-card-trigger` | — |
| `HoverCardContent` | `hover-card-portal`, `hover-card-content` | — |

## API

### HoverCard

Accepts everything `React.ComponentProps<typeof HoverCardPrimitive.Root>` does, plus:

No props of its own.

### HoverCardTrigger

Accepts everything `React.ComponentProps<typeof HoverCardPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### HoverCardContent

Accepts everything `React.ComponentProps<typeof HoverCardPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `"center" \| "start" \| "end"` | `"center"` | — |
| `sideOffset` | `number` | `4` | — |
| `className` | `string` | — | — |

## Variants

None.

## State

- `HoverCard`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/HoverCard`
- **`asChild`:** `HoverCardTrigger`, `HoverCardContent`

## Guide

Demo `examples/catalog/src/demos/hover-card/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  Button,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@robomous/ui-core";

type Person = {
  name: string;
  initials: string;
  role: string;
  bio: string;
  annotations: string;
  reviews: string;
};

const aisha: Person = {
  name: "Aisha Bello",
  initials: "AB",
  role: "Admin",
  bio: "Owns the review queue for Monterrey DC-2 and approves exports.",
  annotations: "12,480",
  reviews: "342",
};
const tomas: Person = {
  name: "Tomás Rivera",
  initials: "TR",
  role: "Annotator",
  bio: "Labels pallets and forklifts, mostly night shift footage.",
  annotations: "8,915",
  reviews: "27",
};
const lena: Person = {
  name: "Lena Fischer",
  initials: "LF",
  role: "ML engineer",
  bio: "Trains the detector family and owns the export pipeline.",
  annotations: "640",
  reviews: "118",
};

const events = [
  { person: aisha, action: "approved batch-0042", time: "2 min ago" },
  { person: tomas, action: "flagged 14 frames in batch-0041", time: "18 min ago" },
  { person: lena, action: "exported pallet-detection as COCO", time: "1 hour ago" },
];

function PersonLink({ person }: { person: Person }) {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="link" className="h-auto p-0 text-sm font-medium">
          {person.name}
        </Button>
      </HoverCardTrigger>
      <HoverCardContent className="w-72">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <Avatar size="lg">
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-medium">{person.name}</span>
              <span className="text-muted-foreground">{person.role}</span>
            </div>
          </div>
          <p>{person.bio}</p>
          <dl className="flex gap-6 border-t pt-2.5 tabular-nums">
            <div>
              <dt className="text-muted-foreground">Annotations</dt>
              <dd className="font-medium">{person.annotations}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Reviews</dt>
              <dd className="font-medium">{person.reviews}</dd>
            </div>
          </dl>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

/** An activity feed where each name is a real, focusable control that also previews the person on hover. */
export default function Overview() {
  return (
    <ul className="w-full max-w-lg divide-y rounded-lg border text-sm">
      {events.map(({ person, action, time }) => (
        <li key={action} className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="flex flex-wrap items-baseline gap-x-1">
            <PersonLink person={person} />
            <span>{action}</span>
          </span>
          <span className="shrink-0 text-muted-foreground tabular-nums">{time}</span>
        </li>
      ))}
    </ul>
  );
}
```

### Usage

```tsx
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

export function Reviewer() {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="link">@aisha.bello</Button>
      </HoverCardTrigger>
      <HoverCardContent>Owns the review queue for Monterrey DC-2.</HoverCardContent>
    </HoverCard>
  );
}
```

> **Warning: The trigger has to work on its own**
>
> Touch screens never open a hover card, and screen readers do not announce its content. Make
> the trigger a link or button that is useful alone, and treat the card as extra context.

### Composition

```text
HoverCard                    openDelay 700ms, closeDelay 300ms by default
├─ HoverCardTrigger
└─ HoverCardContent          w-72 by default; portals itself
```

### Examples

#### A resource in a sentence

Any focusable control can open a card, and the content is free-form. Here a model name inside a
sentence previews the live endpoint it points to, without a trip to the registry. The same pattern
works for a person in a feed, as in the hero above.

Demo `examples/catalog/src/demos/hover-card/status.tsx`:

```tsx
import {
  Badge,
  Button,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Item,
  ItemContent,
  ItemMedia,
} from "@robomous/ui-core";
import { CpuIcon, RocketIcon } from "@robomous/ui-core/icons";

/** Any focusable control can open a card; here a model name inside a sentence previews its live endpoint. */
export default function Status() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="icon">
        <RocketIcon />
      </ItemMedia>
      <ItemContent>
        <p className="text-sm">
          Deployed{" "}
          <HoverCard>
            <HoverCardTrigger asChild>
              <Button variant="link" className="h-auto p-0 font-mono text-sm">
                detector-v3.2
              </Button>
            </HoverCardTrigger>
            <HoverCardContent className="w-72">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <CpuIcon className="size-4" />
                  </span>
                  <span className="flex-1 font-mono font-medium">detector-v3.2</span>
                  <Badge variant="success">Live</Badge>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 tabular-nums">
                  <dt className="text-muted-foreground">mAP</dt>
                  <dd className="text-right">0.71</dd>
                  <dt className="text-muted-foreground">p95 latency</dt>
                  <dd className="text-right">84 ms</dd>
                  <dt className="text-muted-foreground">Requests</dt>
                  <dd className="text-right">12.4k per hour</dd>
                </dl>
              </div>
            </HoverCardContent>
          </HoverCard>{" "}
          to Monterrey DC-2 today.
        </p>
      </ItemContent>
    </Item>
  );
}
```

#### A preview beside a list

`side` and `align` place the card against the trigger. For a list, `side="right"` with
`align="start"` keeps the preview off the neighbouring rows, so moving down the list never
crosses it.

Demo `examples/catalog/src/demos/hover-card/frame.tsx`:

```tsx
import { Badge, Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";
import { ImageIcon } from "@robomous/ui-core/icons";

const frames = [
  { name: "frame-000184.jpg", camera: "dock-cam-02", detections: 6 },
  { name: "frame-000185.jpg", camera: "dock-cam-02", detections: 4 },
  { name: "frame-000731.jpg", camera: "aisle-cam-14", detections: 11 },
];

/** `side="right"` keeps the preview clear of the list it came from, so the next row stays reachable. */
export default function Frame() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-1 rounded-lg border p-1">
      <span className="px-2.5 py-1.5 text-muted-foreground tabular-nums">
        batch-0042 · 3 of 214 frames
      </span>
      <ul className="flex flex-col gap-0.5">
        {frames.map((frame) => (
          <li key={frame.name}>
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button variant="ghost" className="w-full justify-start font-mono">
                  {frame.name}
                </Button>
              </HoverCardTrigger>
              <HoverCardContent side="right" align="start" className="w-56">
                <div className="flex flex-col gap-2">
                  <div className="flex aspect-video items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <ImageIcon className="size-6" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono">{frame.camera}</span>
                    <Badge variant="quiet" className="tabular-nums">
                      {frame.detections} boxes
                    </Badge>
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

#### A row in a table

When a row is already full, keep the identifier as the trigger and move the detail into the card.
A ghost `Button` makes the id a real control, and `align="start"` anchors the card to its left edge
instead of centring it over the narrow id.

Demo `examples/catalog/src/demos/hover-card/run.tsx`:

```tsx
import { Badge, Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

const runs = [
  { id: "run-0188", model: "detector-v3.2", status: "Running", tone: "success", map: "0.71" },
  { id: "run-0187", model: "detector-v3.1", status: "Finished", tone: "quiet", map: "0.68" },
  { id: "run-0186", model: "detector-v3.1", status: "Failed", tone: "destructive", map: "0.12" },
] as const;

const config = [
  ["Learning rate", "3e-4"],
  ["Batch size", "64"],
  ["Epochs", "100"],
  ["GPU", "gpu-a100-01"],
];

/** In a table the id is the trigger and the card holds the config, so the row stays one line tall. */
export default function Run() {
  return (
    <ul className="w-full max-w-lg divide-y rounded-lg border text-sm">
      {runs.map((run) => (
        <li key={run.id} className="flex items-center gap-4 py-1.5 pr-4 pl-1.5">
          <HoverCard>
            <HoverCardTrigger asChild>
              <Button variant="ghost" size="sm" className="font-mono">
                {run.id}
              </Button>
            </HoverCardTrigger>
            <HoverCardContent align="start" className="w-64">
              <div className="flex flex-col gap-2">
                <span className="font-medium">{run.model} config</span>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 tabular-nums">
                  {config.map(([label, value]) => (
                    <div key={label} className="col-span-2 grid grid-cols-subgrid">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="text-right font-mono">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </HoverCardContent>
          </HoverCard>
          <span className="flex-1 font-mono text-muted-foreground">{run.model}</span>
          <Badge variant={run.tone}>{run.status}</Badge>
          <span className="w-10 text-right tabular-nums">{run.map}</span>
        </li>
      ))}
    </ul>
  );
}
```

#### Timing

`openDelay` defaults to 700 ms and `closeDelay` to 300 ms, tuned so a passing pointer does not
trigger the card. For a tight row of faces, shorten both on the `HoverCard` so the preview keeps
up with the reader.

Demo `examples/catalog/src/demos/hover-card/timing.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@robomous/ui-core";

const reviewers = [
  { initials: "AB", name: "Aisha Bello", detail: "Approved 3 batches today" },
  { initials: "TR", name: "Tomás Rivera", detail: "Reviewing batch-0041" },
  { initials: "LF", name: "Lena Fischer", detail: "Last active yesterday" },
];

/** Defaults are `openDelay` 700 and `closeDelay` 300; a dense row of faces wants them shorter. */
export default function Timing() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemContent>
        <ItemTitle className="font-mono">batch-0042</ItemTitle>
        <ItemDescription>3 reviewers</ItemDescription>
      </ItemContent>
      <div className="flex gap-1">
        {reviewers.map((reviewer) => (
          <HoverCard key={reviewer.name} openDelay={100} closeDelay={100}>
            <HoverCardTrigger asChild>
              <button
                type="button"
                className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {/* The initials are a picture of the name; the name itself is the
                    button's text, for a screen reader, so label and content agree. */}
                <Avatar aria-hidden>
                  <AvatarFallback>{reviewer.initials}</AvatarFallback>
                </Avatar>
                <span className="sr-only">{reviewer.name}</span>
              </button>
            </HoverCardTrigger>
            <HoverCardContent className="w-56">
              <div className="flex flex-col gap-0.5">
                <span className="font-medium">{reviewer.name}</span>
                <span className="text-muted-foreground">{reviewer.detail}</span>
              </div>
            </HoverCardContent>
          </HoverCard>
        ))}
      </div>
    </Item>
  );
}
```

### Guidelines

**Do**

- Make the trigger a link or button that is useful on its own, with the card as a bonus.
- Keep the content to a glanceable summary: a name, a role, two numbers.
- Shorten `openDelay` for dense rows and leave the defaults for isolated triggers.
- Use `side` so the card opens away from the content the reader will move to next.

**Don't**

- Don't put the only copy of important information or an action inside a card.
- Don't put interactive forms in one; the card closes when the pointer leaves it.
- Don't use it for a short label; a Tooltip is lighter and works on focus.
- Don't rely on it for touch users; it will not open for them.

### Accessibility

Radix opens the card on pointer hover and on keyboard focus, and closes it on blur. Touch input
never opens it, and the content is not announced to screen readers, so anything essential must
live elsewhere on the page.

| Key | Action |
| --- | --- |
| Tab | Focuses the trigger, which opens the card; moving away closes it. |
| Escape | Closes the card. |

## Related

- [Tooltip](tooltip.md): A short label that appears near its trigger on hover or focus. `TooltipProvider` owns the shared `delayDuration`, which defaults to `0` here, and the content inverts with the page.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
