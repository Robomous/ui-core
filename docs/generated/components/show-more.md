# ShowMore

> A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest. It opens and closes by animating its height, and keeps the control where the reader is.

```tsx
import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** native HTML
- **Source:** `src/components/show-more.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

A long region, such as notes, a description or activity, may be wanted but is not needed first, so part of it shows with a control for the rest.

## When not to use

For separate, titled sections, use Accordion. For a panel of fixed height that scrolls, use ScrollArea.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ShowMore` | `show-more` | A long region shown in part, with one control to reveal the rest. The content keeps its place in the document while collapsed — clipped, not removed — so find-in-page and a screen reader still reach it. It opens and closes by animating its height, and while it is open the control sticks to the bottom of the viewport, so it is in reach from anywhere in the text. |
| `ShowMoreContent` | `show-more-content` | The region. Collapsed, it stops at `collapsedHeight` and fades out over its last lines, which says "this continues" without a word. Opening and closing animate the height and the fade together, and a press halfway turns the motion around from where it is. What lies below the fold is out of the tab order while collapsed (`tabindex="-1"`), though it stays in the document and in the accessibility tree. |
| `ShowMoreTrigger` | `show-more-trigger` | The control: a small pill on a hairline that runs the width of the region, so it reads as a fold in the content rather than one more button in it. While the rest is shown it sticks to the bottom of the viewport. |

## API

### ShowMore

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Whether the rest is shown, to control it. Pair it with `onOpenChange`. |
| `defaultOpen` | `boolean` | `false` | Whether the rest starts shown, when not controlled. |
| `onOpenChange` | `(open: boolean) => void` | — | Runs with the new state when the reader presses the control. |
| `anchor` | `boolean` | `true` | Keeps the reader where they are. While the rest is shown, the control sticks to the bottom of the viewport, and closing scrolls the page along with the collapse so the control stays under the pointer. Turn it off where the control must not stick, such as inside a region that scrolls under a fixed footer, or where the page must not be scrolled for the reader. The wash behind the sticky control is the page's colour. On another surface, such as a Card, a Popover or a Sheet, set `--show-more-surface` on `ShowMore` to that surface's role, for example `className="[--show-more-surface:var(--card)]"`. |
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
> Collapsed content stays in the document and in the accessibility tree, so find-in-page and screen
> readers still reach it. A link or field that starts below the fold gets `tabindex="-1"`, so Tab
> skips it, since a reader could not see where focus went; it is restored once the region is open.
> If the rest must be out of reach altogether, this is the wrong component; use `Collapsible`,
> whose closed region is `inert`.

### Composition

```text
ShowMore
├─ ShowMoreContent   collapsedHeight
└─ ShowMoreTrigger   moreLabel / lessLabel
```

`anchor` on `ShowMore` (on by default) is the one prop that changes how it behaves around the
reader; see *Staying in place* below.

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

#### Staying in place

Two promises about the viewport, both on by default and both switched off by `anchor={false}`. While
the rest is shown, the control sticks to the bottom of the viewport on a short wash of the page
colour, so it is in reach from anywhere in a long text and the reader never scrolls back to the
bottom to close it. And closing scrolls the page along with the collapse, so the control ends up
where the pointer already is, instead of the page jumping to somewhere the reader did not choose.
A wheel, touch or key press from the reader ends that correction at once.

Demo `examples/catalog/src/demos/show-more/anchored.tsx`:

```tsx
import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

const paragraphs = [
  "At 09:42 AMR-07 stopped in aisle B-14 while carrying wave 318, forty-two order lines bound for packing station 3. It reported a persistent obstacle and refused the alternative route the planner proposed.",
  "The aisle cameras show a pallet of shrink-wrapped stock fouling the lane by 40 cm. AMR-02 and AMR-11 queued behind it for six minutes, which delayed three waves and left station 3 without work between 09:44 and 09:51.",
  "The retry threshold for a blocked lane (3) ran out before the aisle cleared, and the safety interlock needs a manual restart. Nothing in the planner could have cleared it from the console.",
  "An operator removed the pallet at 09:46, but the robot did not resume: the interlock held it until a remote restart from the console at 09:51. AMR-07 finished the wave at 09:58.",
  "Raising the retry threshold to 5 in pick-route-v3 would have covered this case. Letting the robot resume on its own once the lidar confirms the aisle has been clear for ten seconds would cover the next one.",
  "Neither change touches the safety interlock itself. Both ship behind a flag in staging first, and both are measured against the last thirty days of blocked-lane events before they reach a warehouse.",
  "Three earlier incidents share the same shape: a short obstruction, a retry budget spent in under a minute, and a restart that only a person at the console could issue. They are linked from the incident record.",
  "Until the change ships, the night shift has a one-line runbook: clear the lane, confirm on the camera, restart from the console.",
];

/**
 * While the rest is shown, the control sticks to the bottom of the viewport, so it is in reach from
 * anywhere in a long text. Closing scrolls the page with the collapse, so the control stays under
 * the pointer instead of the page jumping.
 */
export default function Anchored() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <ShowMore>
        <ShowMoreContent className="flex flex-col gap-3 text-sm/6">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p>
            <a href="#incident-record" className="underline underline-offset-3">
              Read the incident record
            </a>
          </p>
        </ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>
      <p className="rounded-lg border p-3 text-sm text-muted-foreground">
        What follows the text moves with it, never in a single jump.
      </p>
    </div>
  );
}
```

While the rest is shown, a link focused with Tab inside the text is scrolled clear of the sticky
control, so the control never covers the element that has focus.

The wash is the colour of the page. Where the region sits on another surface, such as a Card, a
Popover, a Sheet or a muted panel, set `--show-more-surface` on `ShowMore` to that surface's role,
or the wash shows as a band:

```tsx
<ShowMore className="[--show-more-surface:var(--card)]">…</ShowMore>
```

Demo `examples/catalog/src/demos/show-more/card.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ShowMore,
  ShowMoreContent,
  ShowMoreTrigger,
} from "@robomous/ui-core";

/**
 * The wash under the sticky control is the colour of the page unless told otherwise, so on a Card
 * `--show-more-surface` names the card's own, and the wash does not show as a band.
 */
export default function InCard() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Release notes</CardTitle>
        <CardDescription>What changed in 0.7.</CardDescription>
      </CardHeader>
      <CardContent>
        <ShowMore className="[--show-more-surface:var(--card)]">
          <ShowMoreContent collapsedHeight="5rem" className="flex flex-col gap-2">
            <p>
              Disclosures animate their height with the grid, so a region of any size opens in the
              same time and never leaves a frame at the wrong size.
            </p>
            <p>
              The trigger of a long region sticks to the bottom of the viewport while it is open, on
              a wash of the surface the region sits on.
            </p>
            <p>
              Closing scrolls the page along with the collapse, so the control stays under the
              pointer instead of the page jumping to somewhere the reader did not choose.
            </p>
            <p>
              Links below the fold leave the tab order while it is collapsed, and come back once it
              is open.
            </p>
          </ShowMoreContent>
          <ShowMoreTrigger />
        </ShowMore>
      </CardContent>
    </Card>
  );
}
```

Turn `anchor` off where the control must not stick, such as in a region that scrolls under a fixed
footer, or where the page must never be scrolled for the reader. The height still animates.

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
- Leave `anchor` on for long regions; turn it off only where a sticky control would be in the way.

**Don't**

- Don't hide what a reader needs to act; show it in full.
- Don't use it for separate, titled sections; that is `Accordion`.
- Don't set `collapsedHeight` larger than the content; the trigger would do nothing.
- Don't use it for a scrollable panel; give that region a height and use `ScrollArea`.

### Accessibility

The trigger is a `button` with `aria-expanded` and `aria-controls` pointing at the content, so
assistive tech announces both its state and what it reveals. The content is never hidden from the
accessibility tree. While collapsed, a link or field that starts below the fold takes
`tabindex="-1"`, so Tab never lands on something the reader cannot see, while a screen reader still
reads its text; the original `tabindex` is restored once the region is open. While it is open and
anchored, a focused element is scrolled clear of the sticky control (WCAG 2.4.11).
Under `prefers-reduced-motion` the height changes in one frame, and the control still keeps its
place on screen when it closes.

| Key | Action |
| --- | --- |
| Enter / Space | Expands or collapses the region. |
| Tab | Moves focus to the trigger. |

## Related

- [Collapsible](collapsible.md): One trigger and one region that opens and closes without moving what follows in one frame, for a disclosure that is not a stack of headings.
- [Accordion](accordion.md): A stack of headings that each disclose a region. The arrows, Home and End move between them; `type` decides whether one or many stay open.
- [ScrollArea](scroll-area.md): A scroll region with its own thin, themeable scrollbar. The viewport inside it is the actual scroll container, not the root element you size.
