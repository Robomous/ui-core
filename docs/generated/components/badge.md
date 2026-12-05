# Badge

> A small status or count marker with ten variants. The status ones read as a soft surface plus ink, never a stroke.

```tsx
import { Badge, badgeVariants } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** Radix Slot
- **Source:** `src/components/badge.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A short label states a status or a count, such as `finished` or `3 new`, next to the thing it describes.

## When not to use

For a message the reader has to read, use Alert. For something the reader presses, use Button.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Badge` | `badge` | — |

Also exported: `badgeVariants`.

## API

### Badge

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "secondary" \| "destructive" \| "success" \| "warning" \| "info" \| "quiet" \| "outline" \| "ghost" \| "link"` | `"default"` | — |
| `asChild` | `boolean` | `false` | — |
| `className` | `string` | — | — |

## Variants

- `Badge` `variant`: `default` (default), `secondary`, `destructive`, `success`, `warning`, `info`, `quiet`, `outline`, `ghost`, `link`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **`asChild`:** `Badge`

## Guide

Demo `examples/catalog/src/demos/badge/overview.tsx`:

```tsx
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";
import { RocketIcon } from "@robomous/ui-core/icons";

/** A model card: one status badge for state, quiet ones for metadata that doesn't ask for attention. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <img
        src="/assets/frames/aisle.svg"
        alt="Validation frame: a forklift and a worker in a yellow vest in a racking aisle"
        className="aspect-[9/4] w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono">
          detector-v3.2
          <Badge variant="success">production</Badge>
        </CardTitle>
        <CardDescription>Trained on pallet-detection · mAP 0.71</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="quiet">object-detection</Badge>
          <Badge variant="quiet">int8</Badge>
          <Badge variant="quiet">onnx</Badge>
          <Badge variant="outline">312 MB</Badge>
        </div>
        <Button variant="outline" size="sm" className="self-start">
          <RocketIcon data-icon="inline-start" />
          Deploy to a fleet
        </Button>
      </CardContent>
    </Card>
  );
}
```

### Usage

```tsx
import { Badge } from "@robomous/ui-core";

export function RunRow() {
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono">run-0187</span>
      <Badge variant="success">finished</Badge>
    </div>
  );
}
```

> **Note: A badge describes, it does not act**
>
> A `Badge` is a `span`. Make it a link with `asChild` and an `<a>`, never an `onClick`; for
> something that toggles or runs, use a `Toggle` or a `Button`.

### Composition

```text
Badge
└─ <Icon data-icon="inline-start" | "inline-end" />   optional
```

### Examples

#### Variants

Ten variants in two groups. The plain hierarchy is `default`, `secondary`, `outline`, `quiet`,
`ghost` and `link`; `quiet` is the muted one, for a state that should not ask for attention. The
status roles are `success`, `info`, `warning` and `destructive`; they share one recipe, a soft
surface in the role under ink in the same role, because colour is never the only signal and status
is never a stroke.

Demo `examples/catalog/src/demos/badge/variants.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";

/** All ten variants in two groups: plain hierarchy, then the status roles that carry a meaning. */
export default function Variants() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-3">
        <span className="text-muted-foreground">Hierarchy</span>
        <div className="flex flex-wrap gap-2">
          <Badge>default</Badge>
          <Badge variant="secondary">secondary</Badge>
          <Badge variant="outline">outline</Badge>
          <Badge variant="quiet">quiet</Badge>
          <Badge variant="ghost">ghost</Badge>
          <Badge variant="link">link</Badge>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <span className="text-muted-foreground">Status</span>
        <div className="flex flex-wrap gap-2">
          <Badge variant="success">success</Badge>
          <Badge variant="info">info</Badge>
          <Badge variant="warning">warning</Badge>
          <Badge variant="destructive">destructive</Badge>
        </div>
      </div>
    </div>
  );
}
```

#### With an icon

An icon gives the status a shape as well as a colour, which helps when colour alone is not enough.
`data-icon="inline-start"` or `"inline-end"` trims the padding on that side so the optical spacing
stays even.

Demo `examples/catalog/src/demos/badge/with-icon.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";
import { CircleCheckIcon, ClockIcon, TriangleAlertIcon } from "@robomous/ui-core/icons";

/** An icon backs the colour with a shape; `data-icon` tells the badge which side to pad. */
export default function WithIcon() {
  return (
    <ul className="flex w-full max-w-xs flex-col divide-y rounded-lg border text-sm">
      <li className="flex items-center justify-between gap-3 px-3 py-2.5">
        <div className="flex flex-col">
          <span className="font-mono">cam-b07</span>
          <span className="text-muted-foreground">Dock A</span>
        </div>
        <Badge variant="success">
          <CircleCheckIcon data-icon="inline-start" />
          Calibrated
        </Badge>
      </li>
      <li className="flex items-center justify-between gap-3 px-3 py-2.5">
        <div className="flex flex-col">
          <span className="font-mono">cam-02</span>
          <span className="text-muted-foreground">Aisle 14</span>
        </div>
        <Badge variant="warning">
          <TriangleAlertIcon data-icon="inline-start" />
          Drifting
        </Badge>
      </li>
      <li className="flex items-center justify-between gap-3 px-3 py-2.5">
        <div className="flex flex-col">
          <span className="font-mono">cam-11</span>
          <span className="text-muted-foreground">Loading bay</span>
        </div>
        <Badge variant="quiet">
          <ClockIcon data-icon="inline-start" />
          Queued
        </Badge>
      </li>
    </ul>
  );
}
```

#### Counts

Put a badge inside a button's label to show how many items are behind it. Choose the variant by what
the number means: `destructive` for failures, `default` for work waiting, `quiet` for a total that
needs no action.

Demo `examples/catalog/src/demos/badge/counts.tsx`:

```tsx
import { Badge, Button } from "@robomous/ui-core";

/** A count rides inside the label it belongs to; `tabular-nums` keeps the width steady as it changes. */
export default function Counts() {
  return (
    <div className="flex w-fit gap-2 rounded-xl border p-2">
      <Button variant="secondary" size="sm">
        Review queue
        <Badge variant="default" className="tabular-nums">
          24
        </Badge>
      </Button>
      <Button variant="ghost" size="sm">
        Failed frames
        <Badge variant="destructive" className="tabular-nums">
          3
        </Badge>
      </Button>
      <Button variant="ghost" size="sm">
        Archived
        <Badge variant="quiet" className="tabular-nums">
          118
        </Badge>
      </Button>
    </div>
  );
}
```

#### As a link

`asChild` hands the badge's classes to the child, so a label can lead to a filtered view and still be
a real anchor: it is focusable, shows its URL and gets a hover state.

Demo `examples/catalog/src/demos/badge/as-link.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";

/** `asChild` hands the classes to an anchor: it stays a link, and the badge gains hover and focus styles. */
export default function AsLink() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/aisle-2.svg"
          alt="Frame 0417 from cam-a12: two workers and a forklift in a racking aisle"
          loading="lazy"
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="absolute top-[39.9%] left-[41.6%] h-[23.2%] w-[5.3%] rounded-sm border-2 border-info" />
        <div className="absolute top-[40.1%] left-[49.6%] h-[13.1%] w-[2.9%] rounded-sm border-2 border-info" />
        <div className="absolute top-[37.4%] left-[49.1%] h-[10.8%] w-[3.1%] rounded-sm border-2 border-warning" />
      </div>
      <div className="flex items-baseline justify-between">
        <span className="font-medium">Frame 0417</span>
        <span className="text-muted-foreground tabular-nums">cam-a12 · 3 labels</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Badge asChild variant="secondary">
          <a href="#aisle">aisle</a>
        </Badge>
        <Badge asChild variant="secondary">
          <a href="#person">person</a>
        </Badge>
        <Badge asChild variant="secondary">
          <a href="#forklift">forklift</a>
        </Badge>
        <Badge asChild variant="outline">
          <a href="#all-labels">all 14 labels</a>
        </Badge>
      </div>
    </div>
  );
}
```

#### In context

A status badge reads fastest beside the row it describes, not inside a sentence. Left-align it in
its own column so the eye can scan down the states.

Demo `examples/catalog/src/demos/badge/in-context.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";

const robots = [
  {
    id: "rb-07",
    image: "/assets/robots/atlas.svg",
    name: "Atlas",
    site: "Monterrey DC-2",
    status: "active",
    variant: "success",
  },
  {
    id: "rb-12",
    image: "/assets/robots/kestrel.svg",
    name: "Kestrel",
    site: "Guadalajara Hub",
    status: "charging",
    variant: "info",
  },
  {
    id: "rb-19",
    image: "/assets/robots/orca.svg",
    name: "Orca",
    site: "Laredo Cross-dock",
    status: "fault",
    variant: "destructive",
  },
  {
    id: "rb-23",
    image: "/assets/robots/heron.svg",
    name: "Heron",
    site: "Querétaro Hub",
    status: "idle",
    variant: "quiet",
  },
] as const;

/** Status badges beside the row they describe, in their own column so the states scan down the list. */
export default function InContext() {
  return (
    <ul className="flex w-full max-w-lg flex-col divide-y rounded-lg border text-sm">
      {robots.map(({ id, name, image, site, status, variant }) => (
        <li key={id} className="grid grid-cols-[auto_1fr_5rem] items-center gap-3 px-3 py-2.5">
          <img
            src={image}
            alt=""
            loading="lazy"
            className="size-10 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">
              <span className="font-mono">{id}</span> “{name}”
            </span>
            <span className="truncate text-muted-foreground">{site}</span>
          </div>
          <Badge variant={variant} className="justify-self-start">
            {status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
```

### Guidelines

**Do**

- Use one or two words in lowercase that name the state: `finished`, `diverged`.
- Keep a status in its own column or at the end of the row so states scan in a line.
- Choose the variant by meaning: `success` for done, `destructive` for failed, `quiet` for idle.
- Pair colour with text, and with an icon when the state is easy to miss.

**Don't**

- Don't put a long sentence in a badge; it is a label, not a message.
- Don't mix more than two or three variants in one row.
- Don't use `destructive` for emphasis. It means something failed or ended.
- Don't attach `onClick` to a badge; use `asChild` with a link or reach for a button.

### Accessibility

A `Badge` is a plain `span` with no role, so its text is read in the flow of the line around it.
That makes the words carry the meaning: never leave a status to colour alone. With `asChild` on an
anchor it is a normal link, focusable with a visible ring.

## Related

- [Alert](alert.md): An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
- [Avatar](avatar.md): A person or thing reduced to a circle, in three sizes carried as `data-size`. `AvatarFallback` stands in for a missing or still-loading image, so render it every time.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
