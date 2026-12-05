# ScrollArea

> A scroll region with its own thin, themeable scrollbar. The viewport inside it is the actual scroll container, not the root element you size.

```tsx
import { ScrollArea, ScrollBar } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** Radix ScrollArea
- **Source:** `src/components/scroll-area.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A box of fixed size holds more than fits, such as a log, a side panel or a list inside a card, and its scrollbar should match the theme.

## When not to use

For the whole page, leave the browser's own scrollbar. To reveal the rest of a region with a button, use ShowMore.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ScrollArea` | `scroll-area`, `scroll-area-viewport` | A scroll region with a styled scrollbar. The viewport fades the edge that still has content behind it (`fade`, vertical by default; `"x"` for a horizontal strip, `"none"` to keep hard edges), and only once the content overflows. The focus ring sits on the root, because the fade's mask would erase one drawn on the viewport. A keyboard can scroll it: while the content overflows and holds nothing Tab already reaches, the viewport takes a tab stop of its own, and the arrow, Page and Home/End keys scroll it. Name it with `aria-label` or `aria-labelledby`, which land on the viewport and make it a `region`. |
| `ScrollBar` | `scroll-area-scrollbar`, `scroll-area-thumb` | — |

## API

### ScrollArea

Accepts everything `React.ComponentProps<typeof ScrollAreaPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `fade` | `"y" \| "x" \| "none"` | `"y"` | Which axis fades at the edge that can still scroll. |
| `"aria-label"` | `string` | — | Names the scrolling region for assistive technology, and turns it into a `region`. Pass it here rather than on a wrapper: the viewport is the element that takes focus. Name every region whose content can overflow; without a name the viewport is focusable but announces nothing about what it holds. |
| `"aria-labelledby"` | `string` | — | The id of the element that names the scrolling region. Use it instead of `aria-label`. |
| `className` | `string` | — | — |

### ScrollBar

Accepts everything `React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"vertical"` | — |
| `className` | `string` | — | — |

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
import {
  Badge,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ScrollArea,
} from "@robomous/ui-core";

const frames = [
  ["dock", "frame-0417.jpg", "cam-b07 · Dock A", 6],
  ["aisle", "frame-0418.jpg", "cam-a12 · Aisle 14", 2],
  ["conveyor", "frame-0419.jpg", "cam-c03 · Sorting line", 9],
  ["floor", "frame-0420.jpg", "cam-f02 · Bay B11", 4],
  ["aisle-2", "frame-0421.jpg", "cam-a14 · Aisle 14", 3],
  ["yard", "frame-0422.jpg", "cam-y01 · Truck yard", 22],
  ["dock-2", "frame-0423.jpg", "cam-b08 · Dock A", 5],
  ["conveyor-2", "frame-0424.jpg", "cam-c04 · Sorting line", 10],
] as const;

/** A review queue in a card: the card keeps its height, the viewport inside it scrolls the frame rows. */
export default function Overview() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Frames to review</CardTitle>
        <CardDescription>pallet-detection · batch 41</CardDescription>
        <CardAction>
          <Badge variant="info">{frames.length} queued</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ScrollArea aria-label="Frames to review" className="h-60 rounded-lg border">
          <ul className="flex flex-col p-1">
            {frames.map(([still, name, camera, boxes]) => (
              <li key={name} className="flex items-center gap-3 rounded-md p-1.5">
                <img
                  src={`/assets/frames/${still}.svg`}
                  alt=""
                  width={80}
                  height={48}
                  className="h-12 w-20 shrink-0 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-mono">{name}</span>
                  <span className="truncate text-muted-foreground">{camera}</span>
                </div>
                <span className="text-muted-foreground tabular-nums">{boxes} boxes</span>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
```

### Usage

```tsx
import { ScrollArea } from "@robomous/ui-core";

export function Checkpoints({ files }: { files: string[] }) {
  return (
    <ScrollArea aria-label="Checkpoints" className="h-48 w-64 rounded-lg border">
      <ul className="flex flex-col gap-1 p-2">
        {files.map((file) => (
          <li key={file}>{file}</li>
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
> ("Checkpoints, region"). Name it for its content, not for the control ("Frames to review", not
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
the last row comes back to full strength at the bottom. Pass `fade="none"` for hard edges.

Demo `examples/catalog/src/demos/scroll-area/vertical-list.tsx`:

```tsx
import { Badge, Card, CardDescription, CardHeader, CardTitle, ScrollArea } from "@robomous/ui-core";

const checkpoints = Array.from({ length: 24 }, (_, index) => ({
  epoch: 24 - index,
  map: (0.71 - index * 0.012).toFixed(3),
}));

/** Size the root with `h-*`; the content grows as tall as it needs to and the viewport scrolls it. */
export default function VerticalList() {
  return (
    <Card className="w-full max-w-sm gap-3">
      <CardHeader>
        <CardTitle>Checkpoints</CardTitle>
        <CardDescription>detector-v3.2 · run-0412 · saved every epoch</CardDescription>
      </CardHeader>
      <ScrollArea aria-label="Checkpoints" className="mx-4 h-48 rounded-lg border">
        <div className="flex flex-col gap-1 p-2">
          {checkpoints.map(({ epoch, map }) => (
            <div
              key={epoch}
              className="flex h-8 items-center justify-between rounded-md px-2 text-xs"
            >
              <span className="font-mono">epoch-{String(epoch).padStart(3, "0")}.pt</span>
              <span className="flex items-center gap-2 text-muted-foreground tabular-nums">
                {epoch === 24 ? <Badge variant="success">best</Badge> : null}mAP {map}
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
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
import {
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  ScrollArea,
  ScrollBar,
} from "@robomous/ui-core";

const cameras = [
  ["dock", "cam-b07", "Dock A", true],
  ["aisle", "cam-a12", "Aisle 14", true],
  ["conveyor", "cam-c03", "Sorting line", true],
  ["yard", "cam-y01", "Truck yard", true],
  ["floor", "cam-f02", "Bay B11", false],
  ["aisle-night", "cam-a09", "Aisle 9, infrared", true],
] as const;

/** A horizontal ScrollBar tracks the viewport's x-axis; children must not shrink or they will wrap instead of overflowing. */
export default function Horizontal() {
  return (
    <Card className="w-full max-w-md gap-3">
      <CardHeader>
        <CardTitle>Camera feeds</CardTitle>
        <CardDescription>{cameras.length} cameras on Monterrey DC-2</CardDescription>
      </CardHeader>
      <ScrollArea aria-label="Camera feeds" fade="x" className="mx-4 whitespace-nowrap">
        <div className="flex gap-3 pb-3">
          {cameras.map(([still, name, place, online]) => (
            <figure key={name} className="flex w-40 shrink-0 flex-col gap-1.5">
              <div className="relative">
                <img
                  src={`/assets/frames/${still}.svg`}
                  alt={`${online ? "Live" : "Last"} frame from ${name}, ${place}`}
                  loading="lazy"
                  className={`aspect-video w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 ${online ? "" : "opacity-50 grayscale"}`}
                />
                <Badge
                  variant={online ? "success" : "warning"}
                  className="absolute top-1.5 left-1.5"
                >
                  {online ? "live" : "offline"}
                </Badge>
              </div>
              <figcaption className="flex items-baseline justify-between gap-2">
                <span className="font-mono">{name}</span>
                <span className="text-muted-foreground">{place}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </Card>
  );
}
```

#### Both directions

Wide content such as a JSON payload needs both axes. Adding the horizontal `ScrollBar` is enough;
the corner where the two tracks meet is rendered for you, so they never overlap.

Demo `examples/catalog/src/demos/scroll-area/both.tsx`:

```tsx
import { Badge, ScrollArea, ScrollBar, Separator } from "@robomous/ui-core";

const detections = [
  {
    id: "det-0412",
    label: "pallet",
    confidence: 0.97,
    bbox: [112, 86, 340, 291],
    camera: "cam-b07",
  },
  {
    id: "det-0413",
    label: "forklift",
    confidence: 0.91,
    bbox: [402, 120, 688, 470],
    camera: "cam-b07",
  },
  {
    id: "det-0414",
    label: "person",
    confidence: 0.88,
    bbox: [720, 90, 790, 310],
    camera: "cam-02",
  },
  {
    id: "det-0415",
    label: "pallet",
    confidence: 0.64,
    bbox: [18, 340, 190, 512],
    camera: "cam-02",
  },
  {
    id: "det-0416",
    label: "box",
    confidence: 0.59,
    bbox: [640, 410, 690, 470],
    camera: "cam-11",
  },
  {
    id: "det-0417",
    label: "damaged-box",
    confidence: 0.83,
    bbox: [301, 44, 372, 262],
    camera: "cam-11",
  },
];

// One detection per line, so the long lines overflow sideways while the list runs down.
const payload = [
  "{",
  '  "model": "detector-v3.2", "dataset": "pallet-detection", "frame": 417,',
  '  "detections": [',
  ...detections.map(
    (detection, index) =>
      `    ${JSON.stringify(detection)}${index < detections.length - 1 ? "," : ""}`,
  ),
  "  ]",
  "}",
].join("\n");

/** Add a horizontal ScrollBar to scroll both axes; the corner where the two meet is drawn for you. */
export default function Both() {
  return (
    <div className="flex w-full max-w-md flex-col rounded-lg border">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <span className="font-mono">frame-0417.json</span>
        <Badge variant="secondary">6 detections</Badge>
      </div>
      <Separator />
      <ScrollArea aria-label="Detections in frame-0417.json" className="h-48">
        <pre className="p-3 font-mono text-[0.6875rem] leading-relaxed">{payload}</pre>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
```

#### Fixed header

Anything that should stay in view, like a title and a count, belongs outside the `ScrollArea`
as a sibling above it. The region then scrolls under the header without any `sticky` positioning,
and the border and radius stay on the outer wrapper.

Demo `examples/catalog/src/demos/scroll-area/fixed-header.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  ScrollArea,
  Separator,
} from "@robomous/ui-core";

const members = [
  ["Lena Fischer", "Owner"],
  ["Ravi Shah", "Admin"],
  ["Daniel Okafor", "Admin"],
  ["Sofia Brennan", "Annotator"],
  ["Mei Tanaka", "Annotator"],
  ["Lucas Moreau", "Annotator"],
  ["Jonas Weber", "Reviewer"],
  ["Hannah Kim", "Reviewer"],
  ["Tom Becker", "Viewer"],
  ["Amara Diallo", "Viewer"],
] as const;

const portrait = (name: string) => `/assets/people/${name.toLowerCase().replace(" ", "-")}.svg`;

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

/** Keep what must stay visible outside the ScrollArea: a sibling above it never scrolls away. */
export default function FixedHeader() {
  return (
    <div className="flex w-full max-w-sm flex-col rounded-lg border">
      <div className="flex items-baseline justify-between px-3 py-2">
        <span className="font-medium">Team</span>
        <span className="text-muted-foreground tabular-nums">{members.length} members</span>
      </div>
      <Separator />
      <ScrollArea aria-label="Team members" className="h-48">
        <ul className="flex flex-col p-1">
          {members.map(([name, role]) => (
            <li key={name} className="flex items-center justify-between rounded-md px-2 py-1.5">
              <span className="flex items-center gap-2">
                <Avatar size="sm">
                  <AvatarImage src={portrait(name)} alt="" />
                  <AvatarFallback>{initials(name)}</AvatarFallback>
                </Avatar>
                {name}
              </span>
              <Badge variant="quiet">{role}</Badge>
            </li>
          ))}
        </ul>
      </ScrollArea>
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

- [Table](table.md): A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
- [ShowMore](show-more.md): A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest.
- [Drawer](drawer.md): A panel that slides in and can be dragged shut, built on vaul rather than Radix. `direction` picks the edge it opens from, and only the bottom drawer gets a drag handle.
