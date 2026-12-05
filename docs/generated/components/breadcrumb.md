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
| `Breadcrumb` | `breadcrumb` | — |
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
| `className` | `string` | — | — |

### BreadcrumbList

Accepts everything `React.ComponentProps<"ol">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### BreadcrumbItem

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### BreadcrumbLink

Accepts everything `React.ComponentProps<"a">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | — | — |
| `className` | `string` | — | — |

### BreadcrumbPage

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### BreadcrumbSeparator

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### BreadcrumbEllipsis

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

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
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
} from "@robomous/ui-core";
import { CheckIcon } from "@robomous/ui-core/icons";

const frames = [
  { id: "0401", src: "/assets/frames/dock.svg", alt: "Loading dock A with staged pallets" },
  { id: "0402", src: "/assets/frames/dock-2.svg", alt: "Dock A from the side, with a pallet jack" },
  { id: "0403", src: "/assets/frames/floor.svg", alt: "Storage bays from above, with a forklift" },
  { id: "0404", src: "/assets/frames/aisle-3.svg", alt: "A racking aisle with a worker up close" },
];

/** A page header: the trail says where you are, the title says what this is, the action is last. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-lg border p-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/datasets">Datasets</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/datasets/pallet-detection">pallet-detection</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Batch 0412</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-base font-medium">Batch 0412</span>
            <Badge variant="warning">In review</Badge>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Avatar size="sm">
              <AvatarImage src="/assets/people/sofia-brennan.svg" alt="" />
              <AvatarFallback>SB</AvatarFallback>
            </Avatar>
            <span className="tabular-nums">Sofia Brennan · 1,240 frames · updated 12 min ago</span>
          </div>
        </div>
        <Button size="sm">
          <CheckIcon data-icon="inline-start" />
          Approve batch
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {frames.map(({ id, src, alt }) => (
          <img
            key={id}
            src={src}
            alt={`Frame ${id}: ${alt}`}
            className="aspect-[8/5] w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
        ))}
      </div>
    </div>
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

export function DatasetBreadcrumb() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/datasets">Datasets</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>pallet-detection</BreadcrumbPage>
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
  Avatar,
  AvatarFallback,
  AvatarImage,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
} from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";

/** Ancestors are links; the current page is a BreadcrumbPage, which is marked `aria-current` and not pressable. */
export default function Trail() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg border py-1.5 pr-1.5 pl-3">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/models">Models</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/models/detector-v3-2">detector-v3.2</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Evaluation</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <BellIcon />
        </Button>
        <Avatar size="sm">
          <AvatarImage src="/assets/people/lena-fischer.svg" alt="Lena Fischer" />
          <AvatarFallback>LF</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
```

#### Collapsed trail

A trail too deep to show in full keeps its first and last crumbs and folds the middle into a
`BreadcrumbEllipsis`. Make the ellipsis the trigger of a `DropdownMenu` that lists the hidden
crumbs, so they stay reachable. The trigger needs an `aria-label`, because the ellipsis itself is
hidden from assistive tech.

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
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl border p-2">
      <div className="px-1.5 pt-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/fleet">Fleet</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Show hidden pages"
                  className="flex items-center rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <BreadcrumbEllipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem asChild>
                    <a href="/fleet/monterrey">Monterrey</a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/fleet/monterrey/dc-2">DC-2</a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/fleet/monterrey/dc-2/aisle-14">Aisle 14</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>rb-07 Atlas</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex items-center gap-3 px-1.5 pb-1.5">
        <img
          src="/assets/robots/atlas.svg"
          alt=""
          loading="lazy"
          className="size-10 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">rb-07 Atlas</span>
          <span className="text-muted-foreground">
            Monterrey and DC-2 are folded into the menu.
          </span>
        </div>
      </div>
    </div>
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
  Badge,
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
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border p-4">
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
            <BreadcrumbPage>API keys</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-col gap-1">
        <span className="text-base font-medium">API keys</span>
        <span className="text-muted-foreground tabular-nums">3 active · 1 expires in 6 days</span>
      </div>
      <div className="flex items-center justify-between gap-3 border-t pt-3">
        <span className="font-mono">rk_live_…8f2a</span>
        <Badge variant="warning">Expires in 6 days</Badge>
      </div>
    </div>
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
  Badge,
} from "@robomous/ui-core";

/** Cap the width of a crumb that can hold a user-chosen name; the full text stays in `title`. */
export default function LongNames() {
  const run = "run-0412-detector-v3.2-finetune-low-light-warehouse-night-shift";

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-4">
      <Breadcrumb className="w-full">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem>
            <BreadcrumbLink href="/runs">Runs</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate" title={run}>
              {run}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-2">
        <Badge variant="info">Running · 62%</Badge>
        <span className="text-muted-foreground tabular-nums">epoch 25 of 40</span>
      </div>
      <span className="text-muted-foreground">Hover the last crumb to read the full name.</span>
    </div>
  );
}
```

#### Custom separator

`BreadcrumbSeparator` accepts children, so a slash can replace the chevron for a path-like trail,
such as an organisation, a project and a resource. It stays `aria-hidden` whatever you put in.

Demo `examples/catalog/src/demos/breadcrumb/custom-separator.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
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
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border p-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/robomous">robomous</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <SlashIcon />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbLink href="/robomous/warehouse-fleet">warehouse-fleet</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <SlashIcon />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>deployments</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-2 border-t pt-3 text-muted-foreground">
        <Avatar size="sm">
          <AvatarImage src="/assets/people/hannah-kim.svg" alt="" />
          <AvatarFallback>HK</AvatarFallback>
        </Avatar>
        <span>Hannah Kim · organisation / project / resource</span>
      </div>
    </div>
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

`Breadcrumb` renders a `<nav aria-label="breadcrumb">` around an ordered list, so screen readers
announce a breadcrumb landmark and the position in the trail. `BreadcrumbPage` carries
`aria-current="page"`, and the separators and ellipsis are `aria-hidden`.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves between the crumb links; the current page is not a tab stop. |
| Enter | Follows the focused link. |

## Related

- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [Pagination](pagination.md): A page-by-page control built from real anchors, not buttons, so every step works without JavaScript. `isActive` marks the current page for the eye and for assistive tech together.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
