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
| `label` | `string` | `"Loading"` | The accessible name of the spinner, read by assistive technology: what is loading. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/spinner/overview.tsx`:

```tsx
import { Spinner } from "@robomous/ui-core";

/** A bare `Spinner` is a `role="status"` region labelled "Loading". */
export default function Overview() {
  return <Spinner />;
}
```

### Usage

```tsx
import { Spinner } from "@robomous/ui-core";

export function SyncStatus() {
  return (
    <p className="flex items-center gap-2 text-muted-foreground">
      <Spinner />
      Syncing changes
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
import { Spinner } from "@robomous/ui-core";

/** Beside a line of text: the words say what is loading, the spinner says it is still going. */
export default function Default() {
  return (
    <div className="flex flex-col gap-3 text-muted-foreground">
      <p className="flex items-center gap-2">
        <Spinner />
        Syncing changes
      </p>
      <p className="flex items-center gap-2">
        <Spinner aria-label="Loading comments" />
        Loading comments
      </p>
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
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled>
        <Spinner data-icon="inline-start" />
        Saving…
      </Button>
      <Button variant="outline" disabled>
        <Spinner data-icon="inline-start" />
        Loading…
      </Button>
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
import { Button, Spinner } from "@robomous/ui-core";
import { useEffect, useState } from "react";

/** A region with nothing to show yet: centre the spinner in the space the content will take, and give it a name. */
export default function Panel() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex h-32 items-center justify-center rounded-md border border-dashed">
        {loading ? (
          <Spinner aria-label="Loading content" className="size-5 text-muted-foreground" />
        ) : (
          <span className="text-muted-foreground">Content loaded</span>
        )}
      </div>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        Reload
      </Button>
    </div>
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
set, so mounting one is announced politely. Pass `label` to name what is loading, or to say it in
another language. The
spin is plain CSS animation, which the stylesheet collapses under `prefers-reduced-motion`, so the
text beside it should always say what is going on.

## Related

- [AsciiLoader](ascii-loader.md): Compact character loaders for work in flight, set inline with the words that name it. Frame spinners, a glyph wave for an assistant that is thinking, and a bar whose leading cell rolls through partial glyphs.
- [Progress](progress.md): A progress indicator that fills by `value` over `max` and feeds `aria-valuenow`. A `label` names it and brings the overall percent; `stages` names the steps, each with its own percent; `type` draws it as a bar, segments or a ring. The value moves on a spring that keeps up with bursts.
- [Skeleton](skeleton.md): A loading placeholder, an `animate-pulse` block shaped by the `className` you give it, standing in for content that has not arrived yet.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
