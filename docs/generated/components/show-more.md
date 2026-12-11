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
| `open` | `boolean` | — | Whether the rest is shown, to control it. Pair it with `onOpenChange`. |
| `defaultOpen` | `boolean` | `false` | Whether the rest starts shown, when not controlled. |
| `onOpenChange` | `(open: boolean) => void` | — | Runs with the new state when the reader presses the control. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ShowMoreContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `collapsedHeight` | `string` | `"8rem"` | Any CSS length. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ShowMoreTrigger

Accepts everything `Omit<React.ComponentProps<"button">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `moreLabel` | `React.ReactNode` | `"Show more"` | The control's label while the rest is hidden. |
| `lessLabel` | `React.ReactNode` | `"Show less"` | The control's label while the rest is shown. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

/** The region stops at `collapsedHeight` and fades; the trigger on its hairline reveals the rest. */
export default function Overview() {
  return (
    <ShowMore className="w-full max-w-md">
      <ShowMoreContent collapsedHeight="4.5rem" className="flex flex-col gap-2">
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt
          ut labore et dolore magna aliqua.
        </p>
        <p>
          Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
          commodo consequat.
        </p>
        <p>
          Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat
          nulla pariatur.
        </p>
      </ShowMoreContent>
      <ShowMoreTrigger />
    </ShowMore>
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
import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

/** `ShowMoreContent` stops at `collapsedHeight` and fades over its last lines; the trigger reveals the rest. */
export default function Default() {
  return (
    <ShowMore className="w-full max-w-md">
      <ShowMoreContent collapsedHeight="6rem" className="flex flex-col gap-2">
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt
          ut labore et dolore magna aliqua.
        </p>
        <p>
          Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
          commodo consequat.
        </p>
        <p>
          Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat
          nulla pariatur.
        </p>
        <p>
          Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit
          anim id est laborum.
        </p>
      </ShowMoreContent>
      <ShowMoreTrigger />
    </ShowMore>
  );
}
```

#### Chips

`collapsedHeight` is any CSS length, so it can fit a row count rather than a text length: two rows
of chips here. Put the hidden count in `moreLabel` when you know it, because "Show 6 more tags"
promises exactly what the click will do.

Demo `examples/catalog/src/demos/show-more/tags.tsx`:

```tsx
import { Badge, ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

const tags = Array.from({ length: 16 }, (_, index) => `Tag ${index + 1}`);

/** `collapsedHeight` is any CSS length: two rows of chips, with the hidden count in the label. */
export default function Tags() {
  return (
    <ShowMore className="w-full max-w-sm">
      <ShowMoreContent collapsedHeight="3.25rem" className="flex flex-wrap gap-1.5">
        {tags.map((name) => (
          <Badge key={name} variant="outline" className="w-16 justify-center">
            {name}
          </Badge>
        ))}
      </ShowMoreContent>
      <ShowMoreTrigger moreLabel="Show 6 more tags" lessLabel="Show fewer" />
    </ShowMore>
  );
}
```

#### Code and traces

Monospace output clips the same way. Name what is behind the fold in the labels, such as "Show
full output", so the trigger reads as an action and not a toggle.

Demo `examples/catalog/src/demos/show-more/trace.tsx`:

```tsx
import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

const output = `Error: something went wrong
  at run (index.ts:12:5)
  at main (index.ts:30:3)
  at start (index.ts:41:1)
  at Object.<anonymous> (index.ts:48:1)
  at Module._compile (node:internal:1256:14)`;

/** Monospace content clips the same way; labels can name what is hidden instead of saying "more". */
export default function Trace() {
  return (
    <ShowMore className="w-full max-w-md">
      <ShowMoreContent collapsedHeight="4.5rem">
        <pre className="font-mono text-[0.6875rem] leading-relaxed whitespace-pre-wrap text-muted-foreground">
          {output}
        </pre>
      </ShowMoreContent>
      <ShowMoreTrigger moreLabel="Show full output" lessLabel="Hide output" />
    </ShowMore>
  );
}
```

#### A list

For a list, control `open` and slice the data yourself instead of using `ShowMoreContent`: the
trigger takes its own labels and reports changes through `onOpenChange`. Slicing means the
hidden rows are not rendered, which is the right trade for long or costly lists.

Demo `examples/catalog/src/demos/show-more/list.tsx`:

```tsx
import { ShowMore, ShowMoreTrigger } from "@robomous/ui-core";
import { useState } from "react";

const items = Array.from({ length: 6 }, (_, index) => `Item ${index + 1}`);

/** Without `ShowMoreContent`, the trigger drives a list the caller slices itself. */
export default function List() {
  const [open, setOpen] = useState(false);
  const shown = open ? items : items.slice(0, 3);

  return (
    <ShowMore open={open} onOpenChange={setOpen} className="w-full max-w-md">
      <ul className="flex flex-col divide-y">
        {shown.map((item) => (
          <li key={item} className="py-2.5">
            {item}
          </li>
        ))}
      </ul>
      <ShowMoreTrigger moreLabel={`Show ${items.length - 3} more`} lessLabel="Show fewer" />
    </ShowMore>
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

- [Collapsible](collapsible.md): One trigger and one region that opens and closes without moving what follows in one frame, for a disclosure that is not a stack of headings.
- [Accordion](accordion.md): A stack of headings that each disclose a region. The arrows, Home and End move between them; `type` decides whether one or many stay open.
- [ScrollArea](scroll-area.md): A scroll region with its own thin, themeable scrollbar. The viewport inside it is the actual scroll container, not the root element you size.
