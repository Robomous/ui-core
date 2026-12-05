# Pagination

> A page-by-page control built from real anchors, not buttons, so every step works without JavaScript. `isActive` marks the current page for the eye and for assistive tech together.

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";
```

- **Category:** Navigation
- **Built on:** Radix Slot
- **Source:** `src/components/pagination.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A long list is split into pages, and each page should have its own link that can be opened, shared and reloaded.

## When not to use

For a list that fits on one screen, show it whole. To reveal the rest of one region in place, use ShowMore.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Pagination` | `pagination` | — |
| `PaginationContent` | `pagination-content` | — |
| `PaginationEllipsis` | `pagination-ellipsis` | — |
| `PaginationItem` | `pagination-item` | — |
| `PaginationLink` | `pagination-link` | — |
| `PaginationNext` | — | — |
| `PaginationPrevious` | — | — |

## API

### Pagination

Accepts everything `React.ComponentProps<"nav">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### PaginationContent

Accepts everything `React.ComponentProps<"ul">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### PaginationEllipsis

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### PaginationItem

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### PaginationLink

Accepts everything `PaginationLinkProps` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm" \| "xs" \| "icon" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"icon"` | — |
| `className` | `string` | — | — |

### PaginationNext

Accepts everything `React.ComponentProps<typeof PaginationLink>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | `"Next"` | — |
| `className` | `string` | — | — |

### PaginationPrevious

Accepts everything `React.ComponentProps<typeof PaginationLink>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | `"Previous"` | — |
| `className` | `string` | — | — |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`

## Guide

Demo `examples/catalog/src/demos/pagination/overview.tsx`:

```tsx
import {
  Badge,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";
import { useState, type MouseEvent } from "react";

const PAGE_SIZE = 3;
// Neighbouring stills never share a scene, so a page of results does not repeat itself.
const SCENES = [
  { still: "aisle", camera: "cam-a12" },
  { still: "dock", camera: "cam-b07" },
  { still: "conveyor", camera: "cam-c03" },
  { still: "floor", camera: "cam-f02" },
  { still: "aisle-2", camera: "cam-a14" },
  { still: "yard", camera: "cam-y01" },
  { still: "dock-2", camera: "cam-b08" },
  { still: "conveyor-2", camera: "cam-c04" },
  { still: "aisle-3", camera: "cam-a15" },
  { still: "floor-2", camera: "cam-f03" },
  { still: "aisle-night", camera: "cam-a12" },
];
const TOTAL_FRAMES = 118;
const TOTAL_PAGES = Math.ceil(TOTAL_FRAMES / PAGE_SIZE);

/** Always show the first and last page and the current one with its neighbours; fold the rest into gaps. */
function visiblePages(current: number) {
  const pages = [1, current - 1, current, current + 1, TOTAL_PAGES]
    .filter((page) => page >= 1 && page <= TOTAL_PAGES)
    .filter((page, index, all) => all.indexOf(page) === index)
    .sort((a, b) => a - b);

  return pages.flatMap((page, index) =>
    index > 0 && page - pages[index - 1] > 1 ? ["gap" as const, page] : [page],
  );
}

/** A review queue footer: the count on one side, the pages on the other, the current page marked. */
export default function Overview() {
  const [page, setPage] = useState(3);
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, TOTAL_FRAMES);
  const frames = Array.from({ length: last - first + 1 }, (_, index) => first + index);

  function goTo(next: number) {
    return (event: MouseEvent) => {
      event.preventDefault();
      setPage(next);
    };
  }

  return (
    <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-lg border">
      <ul className="divide-y">
        {frames.map((frame) => {
          const scene = SCENES[frame % SCENES.length];

          return (
            <li key={frame} className="flex items-center gap-3 px-4 py-2.5">
              <img
                src={`/assets/frames/${scene.still}.svg`}
                alt=""
                className="aspect-video w-16 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="font-medium tabular-nums">
                  frame-{String(frame).padStart(4, "0")}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {(frame % 5) + 2} boxes · {scene.camera}
                </span>
              </div>
              <Badge variant={frame % 4 === 0 ? "warning" : "quiet"}>
                {frame % 4 === 0 ? "Needs review" : "Queued"}
              </Badge>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5">
        <p className="text-muted-foreground tabular-nums">
          Showing {first}–{last} of {TOTAL_FRAMES} frames
        </p>
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={`?page=${page - 1}`}
                onClick={goTo(Math.max(1, page - 1))}
                aria-disabled={page === 1}
                className={page === 1 ? "pointer-events-none opacity-50" : undefined}
              />
            </PaginationItem>
            {visiblePages(page).map((item, index) => (
              <PaginationItem key={item === "gap" ? `gap-${index}` : item}>
                {item === "gap" ? (
                  <PaginationEllipsis />
                ) : (
                  <PaginationLink
                    href={`?page=${item}`}
                    onClick={goTo(item)}
                    isActive={item === page}
                    className="tabular-nums"
                  >
                    {item}
                  </PaginationLink>
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href={`?page=${page + 1}`}
                onClick={goTo(Math.min(TOTAL_PAGES, page + 1))}
                aria-disabled={page === TOTAL_PAGES}
                className={page === TOTAL_PAGES ? "pointer-events-none opacity-50" : undefined}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
```

### Usage

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";

export function RunsPagination() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="?page=1" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="?page=2" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="?page=3" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
```

> **Warning: Links, not buttons**
>
> Every control renders an `<a>`, so each one needs an `href` that goes to a real page, such as
> `?page=3`. The component only draws the links and marks the current one: you work out which pages to
> show, the ellipses and where the list starts and ends.

### Composition

```text
Pagination
└─ PaginationContent
   └─ PaginationItem
      ├─ PaginationPrevious
      ├─ PaginationLink
      ├─ PaginationEllipsis
      └─ PaginationNext
```

### Examples

#### Numbered pages

Number links with an ellipsis for the span between, ending on the last page. Every step, the numbers
included, is a real anchor, so middle-click and open in a new tab both work, which a
`<button onClick>` page control can't offer. `isActive` draws the current page as outlined and
adds `aria-current="page"`.

Demo `examples/catalog/src/demos/pagination/default.tsx`:

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";

const runs = [
  { name: "run-0412", map: "0.912", when: "Oct 28, 14:32" },
  { name: "run-0419", map: "0.907", when: "Oct 27, 09:15" },
  { name: "run-0405", map: "0.899", when: "Oct 24, 18:02" },
];

/** Static links to the first pages and the last, with an ellipsis for the span between. */
export default function Default() {
  return (
    <div className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border">
      <ul className="divide-y">
        {runs.map((run) => (
          <li key={run.name} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="font-medium tabular-nums">{run.name}</span>
            <span className="text-muted-foreground tabular-nums">mAP {run.map}</span>
            <span className="text-muted-foreground tabular-nums">{run.when}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-3 border-t p-3">
        <p className="text-muted-foreground tabular-nums">Showing 11–20 of 118 runs</p>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="?page=1" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=1">1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=2" isActive>
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=3">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=12">12</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="?page=3" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
```

#### First and last pages

An anchor has no `disabled` attribute, so on the first page mute Previous by hand: `aria-disabled`, a dimmed
`opacity-50` and `pointer-events-none` so it can't be pressed, and `tabIndex={-1}` to take it out of
the tab order. Do the same to Next on the last page.

Demo `examples/catalog/src/demos/pagination/at-the-start.tsx`:

```tsx
import {
  Badge,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";

const deployments = [
  { site: "Monterrey DC-2", model: "detector-v3.2", status: "Live" },
  { site: "Guadalajara DC-1", model: "detector-v3.2", status: "Live" },
  { site: "Laredo Cross-dock", model: "segmenter-v1.4", status: "Canary" },
];

/** An anchor has no `disabled` attribute, so mute Previous by hand: `aria-disabled` and an inert, dimmed style. */
export default function AtTheStart() {
  return (
    <div className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border">
      <ul className="divide-y">
        {deployments.map((item) => (
          <li key={item.site} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex flex-col gap-0.5">
              <span className="font-medium">{item.site}</span>
              <span className="text-muted-foreground">{item.model}</span>
            </div>
            <Badge variant={item.status === "Live" ? "success" : "info"}>{item.status}</Badge>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-3 border-t p-3">
        <p className="text-muted-foreground tabular-nums">Showing 1–10 of 28 deployments</p>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="?page=1"
                aria-disabled="true"
                tabIndex={-1}
                className="pointer-events-none opacity-50"
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=1" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=2">2</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=3">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="?page=2" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
```

#### Previous and next only

When the total is unknown, as with a log or a cursor-based API, drop the numbers and keep the two
directions. `text` renames the labels, here to the direction in time that each one moves, and the
words hide on a narrow screen, leaving the chevrons.

Demo `examples/catalog/src/demos/pagination/prev-next.tsx`:

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";

/** With no known page count, offer only the two directions, and name them for what they hold. */
export default function PrevNext() {
  return (
    <div className="flex w-full max-w-md flex-col overflow-hidden rounded-lg border">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <span className="font-medium">run-0412 · training log</span>
        <span className="text-muted-foreground tabular-nums">lines 201–300</span>
      </div>
      <pre className="overflow-hidden px-4 py-3 font-mono text-[0.6875rem] leading-relaxed text-muted-foreground tabular-nums">
        {`Oct 28 14:32:07  epoch 35  loss 0.251  mAP 0.899
Oct 28 14:35:41  epoch 36  loss 0.248  mAP 0.904
Oct 28 14:39:12  epoch 37  loss 0.244  mAP 0.909
Oct 28 14:42:48  epoch 38  loss 0.241  mAP 0.912`}
      </pre>
      <Pagination className="border-t px-3 py-2">
        <PaginationContent className="w-full justify-between">
          <PaginationItem>
            <PaginationPrevious href="?before=201" text="Newer" />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?after=300" text="Older" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
```

#### Sizes

`size` is passed to the underlying `Button`. The default is a square `icon` for the numbers; use
`icon-sm` for them and `sm` for Previous and Next in a dense table footer. Compared here, the small
row is the one that fits under a compact table.

Demo `examples/catalog/src/demos/pagination/sizes.tsx`:

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";

/** `size` is a Button size, passed to each link; use `sm` and `icon-sm` for a dense table footer. */
export default function Sizes() {
  return (
    <div className="grid w-fit grid-cols-[5.5rem_auto] items-center gap-x-8 gap-y-5">
      <span className="text-muted-foreground">default</span>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="?page=1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=1">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=2" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=3">3</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?page=3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <span className="text-muted-foreground">sm · icon-sm</span>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="?page=1" size="sm" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=1" size="icon-sm">
              1
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=2" size="icon-sm" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=3" size="icon-sm">
              3
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?page=3" size="sm" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
```

### Guidelines

**Do**

- Always show the first and last pages and the current one with its neighbours.
- Give every link a real `href`, so the page can be opened, shared and reloaded.
- Show the range and total beside it, such as "Showing 11–20 of 118".
- Mute Previous on the first page and Next on the last instead of hiding them.

**Don't**

- Don't render all page numbers for a long list; fold the span into an ellipsis.
- Don't use it for a short list that fits on one screen.
- Don't use `onClick` alone with an empty `href`; a link that goes nowhere breaks the back button.
- Don't replace it with endless scrolling when readers need to find their place again.

### Accessibility

`Pagination` is a `<nav aria-label="pagination">` landmark around a list of links. The current page
carries `aria-current="page"`, Previous and Next have explicit `aria-label`s that keep their names when
the words hide on small screens, and the ellipsis is `aria-hidden`, so it is skipped.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves between the page links; a muted link with `tabIndex={-1}` is skipped. |
| Enter | Follows the focused link. |

## Related

- [Table](table.md): A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.
- [ShowMore](show-more.md): A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest.
- [Breadcrumb](breadcrumb.md): A trail of links ending in the page you're on. The last crumb is a `BreadcrumbPage`, not a link, and the separators between crumbs are decorative.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
