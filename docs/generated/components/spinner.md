# Spinner

> A spinning loading glyph that announces itself as Loading. There is no `isPending` prop on Button, so a Spinner is composed into it directly.

```tsx
import { Spinner } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/spinner.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Work of unknown length is running and the reader needs a sign of it, such as in a button that was just pressed.

## When not to use

For work you can measure, use Progress. For content with a known shape, use Skeleton.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Spinner` | `spinner` | — |

## API

### Spinner

Accepts everything `React.ComponentProps<"svg">` does, plus:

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

Demo `examples/catalog/src/demos/spinner/overview.tsx`:

```tsx
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Spinner,
} from "@robomous/ui-core";

/** A background job in a list: the spinner takes the media slot, so the row reads as work in progress. */
export default function Overview() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="icon">
        <Spinner aria-label="Extracting frames" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Extracting frames</ItemTitle>
        <ItemDescription className="tabular-nums">
          walkthrough-04.mp4 · 1,240 of 3,600 · about a minute left
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">
          Cancel
        </Button>
      </ItemActions>
    </Item>
  );
}
```

### Usage

```tsx
import { Spinner } from "@robomous/ui-core";

export function SyncStatus() {
  return (
    <p className="flex items-center gap-2 text-muted-foreground">
      <Spinner />
      Syncing telemetry from rb-07
    </p>
  );
}
```

> **Note: Say what is loading when there is more than one**
>
> Each `Spinner` is a `role="status"` region labelled "Loading". Pass your own `aria-label`, such as
> `Loading detections`, so a page with several spinners does not repeat the same word.

### Composition

```text
Spinner      a lucide glyph with role="status"
```

### Examples

#### With text

The most common use: a short line that names the work, with the spinner in front. The text carries
the meaning for everyone; the spinner only shows the wait is not over.

Demo `examples/catalog/src/demos/spinner/default.tsx`:

```tsx
import { Avatar, AvatarFallback, AvatarImage, Spinner } from "@robomous/ui-core";

const robots = [
  { id: "rb-07", image: "/assets/robots/atlas.svg" },
  { id: "rb-12", image: "/assets/robots/kestrel.svg" },
];

/** Beside a line of text: the words say what is loading, the spinner says it is still going. */
export default function Default() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3 rounded-xl border p-4">
      {robots.map(({ id, image }) => (
        <div key={id} className="flex items-center gap-2 text-muted-foreground">
          <img
            src={image}
            alt=""
            className="size-6 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
          <span className="flex-1">Syncing telemetry from {id}</span>
          <Spinner />
        </div>
      ))}
      <div className="flex items-center gap-2 border-t pt-3 text-muted-foreground">
        <Avatar size="sm">
          <AvatarImage src="/assets/people/sofia-brennan.svg" alt="Sofia Brennan" />
          <AvatarFallback>SB</AvatarFallback>
        </Avatar>
        <span>
          <span className="font-medium text-foreground">Sofia Brennan</span> is checking in from
          Monterrey DC-2
        </span>
      </div>
    </div>
  );
}
```

#### In a button

`Button` has no `isPending` prop. Compose a `Spinner` into it with `data-icon="inline-start"` and
disable the button yourself, so a press cannot fire twice. Change the label to say what is happening.

Demo `examples/catalog/src/demos/spinner/in-button.tsx`:

```tsx
import { Button, Spinner } from "@robomous/ui-core";

/** There is no isPending prop: compose a Spinner into the Button and disable it yourself. */
export default function InButton() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl border p-4">
      <div className="flex items-center gap-3">
        <img
          src="/assets/frames/floor.svg"
          alt=""
          loading="lazy"
          className="size-10 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col">
          <span className="font-medium">Deploy detector-v3.2</span>
          <span className="text-muted-foreground">Monterrey DC-2 · 8 cameras</span>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" disabled>
          Cancel
        </Button>
        <Button size="sm" disabled>
          <Spinner data-icon="inline-start" />
          Deploying
        </Button>
      </div>
    </div>
  );
}
```

#### Sizes and colour

The default is `size-4`. Use `className` to resize it with a `size-*` utility; it takes the text
colour, so a muted or primary tone is a plain colour utility. Match the size to the type beside it.

Demo `examples/catalog/src/demos/spinner/sizes.tsx`:

```tsx
import { Spinner } from "@robomous/ui-core";

const sizes = [
  { label: "size-3", className: "size-3" },
  { label: "default", className: undefined },
  { label: "size-6", className: "size-6" },
  { label: "size-8 muted", className: "size-8 text-muted-foreground" },
  { label: "size-8 primary", className: "size-8 text-primary" },
];

/** The size and colour come from `className`: `size-*` for the glyph, and the text colour for the stroke. */
export default function Sizes() {
  return (
    <div className="flex w-fit items-end gap-8">
      {sizes.map(({ label, className }) => (
        <div key={label} className="flex flex-col items-center gap-3">
          <Spinner className={className} />
          <span className="text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}
```

#### In a panel

When a region has nothing to show yet, centre a spinner in the space the content will fill, so
nothing shifts when it arrives. When you know the shape of the content, prefer a `Skeleton`.

Demo `examples/catalog/src/demos/spinner/panel.tsx`:

```tsx
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Spinner,
} from "@robomous/ui-core";
import { RefreshCwIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

const detections = [
  {
    label: "forklift",
    score: "0.94",
    box: "top-[36.2%] left-[51%] h-[15.1%] w-[4.2%] border-warning",
  },
  {
    label: "person",
    score: "0.88",
    box: "top-[40%] left-[56.5%] h-[17.2%] w-[3.9%] border-success",
  },
];

/** A region with nothing to show yet: centre the spinner in the space the content will take, and give it a name. */
export default function Panel() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Latest frame · cam-a12</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-md border border-dashed">
          {loading ? (
            <Spinner aria-label="Loading frame" className="size-5 text-muted-foreground" />
          ) : (
            <img
              src="/assets/frames/aisle.svg"
              alt="Racking aisle with a forklift and a worker, each boxed"
              className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
          )}
          {loading
            ? null
            : detections.map(({ label, box }) => (
                <div key={label} className={`absolute rounded-sm border-2 ${box}`} />
              ))}
        </div>
        <div className="flex min-h-5 flex-wrap gap-1.5">
          {loading
            ? null
            : detections.map(({ label, score }) => (
                <Badge key={label} variant="quiet" className="tabular-nums">
                  {label} · {score}
                </Badge>
              ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          disabled={loading}
          onClick={() => setLoading(true)}
        >
          <RefreshCwIcon data-icon="inline-start" />
          Reload
        </Button>
      </CardContent>
    </Card>
  );
}
```

### Guidelines

**Do**

- Pair it with words that name the work: "Syncing telemetry", "Exporting COCO".
- Disable the control that started the work while the spinner runs.
- Pass an `aria-label` when more than one spinner can be on screen.
- Reserve the space the result will take so the layout doesn't jump.

**Don't**

- Don't use it when you know the progress; show a `Progress` bar.
- Don't leave a spinner running with no timeout and no way out.
- Don't show one for work shorter than a moment; it will only flicker.
- Don't use it as the only sign of a state; add text.

### Accessibility

`Spinner` renders the lucide `Loader2` glyph with `role="status"` and `aria-label="Loading"` already
set, so mounting one is announced politely. Override `aria-label` to name what is loading. The
spin is plain CSS animation, which the stylesheet collapses under `prefers-reduced-motion`, so the
text beside it should always say what is going on.

## Related

- [LoadingDots](loading-dots.md): Three breathing dots for work running in the background, set inline after the words that name it.
- [Progress](progress.md): A determinate progress bar. `value` fills it by its share of `max` (100 unless you say otherwise) and feeds `aria-valuenow`; completion is an amount, not a polarity, so there is no variant.
- [Skeleton](skeleton.md): A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
