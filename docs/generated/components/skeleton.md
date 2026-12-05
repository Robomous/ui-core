# Skeleton

> A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.

```tsx
import { Skeleton } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/skeleton.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Content with a known shape, such as cards, rows or a table, is on its way, and a placeholder should hold its place.

## When not to use

For a wait with no shape, use Spinner. For a list that has loaded and has nothing in it, use Empty.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Skeleton` | `skeleton` | — |

## API

### Skeleton

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/skeleton/overview.tsx`:

```tsx
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@robomous/ui-core";
import { RefreshCwIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

/** A dataset card with an image slot: the placeholder takes the exact shape of the content, so nothing moves when the data lands. */
export default function Overview() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 2200);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Card className="w-full max-w-sm" aria-busy={loading}>
      <div className="p-(--card-spacing) pb-0">
        {loading ? (
          <Skeleton className="aspect-video w-full rounded-lg" />
        ) : (
          <img
            src="/assets/frames/dock.svg"
            alt="Loading dock A at Monterrey DC-2, pallets staged by the roll-up doors"
            className="aspect-video w-full rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
        )}
      </div>
      <CardHeader>
        {loading ? (
          <>
            <Skeleton className="h-4 w-36" />
            <Skeleton className="mt-1 h-3 w-52" />
          </>
        ) : (
          <>
            <CardTitle className="font-mono">pallet-detection</CardTitle>
            <CardDescription className="tabular-nums">
              18,204 frames · 41 batches · updated Oct 28
            </CardDescription>
          </>
        )}
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3">
        {loading ? (
          <div className="flex gap-1.5">
            <Skeleton className="h-5 w-14 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        ) : (
          <div className="flex gap-1.5">
            <Badge variant="quiet">boxes</Badge>
            <Badge variant="quiet">5 classes</Badge>
          </div>
        )}
        <Button variant="outline" size="sm" disabled={loading} onClick={() => setLoading(true)}>
          <RefreshCwIcon data-icon="inline-start" />
          Reload
        </Button>
      </CardContent>
    </Card>
  );
}
```

### Usage

```tsx
import { Skeleton } from "@robomous/ui-core";

export function ModelSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-32 w-full rounded-lg" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
}
```

> **Note: A skeleton has no shape of its own**
>
> Every size and radius comes from `className`, so an unstyled `Skeleton` is an empty box. Copy the
> dimensions of the content it replaces: a line is `h-4` and a width, an avatar is `size-10 rounded-full`.

### Composition

```text
Skeleton     one pulsing block, composed into the shape of the content
```

### Examples

#### Card

A preview above two caption lines. Use `aspect-video` or another ratio on media instead of a fixed
height, so the placeholder scales with its container exactly as the image will.

Demo `examples/catalog/src/demos/skeleton/card.tsx`:

```tsx
import { Card, CardContent, Skeleton } from "@robomous/ui-core";

/** A card-shaped placeholder: a camera frame above a title, a meta line and two status pills. */
export default function CardSkeleton() {
  return (
    <Card className="w-full max-w-xs" aria-busy="true">
      <CardContent className="flex flex-col gap-4">
        <Skeleton className="aspect-video w-full rounded-lg" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-14 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}
```

#### List rows

An avatar beside two lines, repeated for a members list still loading. Show roughly as many rows as
you expect, so the page does not grow or collapse when real data arrives.

Demo `examples/catalog/src/demos/skeleton/text.tsx`:

```tsx
import { Card, CardContent, CardHeader, CardTitle, Skeleton } from "@robomous/ui-core";

/** Row placeholders: an avatar beside two lines, repeated for a members list that is still loading. */
export default function Text() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Annotation team</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4" aria-busy="true">
        {[
          ["w-2/5", "w-3/5"],
          ["w-1/2", "w-2/3"],
          ["w-1/3", "w-1/2"],
        ].map(([name, role], row) => (
          <div key={row} className="flex items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className={`h-4 ${name}`} />
              <Skeleton className={`h-3 ${role}`} />
            </div>
            <Skeleton className="h-5 w-12 rounded-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
```

#### Paragraph

Text is a stack of lines, with the last one shorter. Give lines different widths and they read as
prose, where a column of equal bars reads as a loading error.

Demo `examples/catalog/src/demos/skeleton/paragraph.tsx`:

```tsx
import { Skeleton } from "@robomous/ui-core";

/** A paragraph: full lines with a shorter last one, so the block reads as text and not as a bar. */
export default function Paragraph() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl border p-4" aria-busy="true">
      <Skeleton className="h-5 w-2/5" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-4/5" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/5" />
      </div>
    </div>
  );
}
```

#### Table

Keep real headings, since they are known, and put skeletons only in the cells that wait for data.
The columns hold their widths, and the table does not jump when rows load.

Demo `examples/catalog/src/demos/skeleton/table.tsx`:

```tsx
import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";

/** Keep the real header and replace only the cells that wait on data, so the columns don't move later. */
export default function TableSkeleton() {
  return (
    <div className="w-full max-w-lg">
      <Table aria-busy="true">
        <TableHeader>
          <TableRow>
            <TableHead>Run</TableHead>
            <TableHead>Model</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">mAP</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[0, 1, 2, 3].map((row) => (
            <TableRow key={row}>
              <TableCell>
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-28" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-16 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="ml-auto h-4 w-10" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

### Guidelines

**Do**

- Match the real layout: same height, width, radius and spacing as the content.
- Mark the loading region with `aria-busy` so assistive technology knows it will change.
- Show skeletons for content with a known shape, such as cards, rows and tables.
- Vary line widths so text placeholders look like text.

**Don't**

- Don't use skeletons for a wait you can't shape; use a `Spinner`.
- Don't animate a skeleton for content that failed to load; show an error or an empty state.
- Don't show more placeholder rows than the page will realistically hold.
- Don't leave a skeleton up with no timeout.

### Accessibility

A `Skeleton` is a plain, silent `div`: it has no role and announces nothing, which is right for a
decoration. Mark the region that is loading with `aria-busy="true"` and clear it when the content
lands. The pulse is a CSS animation that collapses under `prefers-reduced-motion`.

## Related

- [Spinner](spinner.md): A spinning loading glyph that announces itself as Loading. There is no `isPending` prop on Button, so a Spinner is composed into it directly.
- [Progress](progress.md): A determinate progress bar. `value` fills it by its share of `max` (100 unless you say otherwise) and feeds `aria-valuenow`; completion is an amount, not a polarity, so there is no variant.
- [LoadingDots](loading-dots.md): Three breathing dots for work running in the background, set inline after the words that name it.
- [Empty](empty.md): The panel that says what is missing and what to do about it, in place of a blank list.
