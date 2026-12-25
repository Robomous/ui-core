# ScrollArea

> A scroll region with its own thin, themeable scrollbar. The viewport inside it is the actual scroll container, not the root element you size.

```tsx
import { ScrollArea, ScrollBar } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** Radix ScrollArea
- **Source:** `src/components/scroll-area.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

A box of fixed size holds more than fits, such as a log, a side panel or a list inside a card, and its scrollbar should match the theme.

## When not to use

For the whole page, leave the browser's own scrollbar. To reveal the rest of a region with a button, use ShowMore.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ScrollArea` | `scroll-area`, `scroll-area-viewport` | A scroll region with a styled scrollbar. The viewport fades the edge that still has content behind it (`fade`, vertical by default; `"x"` for a horizontal strip, `"none"` to keep hard edges), and only once the content overflows. The focus ring sits on the root, because the fade's mask would erase one drawn on the viewport. A keyboard can scroll it: while the content overflows and holds nothing Tab already reaches, the viewport takes a tab stop of its own, and the arrow, Page and Home/End keys scroll it. Name it with `aria-label` or `aria-labelledby`, which land on the viewport and make it a `region`. The viewport is the element that scrolls, and the root is not: `ref` and the rest of the props (including `onScroll`, which never fires from the viewport) go to the root. To reach the scroller, for scroll-to-bottom, infinite scroll or position logic, use `viewportRef` and `onViewportScroll`. |
| `ScrollBar` | `scroll-area-scrollbar`, `scroll-area-thumb` | — |

## API

### ScrollArea

Accepts everything `React.ComponentProps<typeof ScrollAreaPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `fade` | `"y" \| "x" \| "none"` | `"y"` | Which axis fades at the edge that can still scroll. |
| `viewportRef` | `React.Ref<HTMLDivElement>` | — | A ref to the viewport, the element that actually scrolls (`scrollTop`, `scrollTo`, `scrollIntoView` on a child). `ref` points at the root, which does not scroll. |
| `onViewportScroll` | `React.UIEventHandler<HTMLDivElement>` | — | Called when the viewport scrolls. `onScroll` on the root never fires, because scroll events do not bubble from the viewport. |
| `"aria-label"` | `string` | — | Names the scrolling region for assistive technology, and turns it into a `region`. Pass it here rather than on a wrapper: the viewport is the element that takes focus. Name every region whose content can overflow; without a name the viewport is focusable but announces nothing about what it holds. |
| `"aria-labelledby"` | `string` | — | The id of the element that names the scrolling region. Use it instead of `aria-label`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ScrollBar

Accepts everything `React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | The edge the bar sits on: `vertical` scrolls up and down, `horizontal` scrolls sideways. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/ScrollArea`
- **`asChild`:** `ScrollArea`, `ScrollBar`

## Guide

Demo `examples/catalog/src/demos/scroll-area/overview.tsx`:

```tsx
import { ScrollArea } from "@robomous/ui-core";

const items = Array.from({ length: 20 }, (_, index) => `Item ${index + 1}`);

/** A box of fixed size; the viewport inside it scrolls whatever does not fit. */
export default function Overview() {
  return (
    <ScrollArea aria-label="Items" className="h-48 w-56 rounded-lg border">
      <ul className="flex flex-col gap-1 p-2">
        {items.map((item) => (
          <li key={item} className="px-2 py-1">
            {item}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

### Usage

```tsx
import { ScrollArea } from "@robomous/ui-core";

export function Items({ items }: { items: string[] }) {
  return (
    <ScrollArea aria-label="Items" className="h-48 w-64 rounded-lg border">
      <ul className="flex flex-col gap-1 p-2">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

> **Note: Name the region**
>
> Pass `aria-label` (or `aria-labelledby`) to the `ScrollArea`. It lands on the viewport, the
> element that takes focus, and makes it a `region`, so a screen reader announces what scrolls
> ("Items, region"). Name it for its content, not for the control ("Items", not
> "Scrollable area"). Don't put the name on a wrapper: the wrapper never takes focus.

> **Warning: Give the root a height, not a max-height**
>
> The viewport is `size-full`, so it needs a definite box to fill. With `max-h-*` on the root the
> percentage has nothing to resolve against, and the region grows with its content instead of
> scrolling. Use `h-*` (or a flex/grid parent that fixes the height).

### Composition

```text
ScrollArea
└─ ScrollBar   vertical is built in; add one with orientation="horizontal" for the x-axis
```

### Examples

#### Vertical list

The default case. Size the root (`h-*`, `w-*`) and let the content grow inside it; the viewport
scrolls it and the scrollbar appears only while it is needed. The viewport fades the edge that
still has content behind it, and only that edge: nothing fades at the top until you scroll, and
the last row comes back to full strength at the bottom.

Demo `examples/catalog/src/demos/scroll-area/vertical-list.tsx`:

```tsx
import { ScrollArea } from "@robomous/ui-core";

const items = Array.from({ length: 24 }, (_, index) => `Item ${index + 1}`);

/** Size the root with `h-*`; the content grows as tall as it needs to and the viewport scrolls it. */
export default function VerticalList() {
  return (
    <ScrollArea aria-label="Items" className="h-48 w-56 rounded-lg border">
      <ul className="flex flex-col gap-1 p-2">
        {items.map((item) => (
          <li key={item} className="px-2 py-1">
            {item}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

#### Without the fade

Pass `fade="none"` for hard edges.

Demo `examples/catalog/src/demos/scroll-area/no-fade.tsx`:

```tsx
import { ScrollArea } from "@robomous/ui-core";

const items = Array.from({ length: 24 }, (_, index) => `Item ${index + 1}`);

/** `fade="none"` gives the region hard edges instead of the fade. */
export default function NoFade() {
  return (
    <ScrollArea aria-label="Items" fade="none" className="h-48 w-56 rounded-lg border">
      <ul className="flex flex-col gap-1 p-2">
        {items.map((item) => (
          <li key={item} className="px-2 py-1">
            {item}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
```

#### Horizontal

A vertical scrollbar ships with every `ScrollArea`. For the x-axis, add a second
`<ScrollBar orientation="horizontal" />` as a child, and keep the items from shrinking
(`shrink-0`, `whitespace-nowrap`) so they overflow instead of wrapping. Set `fade="x"` so the
side edges fade instead of the top and bottom.

Demo `examples/catalog/src/demos/scroll-area/horizontal.tsx`:

```tsx
import { Badge, ScrollArea, ScrollBar } from "@robomous/ui-core";

const items = Array.from({ length: 16 }, (_, index) => `Item ${index + 1}`);

/** A horizontal ScrollBar tracks the viewport's x-axis; children must not shrink or they will wrap instead of overflowing. */
export default function Horizontal() {
  return (
    <ScrollArea aria-label="Items" fade="x" className="w-72 whitespace-nowrap">
      <div className="flex gap-2 pb-3">
        {items.map((item) => (
          <Badge key={item} variant="secondary" className="shrink-0">
            {item}
          </Badge>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
```

#### Both directions

Wide content such as a long line of code needs both axes. Adding the horizontal `ScrollBar` is enough;
the corner where the two tracks meet is rendered for you, so they never overlap.

Demo `examples/catalog/src/demos/scroll-area/both.tsx`:

```tsx
import { ScrollArea, ScrollBar } from "@robomous/ui-core";

const lines = Array.from(
  { length: 20 },
  (_, index) => `Line ${index + 1}: content wide enough to overflow the box sideways as well`,
);

/** Add a horizontal ScrollBar to scroll both axes; the corner where the two meet is drawn for you. */
export default function Both() {
  return (
    <ScrollArea aria-label="Lines" className="h-48 w-56 rounded-lg border">
      <pre className="p-3 font-mono text-xs leading-relaxed">{lines.join("\n")}</pre>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
```

#### Fixed header

Anything that should stay in view, like a title and a count, belongs outside the `ScrollArea`
as a sibling above it. The region then scrolls under the header without any `sticky` positioning,
and the border and radius stay on the outer wrapper.

Demo `examples/catalog/src/demos/scroll-area/fixed-header.tsx`:

```tsx
import { ScrollArea, Separator } from "@robomous/ui-core";

const items = Array.from({ length: 20 }, (_, index) => `Item ${index + 1}`);

/** Keep what must stay visible outside the ScrollArea: a sibling above it never scrolls away. */
export default function FixedHeader() {
  return (
    <div className="flex w-56 flex-col rounded-lg border">
      <div className="flex items-baseline justify-between px-3 py-2">
        <span className="font-medium">Items</span>
        <span className="text-muted-foreground tabular-nums">{items.length} total</span>
      </div>
      <Separator />
      <ScrollArea aria-label="Items" className="h-48">
        <ul className="flex flex-col p-1">
          {items.map((item) => (
            <li key={item} className="rounded-md px-2 py-1.5">
              {item}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
```

#### Reaching the viewport

`ref` and `onScroll` go to the root, which does not scroll, and scroll events do not bubble from
the viewport to it, so `onScroll` on the root never fires. For scroll-to-bottom, infinite scroll
or position logic, pass `viewportRef` (the element that scrolls: `scrollTop`, `scrollTo`) and
`onViewportScroll` (called as it scrolls). Both are optional.

Demo `examples/catalog/src/demos/scroll-area/viewport.tsx`:

```tsx
import { Button, ScrollArea } from "@robomous/ui-core";
import { useRef, useState } from "react";

const lines = Array.from({ length: 30 }, (_, index) => `Build step ${index + 1} finished`);

/**
 * `viewportRef` reaches the element that scrolls, and `onViewportScroll` hears it. `ref` and
 * `onScroll` stay on the root, which never scrolls.
 */
export default function Viewport() {
  const viewport = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(false);

  return (
    <div className="flex w-64 flex-col gap-2">
      <ScrollArea
        aria-label="Build log"
        className="h-40 rounded-lg border"
        viewportRef={viewport}
        onViewportScroll={(event) => {
          const { scrollTop, clientHeight, scrollHeight } = event.currentTarget;
          setAtBottom(scrollHeight - scrollTop - clientHeight < 1);
        }}
      >
        <ul className="flex flex-col gap-1 p-2">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </ScrollArea>
      <Button
        variant="outline"
        size="sm"
        disabled={atBottom}
        onClick={() =>
          viewport.current?.scrollTo({ top: viewport.current.scrollHeight, behavior: "smooth" })
        }
      >
        Jump to latest
      </Button>
    </div>
  );
}
```

### Guidelines

**Do**

- Put `h-*` and `w-*` on the `ScrollArea`; the viewport fills it.
- Use it where a themed scrollbar matters: logs, side panels, lists inside cards.
- Add `ScrollBar orientation="horizontal"` when content can be wider than the box.
- Keep the header or toolbar of a panel outside the scrolling region.

**Don't**

- Don't scroll the whole page with it; the browser's own scrollbar is the right one there.
- Don't use `max-h-*` on the root and expect it to scroll.
- Don't nest scroll regions that scroll the same axis; wheel and touch input gets trapped.
- Don't hide content a reader must see behind a scroll; show it, or use `ShowMore`.

### Accessibility

The scroll container is a native overflow element, so wheel, touch, and keyboard scrolling work as
the browser does them. A keyboard has to reach it first, so the viewport takes `tabindex="0"` while
the content overflows and holds nothing Tab already reaches. A region that fits, or one whose
content is focusable (a list of buttons, a `SortableList` with handles), gets no extra tab stop:
Tab scrolls each item into view, and once focus is inside the region the arrow keys scroll it. The
trade-off is a region with only a few focusable items among long stretches of text: it counts as
reachable, so a keyboard user scrolls the text from the first focusable item rather than from a
stop of its own.

`aria-label` or `aria-labelledby` names the viewport and gives it `role="region"`. Without a name the
viewport is still focusable, but a screen reader says nothing about what it holds. The viewport
shows a focus ring when it takes focus; the ring is drawn on the root, because the fade's mask
would erase one drawn on the viewport.

| Key | Action |
| --- | --- |
| Tab | Moves focus onto a scrolling region that has no focusable content. |
| Arrow Up / Arrow Down | Scrolls the focused region a step. |
| Page Up / Page Down | Scrolls it a page. |
| Home / End | Jumps to the start or end. |

## Related

- [DataTable](data-table.md): The table of the system, on TanStack Table v9, for rows the reader compares across shared columns. It sorts, filters, hides columns, selects rows and pages, each slice controlled or held for you; turned off, it is a plain table with a caption, a summary row and a frame.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
- [ShowMore](show-more.md): A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest. It opens and closes by animating its height, and keeps the control where the reader is.
- [Drawer](drawer.md): A panel that slides in and can be dragged shut, built on vaul rather than Radix. `direction` picks the edge it opens from, and only the bottom drawer gets a drag handle.
