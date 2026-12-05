# Empty

> The panel that says what is missing and what to do about it, in place of a blank list.

```tsx
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
} from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/empty.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A list, a table or a page has nothing to show yet, and the reader needs to know what is missing and what to do about it.

## When not to use

For a failure, use ErrorMessage or Alert. For content that is still loading, use Skeleton.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Empty` | `empty` | — |
| `EmptyHeader` | `empty-header` | — |
| `EmptyTitle` | `empty-title` | — |
| `EmptyDescription` | `empty-description` | — |
| `EmptyContent` | `empty-content` | — |
| `EmptyMedia` | `empty-icon` | — |

## API

### Empty

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### EmptyHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### EmptyTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### EmptyDescription

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### EmptyContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### EmptyMedia

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "icon"` | `"default"` | — |
| `className` | `string` | — | — |

## Variants

- `EmptyMedia` `variant`: `default` (default), `icon`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/empty/overview.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { RocketIcon } from "@robomous/ui-core/icons";

/** A first-run section: say what belongs here, why it is empty, and the single next step. */
export default function Overview() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Deployments</CardTitle>
        <CardDescription>Where your models are serving traffic.</CardDescription>
      </CardHeader>
      <CardContent>
        <Empty className="border py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RocketIcon />
            </EmptyMedia>
            <EmptyTitle>Nothing deployed yet</EmptyTitle>
            <EmptyDescription>
              Deploy a model to a fleet and its traffic and health will show up here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button>Deploy detector-v3.2</Button>
          </EmptyContent>
        </Empty>
      </CardContent>
    </Card>
  );
}
```

### Usage

```tsx
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { TimerIcon } from "@robomous/ui-core/icons";

export function NoRuns() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TimerIcon />
        </EmptyMedia>
        <EmptyTitle>No training runs yet</EmptyTitle>
        <EmptyDescription>Start a run to fine-tune detector-v3.2.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Start a run</Button>
      </EmptyContent>
    </Empty>
  );
}
```

> **Note: The dashed border is opt-in**
>
> `Empty` sets `border-dashed` but no border width, so by itself it draws no edge. Add `border` to
> make it read as an empty container, and leave it off when the panel already sits inside a card
> or a bordered list.

### Composition

```text
Empty
├─ EmptyHeader
│  ├─ EmptyMedia            variant="default" | "icon"
│  ├─ EmptyTitle
│  └─ EmptyDescription
└─ EmptyContent             optional, the action or actions
```

### Examples

#### Icon media

`EmptyMedia` with `variant="icon"` sets the icon in a muted square, the usual mark for a first-run
state. `EmptyContent` holds the action that resolves the panel, so the way forward is the last thing
the reader sees.

Demo `examples/catalog/src/demos/empty/icon.tsx`:

```tsx
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { PlusIcon, TimerIcon } from "@robomous/ui-core/icons";

/** `EmptyMedia` `variant="icon"` sets the icon in a muted square; `EmptyContent` holds the one action that resolves the panel. */
export default function Icon() {
  return (
    <Empty className="w-full max-w-md border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TimerIcon />
        </EmptyMedia>
        <EmptyTitle>No training runs yet</EmptyTitle>
        <EmptyDescription>
          Start a run to fine-tune detector-v3.2 on your latest batch.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>
          <PlusIcon data-icon="inline-start" />
          Start a run
        </Button>
      </EmptyContent>
    </Empty>
  );
}
```

#### Default media

`variant="default"` leaves the icon unstyled, for a larger mark that carries the panel on its own
rather than sitting in a chip. Size and colour come from the icon's own `className`.

Demo `examples/catalog/src/demos/empty/default-media.tsx`:

```tsx
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@robomous/ui-core";
import { CameraIcon } from "@robomous/ui-core/icons";

/** `variant="default"` leaves the icon unstyled, for a larger mark that carries the panel on its own instead of sitting in a chip. */
export default function DefaultMedia() {
  return (
    <Empty className="w-full max-w-md border border-dashed">
      <EmptyHeader>
        <EmptyMedia>
          <CameraIcon className="size-10 text-muted-foreground" />
        </EmptyMedia>
        <EmptyTitle>No camera feeds at Monterrey DC-2</EmptyTitle>
        <EmptyDescription>Connect a camera to start streaming into this site.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
```

#### More than one way in

When there are two real routes forward, put both in `EmptyContent`. Make the first the primary
action and the second an `outline` button, so the choice has an obvious default.

Demo `examples/catalog/src/demos/empty/actions.tsx`:

```tsx
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { DatabaseIcon, UploadIcon } from "@robomous/ui-core/icons";

/** Two ways in: the primary action first, a quieter alternative beside it. */
export default function Actions() {
  return (
    <Empty className="w-full max-w-md border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <DatabaseIcon />
        </EmptyMedia>
        <EmptyTitle>No datasets yet</EmptyTitle>
        <EmptyDescription>
          Upload frames from this machine, or connect a bucket to import them in place.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        <Button>
          <UploadIcon data-icon="inline-start" />
          Upload frames
        </Button>
        <Button variant="outline">Connect a bucket</Button>
      </EmptyContent>
    </Empty>
  );
}
```

#### No results

A filtered list that matches nothing is not an error. Say why it is empty and offer to undo the
cause, here a `Clear filters` button. A panel with nothing to do can leave `EmptyContent` out.

Demo `examples/catalog/src/demos/empty/no-results.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const events = [
  {
    id: "1",
    who: "Daniel Okafor",
    initials: "DO",
    photo: "/assets/people/daniel-okafor.svg",
    text: "exported batch 0412 as COCO JSON",
    time: "2m ago",
  },
  {
    id: "2",
    who: "Sofia Brennan",
    initials: "SB",
    photo: "/assets/people/sofia-brennan.svg",
    text: "approved 212 annotations in batch 0411",
    time: "3h ago",
  },
  {
    id: "3",
    who: "Hannah Kim",
    initials: "HK",
    photo: "/assets/people/hannah-kim.svg",
    text: "rotated key rk_live_4f2a",
    time: "Oct 28",
  },
];

/** A filtered list with no matches: explain why it is empty, and let the reader undo the cause. */
export default function NoResults() {
  const [filtered, setFiltered] = useState(true);

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle>Activity</CardTitle>
        <div className="flex items-center gap-1.5">
          {filtered ? (
            <>
              <Badge variant="secondary">Member: Mei Tanaka</Badge>
              <Badge variant="outline">Last 7 days</Badge>
            </>
          ) : (
            <Button variant="ghost" size="xs" onClick={() => setFiltered(true)}>
              Apply filters
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {filtered ? (
          <Empty className="border py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchIcon />
              </EmptyMedia>
              <EmptyTitle>No events match these filters</EmptyTitle>
              <EmptyDescription>Try a different member, or widen the date range.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" size="sm" onClick={() => setFiltered(false)}>
                Clear filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ul className="flex flex-col divide-y text-sm">
            {events.map(({ id, who, initials, photo, text, time }) => (
              <li key={id} className="flex items-center gap-3 py-2.5">
                <Avatar size="sm">
                  <AvatarImage src={photo} alt={who} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium">{who}</span> {text}
                </span>
                <span className="text-muted-foreground">{time}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
```

#### Compact

`Empty` is generous by default, with `py-16`. Inside a popover, a sidebar or a small card, override
the padding with `className` and shrink the title to match the surface around it.

Demo `examples/catalog/src/demos/empty/compact.tsx`:

```tsx
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";

/** In a small surface, trim the padding with `className` and the panel shrinks to fit. */
export default function Compact() {
  return (
    <div className="w-full max-w-xs rounded-lg border">
      <div className="border-b px-3 py-2 text-sm font-medium">Notifications</div>
      <Empty className="px-4 py-8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BellIcon />
          </EmptyMedia>
          <EmptyTitle className="text-sm">You're all caught up</EmptyTitle>
          <EmptyDescription>Run and fleet alerts will land here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
```

### Guidelines

**Do**

- Name what is missing in the title: "No training runs yet".
- Use the description to say why it matters or how to fill it, in one sentence.
- Offer one primary action that creates the first item.
- Explain a filtered-empty list differently from a never-filled one.

**Don't**

- Don't leave a list blank with no explanation.
- Don't use an empty state to report a failure; use `ErrorMessage` or an `Alert`.
- Don't put several competing buttons of the same weight in `EmptyContent`.
- Don't write "Nothing here"; tell the reader what would be here.

### Accessibility

`Empty` is a set of plain `div`s, with no role of its own: the title and description are read as
ordinary text in the document flow. That makes the copy do the work, so it should make sense without
the icon. The icon inside `EmptyMedia` is decorative, and any action in `EmptyContent` is a normal
button or link in the tab order.

## Related

- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
- [Card](card.md): A bounded surface for a header, a body and a footer, all sharing one spacing scale that a single `size` prop tightens at once.
- [Table](table.md): A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.
- [Alert](alert.md): An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.
