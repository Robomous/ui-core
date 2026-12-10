# Breadcrumb

> A trail of links ending in the page you're on. The last crumb is a `BreadcrumbPage`, not a link, and the separators between crumbs are decorative.

```tsx
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "@robomous/ui-core";
```

- **Category:** Navigation
- **Built on:** Radix Slot
- **Source:** `src/components/breadcrumb.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The product has a hierarchy several levels deep, and the reader needs to see where the page sits in it and to jump back up.

## When not to use

For the main navigation of the app, use Sidebar. For stepping through the pages of a long list, use Pagination.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Breadcrumb` | `breadcrumb` | The landmark is named "Breadcrumb". A page with two trails, or a trail beside another navigation with the same default, names each one with its own `aria-label`: `aria-label="Dataset path"`. |
| `BreadcrumbList` | `breadcrumb-list` | — |
| `BreadcrumbItem` | `breadcrumb-item` | — |
| `BreadcrumbLink` | `breadcrumb-link` | — |
| `BreadcrumbPage` | `breadcrumb-page` | — |
| `BreadcrumbSeparator` | `breadcrumb-separator` | — |
| `BreadcrumbEllipsis` | `breadcrumb-ellipsis` | — |

## API

### Breadcrumb

Accepts everything `React.ComponentProps<"nav">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### BreadcrumbList

Accepts everything `React.ComponentProps<"ol">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### BreadcrumbItem

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### BreadcrumbLink

Accepts everything `React.ComponentProps<"a">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | — | Renders the child element in place of the `<a>`, merging the part's props onto it, so it can be a link or any other element. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### BreadcrumbPage

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### BreadcrumbSeparator

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### BreadcrumbEllipsis

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"More"` | The `sr-only` text that names the ellipsis: the links it stands for. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **`asChild`:** `BreadcrumbLink`

## Guide

Demo `examples/catalog/src/demos/breadcrumb/overview.tsx`:

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@robomous/ui-core";

/** A trail of links that ends in the current page. */
export default function Overview() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```

### Usage

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@robomous/ui-core";

export function PageBreadcrumb() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```

> **Note: The last crumb is not a link**
>
> The page you're standing on is a `BreadcrumbPage`, never a `BreadcrumbLink`: there is nowhere to
> go, so `aria-current="page"` is all it needs to say. Put `BreadcrumbSeparator` between items, as a
> sibling of `BreadcrumbItem`, not inside one.

### Composition

```text
Breadcrumb
└─ BreadcrumbList
   ├─ BreadcrumbItem
   │  ├─ BreadcrumbLink
   │  ├─ BreadcrumbPage
   │  └─ BreadcrumbEllipsis
   └─ BreadcrumbSeparator
```

### Examples

#### Trail

Every ancestor is a link and the current page is the last, unlinked crumb. Link text matches the
title of the page it leads to, so a reader can tell where each link goes. Pass `asChild` to
`BreadcrumbLink` to render your router's link in place of an `<a>`.

Demo `examples/catalog/src/demos/breadcrumb/trail.tsx`:

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@robomous/ui-core";

/** Ancestors are links; the current page is a BreadcrumbPage, marked `aria-current` and not pressable. */
export default function Trail() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/settings">Settings</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/settings/account">Account</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Profile</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```

#### Collapsed trail

A trail too deep to show in full keeps its first and last crumbs and folds the middle into a
`BreadcrumbEllipsis`. Make the ellipsis the trigger of a `DropdownMenu` that lists the hidden
crumbs, so they stay reachable. Give the trigger an `aria-label` that says what it opens: the
ellipsis only says "More", and the trigger's own label takes its place.

Demo `examples/catalog/src/demos/breadcrumb/ellipsis.tsx`:

```tsx
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@robomous/ui-core";

/** The collapsed crumbs move into a menu, so a deep trail stays short and nothing becomes unreachable. */
export default function Ellipsis() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Show hidden pages"
              className="flex items-center rounded-sm outline-none hover:text-foreground focus-visible:focus-ring"
            >
              <BreadcrumbEllipsis />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild>
                <a href="/section">Section</a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="/section/group">Group</a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/section/group/topic">Topic</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Page</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```

#### Icon as the root

An icon can stand in for the first crumb to save width, as long as the link carries an
`aria-label`. Use it for a home or workspace root that everyone recognises; keep words for
everything below it.

Demo `examples/catalog/src/demos/breadcrumb/with-icon.tsx`:

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@robomous/ui-core";
import { HouseIcon } from "@robomous/ui-core/icons";

/** An icon-only root saves a word of width; it still needs an `aria-label` to have a name. */
export default function WithIcon() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/" aria-label="Home">
            <HouseIcon className="size-3.5" />
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/settings">Settings</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Profile</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```

#### Long names

Crumbs named by users can be as long as they like. Cap the last one with `truncate`, turn off
wrapping on the list with `flex-nowrap`, and let the item shrink with `min-w-0`. Keep the full name
in a `title` so nothing is lost.

Demo `examples/catalog/src/demos/breadcrumb/long-names.tsx`:

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@robomous/ui-core";

/** Cap the width of a crumb that can hold a user-chosen name; the full text stays in `title`. */
export default function LongNames() {
  const name = "A page with a very long title that cannot fit in the space the trail has left";

  return (
    <Breadcrumb className="w-full max-w-sm">
      <BreadcrumbList className="flex-nowrap">
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="truncate" title={name}>
            {name}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```

#### Custom separator

`BreadcrumbSeparator` accepts children, so a slash can replace the chevron for a path-like trail,
such as an organisation, a project and a resource. It stays `aria-hidden` whatever you put in.

Demo `examples/catalog/src/demos/breadcrumb/custom-separator.tsx`:

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@robomous/ui-core";
import { SlashIcon } from "@robomous/ui-core/icons";

/** BreadcrumbSeparator takes children: swap the chevron for any glyph and it stays `aria-hidden`. */
export default function CustomSeparator() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/acme">acme</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <SlashIcon />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href="/acme/project">project</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <SlashIcon />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>resource</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
```

### Guidelines

**Do**

- Mirror the real hierarchy of the product, from the broadest section down to the current page.
- Make the final crumb a `BreadcrumbPage` so it is marked as the current page.
- Collapse the middle of a long trail, and keep the first and last crumbs.
- Place it above the page title, where it reads as context.

**Don't**

- Don't use it as the only way to navigate; it supplements the main navigation.
- Don't show the history of pages visited; it shows where the page sits, not how you got there.
- Don't link the current page to itself.
- Don't use it on a flat site with one level.

### Accessibility

`Breadcrumb` renders a `<nav aria-label="Breadcrumb">` around an ordered list, so screen readers
announce a breadcrumb landmark and the position in the trail. When a page has more than one landmark
of the kind, or the default name is not what you want, pass your own `aria-label`:
`<Breadcrumb aria-label="Dataset path">`. `BreadcrumbPage` is plain text with `aria-current="page"`,
not a link, so a trail of one is announced as the current page and not as an unavailable link. The
separators are `aria-hidden`, and `BreadcrumbEllipsis` reads as "More" with only its icon hidden;
`label` on it changes that word for another language.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves between the crumb links; the current page is not a tab stop. |
| Enter | Follows the focused link. |

## Related

- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [Pagination](pagination.md): A page-by-page control built from real anchors, not buttons, so every step works without JavaScript. `isActive` marks the current page for the eye and for assistive tech together.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
