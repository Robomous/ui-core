# ShowMore

> A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest.

```tsx
import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** native HTML
- **Source:** `src/components/show-more.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A long region, such as notes, a description or activity, may be wanted but is not needed first, so part of it shows with a control for the rest.

## When not to use

For separate, titled sections, use Accordion. For a panel of fixed height that scrolls, use ScrollArea.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ShowMore` | `show-more` | A long region shown in part, with one control to reveal the rest. The content keeps its place in the document while collapsed — clipped, not removed — so find-in-page and a screen reader still reach it. |
| `ShowMoreContent` | `show-more-content` | The region. Collapsed, it stops at `collapsedHeight` and fades out over its last few lines, which says "this continues" without a word. |
| `ShowMoreTrigger` | `show-more-trigger` | The control: a small pill on a hairline that runs the width of the region, so it reads as a fold in the content rather than one more button in it. |

## API

### ShowMore

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | — |
| `defaultOpen` | `boolean` | `false` | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `className` | `string` | — | — |

### ShowMoreContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `collapsedHeight` | `string` | `"8rem"` | Any CSS length. |
| `className` | `string` | — | — |

### ShowMoreTrigger

Accepts everything `Omit<React.ComponentProps<"button">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `moreLabel` | `React.ReactNode` | `"Show more"` | — |
| `lessLabel` | `React.ReactNode` | `"Show less"` | — |
| `className` | `string` | — | — |

## Variants

None.

## State

- `ShowMore`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`

## Guide

Demo `examples/catalog/src/demos/show-more/overview.tsx`:

```tsx
import {
  Badge,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ShowMore,
  ShowMoreContent,
  ShowMoreTrigger,
} from "@robomous/ui-core";

/** A long dataset description folded in a card: the first lines set the scene, the trigger opens the rest. */
export default function Overview() {
  return (
    <Card className="w-full max-w-md">
      <img
        src="/assets/frames/aisle.svg"
        alt="Racking aisle at Monterrey DC-2: cartons on pallets, a forklift and a worker in a yellow vest"
        className="h-36 w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <CardHeader>
        <CardTitle>pallet-detection</CardTitle>
        <CardDescription>18,204 frames · 41 batches · 5 classes</CardDescription>
        <CardAction>
          <Badge variant="success">approved</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ShowMore>
          <ShowMoreContent collapsedHeight="4.5rem" className="flex flex-col gap-2">
            <p className="text-pretty">
              Overhead and aisle-level frames from three fixed cameras across the Monterrey DC-2
              floor, captured at 15 to 30 fps and sampled every two seconds.
            </p>
            <p className="text-pretty">
              Pallets, forklifts, people, boxes and damaged boxes are labeled with tight boxes.
              Occluded objects are labeled when at least a third of the object is visible.
            </p>
            <p className="text-pretty">
              Night-shift frames make up 18% of the set. Frames with motion blur above the review
              threshold were dropped before annotation, not after.
            </p>
            <p className="text-pretty">
              Every box was reviewed by a second annotator; disagreements above 0.3 IoU were
              resolved by Sofia Brennan's team.
            </p>
          </ShowMoreContent>
          <ShowMoreTrigger />
        </ShowMore>
      </CardContent>
    </Card>
  );
}
```

### Usage

```tsx
import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

export function ReleaseNotes({ notes }: { notes: React.ReactNode }) {
  return (
    <ShowMore>
      <ShowMoreContent collapsedHeight="6rem">{notes}</ShowMoreContent>
      <ShowMoreTrigger />
    </ShowMore>
  );
}
```

> **Note: Clipped, not removed**
>
> Collapsed content stays in the document, so find-in-page and screen readers still reach it. If
> hiding it must also keep it out of reach, this is the wrong component; use `Collapsible`, which
> unmounts the region while it is closed.

### Composition

```text
ShowMore
├─ ShowMoreContent   collapsedHeight
└─ ShowMoreTrigger   moreLabel / lessLabel
```

### Examples

#### Prose

The common case. `ShowMoreContent` stops at `collapsedHeight` (default `8rem`) and fades over its
last lines, which tells the reader the text continues without a word. Pick a height that shows a
complete first thought, not a sentence cut in the middle.

Demo `examples/catalog/src/demos/show-more/default.tsx`:

```tsx
import { Badge, ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

/** The region stops at `collapsedHeight` and fades; the trigger on its hairline reveals the rest. */
export default function Default() {
  return (
    <article className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-medium">Firmware 4.2.1</h3>
          <span className="text-muted-foreground">atlas fleet · released Oct 14</span>
        </div>
        <Badge variant="info">stable</Badge>
      </div>
      <ShowMore>
        <ShowMoreContent
          collapsedHeight="6rem"
          className="flex flex-col gap-2 text-muted-foreground"
        >
          <p>
            Docking now retries twice before raising an alert, and the approach slows to 0.3 m/s in
            the last metre.
          </p>
          <p>
            Battery estimates account for payload weight, so return-to-dock triggers earlier on
            heavy missions.
          </p>
          <p>
            Lidar dropouts under 200 ms no longer stop the robot; it holds its heading and logs the
            gap.
          </p>
          <p>
            Telemetry is batched every five seconds instead of every second, cutting uplink traffic
            by about 70%.
          </p>
        </ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>
    </article>
  );
}
```

#### Chips

`collapsedHeight` is any CSS length, so it can fit a row count rather than a text length: two rows
of chips here. Put the hidden count in `moreLabel` when you know it, because "Show 8 more classes"
promises exactly what the click will do.

Demo `examples/catalog/src/demos/show-more/tags.tsx`:

```tsx
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ShowMore,
  ShowMoreContent,
  ShowMoreTrigger,
} from "@robomous/ui-core";

const classes = [
  "pallet",
  "forklift",
  "person",
  "box",
  "damaged-box",
  "pallet jack",
  "tote",
  "shelf",
  "conveyor",
  "hand truck",
  "safety vest",
  "hard hat",
  "barcode",
  "dock door",
  "dock plate",
  "robot",
];

/** `collapsedHeight` is any CSS length: two rows of chips here, with the hidden count in the label. */
export default function Tags() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Label classes</CardTitle>
        <CardDescription>{classes.length} classes in shelf-inspection-2026</CardDescription>
      </CardHeader>
      <CardContent>
        <ShowMore>
          <ShowMoreContent collapsedHeight="3.25rem" className="flex flex-wrap gap-1.5">
            {classes.map((name) => (
              <Badge key={name} variant="outline">
                {name}
              </Badge>
            ))}
          </ShowMoreContent>
          <ShowMoreTrigger moreLabel="Show 6 more classes" lessLabel="Show fewer" />
        </ShowMore>
      </CardContent>
    </Card>
  );
}
```

#### Code and traces

Monospace output clips the same way. Name what is behind the fold in the labels, such as "Show
full trace", so the trigger reads as an action and not a toggle.

Demo `examples/catalog/src/demos/show-more/trace.tsx`:

```tsx
import { Badge, ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

const trace = `Traceback (most recent call last):
  File "train.py", line 212, in run_epoch
    loss = criterion(outputs, targets)
  File "losses/iou.py", line 58, in forward
    raise ValueError("box has non-positive area")
ValueError: box has non-positive area
  frame: frame-0417.jpg
  annotation: ann_9f2c71
  box: [412.0, 118.0, 412.0, 301.0]`;

/** Monospace content clips the same way; labels can name what is hidden instead of saying "more". */
export default function Trace() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">run-0405 failed at epoch 37</span>
          <span className="text-muted-foreground">A degenerate box in the validation set.</span>
        </div>
        <Badge variant="destructive">failed</Badge>
      </div>
      <ShowMore>
        <ShowMoreContent collapsedHeight="4.5rem">
          <pre className="font-mono text-[0.6875rem] leading-relaxed whitespace-pre-wrap text-muted-foreground">
            {trace}
          </pre>
        </ShowMoreContent>
        <ShowMoreTrigger moreLabel="Show full trace" lessLabel="Hide trace" />
      </ShowMore>
    </div>
  );
}
```

#### A list

For a list, control `open` and slice the data yourself instead of using `ShowMoreContent`: the
trigger takes its own labels and reports changes through `onOpenChange`. Slicing means the
hidden rows are not rendered, which is the right trade for long or costly lists.

Demo `examples/catalog/src/demos/show-more/list.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ShowMore,
  ShowMoreTrigger,
} from "@robomous/ui-core";
import { useState } from "react";

const events = [
  ["Lena Fischer", "invited jonas.weber@robomous.ai as Reviewer", "2m"],
  ["Sofia Brennan", "exported batch 38 as COCO JSON", "18m"],
  ["Hannah Kim", "rotated the ci-deploy key rk_live_…a41f", "1h"],
  ["Lena Fischer", "changed retention at Monterrey DC-2 to 30 days", "3h"],
  ["Daniel Okafor", "started run-0419 on detector-v3.2", "5h"],
  ["Ravi Shah", "enabled SSO enforcement", "1d"],
] as const;

const portrait = (name: string) => `/assets/people/${name.toLowerCase().replace(" ", "-")}.svg`;

/** Without `ShowMoreContent`, the trigger drives a list the caller slices itself. */
export default function List() {
  const [open, setOpen] = useState(false);
  const shown = open ? events : events.slice(0, 3);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Team activity</CardTitle>
        <CardDescription>Latest changes across the workspace</CardDescription>
      </CardHeader>
      <CardContent>
        <ShowMore open={open} onOpenChange={setOpen}>
          <ul className="flex flex-col divide-y">
            {shown.map(([actor, action, when]) => (
              <li key={actor + action} className="flex items-center gap-3 py-2.5">
                <Avatar size="sm">
                  <AvatarImage src={portrait(actor)} alt="" />
                  <AvatarFallback>
                    {actor
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium">{actor}</span>{" "}
                  <span className="text-muted-foreground">{action}</span>
                </span>
                <span className="text-muted-foreground tabular-nums">{when}</span>
              </li>
            ))}
          </ul>
          <ShowMoreTrigger moreLabel={`Show ${events.length - 3} more`} lessLabel="Show fewer" />
        </ShowMore>
      </CardContent>
    </Card>
  );
}
```

### Guidelines

**Do**

- Use it for content the reader may want but does not need first: notes, descriptions, activity.
- Say how much is hidden when you know it: `Show 3 more`.
- Choose a `collapsedHeight` that ends on a whole line or row.
- Slice the data yourself for a long list, rather than clipping thousands of rows.

**Don't**

- Don't hide what a reader needs to act; show it in full.
- Don't use it for separate, titled sections; that is `Accordion`.
- Don't set `collapsedHeight` larger than the content; the trigger would do nothing.
- Don't use it for a scrollable panel; give that region a height and use `ScrollArea`.

### Accessibility

The trigger is a `button` with `aria-expanded` and `aria-controls` pointing at the content, so
assistive tech announces both its state and what it reveals. The content is never hidden from the
accessibility tree.

| Key | Action |
| --- | --- |
| Enter / Space | Expands or collapses the region. |
| Tab | Moves focus to the trigger. |

## Related

- [Collapsible](collapsible.md): One trigger, one region, no styling. The primitive the Accordion is built from, for a disclosure that is not a stack of headings.
- [Accordion](accordion.md): A stack of headings that each disclose a region. The arrows, Home and End move between them; `type` decides whether one or many stay open.
- [ScrollArea](scroll-area.md): A scroll region with its own thin, themeable scrollbar. The viewport inside it is the actual scroll container, not the root element you size.
