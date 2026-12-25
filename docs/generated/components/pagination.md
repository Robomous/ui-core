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
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

A long list is split into pages, and each page should have its own link that can be opened, shared and reloaded.

## When not to use

For a list that fits on one screen, show it whole. To reveal the rest of one region in place, use ShowMore.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Pagination` | `pagination` | The landmark is named "Pagination". A page with two pagers names each one with its own `aria-label`: `aria-label="Results pages"`. |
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
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PaginationContent

Accepts everything `React.ComponentProps<"ul">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PaginationEllipsis

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"More pages"` | The `sr-only` text that names the ellipsis: the pages it stands for. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PaginationItem

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PaginationLink

Accepts everything `PaginationLinkProps` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `isActive` | `boolean` | — | Marks the link for the current page: it is outlined and carries `aria-current="page"`. |
| `disabled` | `boolean` | `false` | The step is unavailable, as Previous on the first page: it is dimmed, takes no pointer or keyboard activation, leaves the tab order and is announced with `aria-disabled`. An anchor has no `disabled` attribute, so this is how a link is muted without losing its `href`. |
| `size` | `"default" \| "sm" \| "xs" \| "icon" \| "lg" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"icon"` | The button's height and padding. `icon` and the `icon-*` steps are square, for a button that holds only an icon and needs an `aria-label`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PaginationNext

Accepts everything `React.ComponentProps<typeof PaginationLink>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | `"Next"` | The visible label. The default is named "Go to previous page" or "Go to next page"; a custom one is its own name. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### PaginationPrevious

Accepts everything `React.ComponentProps<typeof PaginationLink>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | `"Previous"` | The visible label. The default is named "Go to previous page" or "Go to next page"; a custom one is its own name. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";
import { useState, type MouseEvent } from "react";

const PAGES = [1, 2, 3, 4, 5];

/** Page links with the current one marked; Previous and Next are muted at the ends. */
export default function Overview() {
  const [page, setPage] = useState(2);

  function goTo(next: number) {
    return (event: MouseEvent) => {
      event.preventDefault();
      setPage(next);
    };
  }

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={`?page=${page - 1}`}
            onClick={goTo(Math.max(1, page - 1))}
            aria-disabled={page === 1}
            tabIndex={page === 1 ? -1 : undefined}
            className={page === 1 ? "pointer-events-none opacity-50" : undefined}
          />
        </PaginationItem>
        {PAGES.map((item) => (
          <PaginationItem key={item}>
            <PaginationLink href={`?page=${item}`} onClick={goTo(item)} isActive={item === page}>
              {item}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={`?page=${page + 1}`}
            onClick={goTo(Math.min(PAGES.length, page + 1))}
            aria-disabled={page === PAGES.length}
            tabIndex={page === PAGES.length ? -1 : undefined}
            className={page === PAGES.length ? "pointer-events-none opacity-50" : undefined}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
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

export function PagePagination() {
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

/** Static links to the first pages and the last, with an ellipsis for the span between. */
export default function Default() {
  return (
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
  );
}
```

#### First and last pages

An anchor has no `disabled` attribute, so `PaginationLink`, `PaginationPrevious` and `PaginationNext`
take a `disabled` prop instead: the link is dimmed, can't be pressed or activated from the keyboard,
leaves the tab order and is announced with `aria-disabled`. Set it on Previous on the first page and
on Next on the last page.

Demo `examples/catalog/src/demos/pagination/at-the-start.tsx`:

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@robomous/ui-core";

/** An anchor has no `disabled` attribute, so `disabled` mutes Previous: `aria-disabled`, out of the tab order and inert. */
export default function AtTheStart() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="?page=1" disabled />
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

/** With no known page count, offer only the two directions, and name them with `text`. */
export default function PrevNext() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="?before=201" text="Newer" />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="?after=300" text="Older" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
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
    <div className="flex flex-col gap-4">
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
            <PaginationNext href="?page=3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <Pagination>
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

`Pagination` is a `<nav aria-label="Pagination">` landmark around a list of links. Two pagers on one
page need two names, so pass your own: `<Pagination aria-label="Results pages">`. The current page
carries `aria-current="page"`, Previous and Next have explicit `aria-label`s that keep their names when
the words hide on small screens, and the ellipsis reads as "More pages" with only its icon hidden.
`label` on `PaginationEllipsis` changes those words for another language.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves between the page links; a `disabled` link is skipped. |
| Enter | Follows the focused link. |

## Related

- [DataTable](data-table.md): The table of the system, on TanStack Table v9, for rows the reader compares across shared columns. It sorts, filters, hides columns, selects rows and pages, each slice controlled or held for you; turned off, it is a plain table with a caption, a summary row and a frame.
- [ShowMore](show-more.md): A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest. It opens and closes by animating its height, and keeps the control where the reader is.
- [Breadcrumb](breadcrumb.md): A trail of links ending in the page you're on. The last crumb is a `BreadcrumbPage`, not a link, and the separators between crumbs are decorative.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
