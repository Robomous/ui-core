# Item

> A row with its own media, title, description and actions, for a list where each entry is more than one line of text.

```tsx
import {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
} from "@robomous/ui-core";
```

- **Category:** Data display
- **Built on:** Radix Slot
- **Source:** `src/components/item.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Each entry in a list is more than one line, with media, a title, a description and its own actions, such as a file, a member or an integration.

## When not to use

For a bounded surface with a header and a footer, use Card. For data the reader compares across shared columns, use Table.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Item` | `item` | — |
| `ItemMedia` | `item-media` | — |
| `ItemContent` | `item-content` | — |
| `ItemActions` | `item-actions` | — |
| `ItemGroup` | `item-group` | — |
| `ItemSeparator` | `item-separator` | — |
| `ItemTitle` | `item-title` | — |
| `ItemDescription` | `item-description` | — |
| `ItemHeader` | `item-header` | — |
| `ItemFooter` | `item-footer` | — |

## API

### Item

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline" \| "muted"` | `"default"` | — |
| `size` | `"default" \| "sm" \| "xs"` | `"default"` | — |
| `asChild` | `boolean` | `false` | — |
| `className` | `string` | — | — |

### ItemMedia

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "icon" \| "image"` | `"default"` | — |
| `className` | `string` | — | — |

### ItemContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ItemActions

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ItemGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ItemSeparator

Accepts everything `React.ComponentProps<typeof Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ItemTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ItemDescription

Accepts everything `React.ComponentProps<"p">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ItemHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ItemFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

- `Item` `variant`: `default` (default), `outline`, `muted`
- `Item` `size`: `default` (default), `sm`, `xs`
- `ItemMedia` `variant`: `default` (default), `icon`, `image`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **Composes:** `Separator`
- **`asChild`:** `Item`, `ItemSeparator`

## Guide

Demo `examples/catalog/src/demos/item/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@robomous/ui-core";
import { Fragment } from "react";

const portrait = (slug: string) => `/assets/people/${slug}.svg`;

const members = [
  {
    initials: "HK",
    image: portrait("hannah-kim"),
    name: "Hannah Kim",
    email: "hannah.kim@robomous.ai",
    role: "Owner",
  },
  {
    initials: "DO",
    image: portrait("daniel-okafor"),
    name: "Daniel Okafor",
    email: "daniel.okafor@robomous.ai",
    role: "Admin",
  },
  {
    initials: "SB",
    image: portrait("sofia-brennan"),
    name: "Sofia Brennan",
    email: "sofia.brennan@robomous.ai",
    role: "Annotator",
  },
];

/** A team list: an avatar, a name and email that truncate before they push, and a role badge and action at the trailing edge. */
export default function Overview() {
  return (
    <ItemGroup className="w-full max-w-lg gap-0 rounded-lg border p-1">
      {members.map((member, index) => (
        <Fragment key={member.email}>
          {index > 0 ? <ItemSeparator className="my-0" /> : null}
          <Item>
            <ItemMedia>
              <Avatar>
                <AvatarImage src={member.image} alt="" />
                <AvatarFallback>{member.initials}</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{member.name}</ItemTitle>
              <ItemDescription>{member.email}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge variant="quiet">{member.role}</Badge>
              <Button variant="ghost" size="sm">
                Edit
              </Button>
            </ItemActions>
          </Item>
        </Fragment>
      ))}
    </ItemGroup>
  );
}
```

### Usage

```tsx
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@robomous/ui-core";
import { BotIcon } from "@robomous/ui-core/icons";

export function RobotRow() {
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <BotIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>rb-07 Atlas</ItemTitle>
        <ItemDescription>Docked at bay 3, battery 82%</ItemDescription>
      </ItemContent>
    </Item>
  );
}
```

> **Note: Actions live beside the content**
>
> Put trailing controls in `ItemActions`, a sibling of `ItemContent`, never inside it. The content
> takes the remaining width and truncates its title and description, so the actions keep theirs.

### Composition

```text
ItemGroup
├─ Item
│  ├─ ItemHeader         optional: a full row above
│  ├─ ItemMedia
│  ├─ ItemContent
│  │  ├─ ItemTitle
│  │  └─ ItemDescription
│  ├─ ItemActions
│  └─ ItemFooter         optional: a full row below
└─ ItemSeparator
```

### Examples

#### Variants

`default` is borderless and sits flush in whatever holds it. `outline` draws its own border, so a
row reads as a distinct card. `muted` fills with the muted surface, for a row that is present but
demoted, like a robot in maintenance among active ones.

Demo `examples/catalog/src/demos/item/variants.tsx`:

```tsx
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@robomous/ui-core";
import { BotIcon, MapPinIcon, WrenchIcon } from "@robomous/ui-core/icons";

/** Three variants: `default` is borderless, `outline` draws a border, `muted` fills with the muted surface. */
export default function Variants() {
  return (
    <div className="grid w-full max-w-lg grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3">
      <span className="font-mono text-xs text-muted-foreground">default</span>
      <Item>
        <ItemMedia variant="icon">
          <BotIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>rb-07 Atlas</ItemTitle>
          <ItemDescription>Docked at bay 3, battery 82%</ItemDescription>
        </ItemContent>
      </Item>
      <span className="font-mono text-xs text-muted-foreground">outline</span>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <BotIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>rb-12 Kestrel</ItemTitle>
          <ItemDescription>Zone B sweep, 6 of 14 aisles</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="icon-sm" aria-label="Locate rb-12 Kestrel">
            <MapPinIcon />
          </Button>
        </ItemActions>
      </Item>
      <span className="font-mono text-xs text-muted-foreground">muted</span>
      <Item variant="muted">
        <ItemMedia variant="icon">
          <WrenchIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>rb-03 Nopal</ItemTitle>
          <ItemDescription>In maintenance until Friday</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  );
}
```

#### Sizes

`size` is `default`, `sm` or `xs`, three steps of one scale: each trims the row's padding and the
gap between media and text, and shrinks the icon tile with them (40, 32 and 24px). `xs` also
tightens the space between title and description. Use the small sizes for lists in
sidebars and popovers, where rows repeat tightly.

Demo `examples/catalog/src/demos/item/sizes.tsx`:

```tsx
import {
  Badge,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@robomous/ui-core";
import { CpuIcon } from "@robomous/ui-core/icons";

const models = [
  { size: "default", name: "detector-v3.2", map: "0.912", status: "production" },
  { size: "sm", name: "detector-v3.1", map: "0.897", status: "staging" },
  { size: "xs", name: "detector-v3.0", map: "0.871", status: "archived" },
] as const;

/** `sm` shrinks the icon tile; `xs` shrinks it further and trims the row's padding and the gap inside its content. */
export default function Sizes() {
  return (
    <div className="grid w-full max-w-lg grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3">
      {models.map(({ size, name, map, status }) => (
        <div key={size} className="contents">
          <span className="font-mono text-xs text-muted-foreground">{size}</span>
          <Item variant="outline" size={size}>
            <ItemMedia variant="icon">
              <CpuIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>
                mAP@50 <span className="tabular-nums">{map}</span>
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge variant="quiet">{status}</Badge>
            </ItemActions>
          </Item>
        </div>
      ))}
    </div>
  );
}
```

#### Media

`ItemMedia` has three variants. `default` leaves its content unstyled, for something that already
carries its own size, like a status dot or an `Avatar`. `icon` puts an icon on a muted tile.
`image` crops whatever `<img>` it wraps to a fixed square that shrinks with `size`.

Demo `examples/catalog/src/demos/item/media.tsx`:

```tsx
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@robomous/ui-core";
import { VideoIcon } from "@robomous/ui-core/icons";

/** `ItemMedia` `variant`: `default` leaves leading content unstyled, `icon` sizes an icon, `image` crops a thumbnail to a fixed square. */
export default function Media() {
  return (
    <div className="grid w-full max-w-lg grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3">
      <span className="font-mono text-xs text-muted-foreground">default</span>
      <Item variant="outline">
        <ItemMedia>
          <span aria-hidden="true" className="size-2 rounded-full bg-success" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>cam-b07</ItemTitle>
          <ItemDescription>Online, dock A</ItemDescription>
        </ItemContent>
      </Item>
      <span className="font-mono text-xs text-muted-foreground">icon</span>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <VideoIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Monterrey DC-2</ItemTitle>
          <ItemDescription>48 cameras, 30-day retention</ItemDescription>
        </ItemContent>
      </Item>
      <span className="font-mono text-xs text-muted-foreground">image</span>
      <Item variant="outline">
        <ItemMedia variant="image">
          <img
            src="/assets/frames/dock.svg"
            alt="Latest frame from cam-b07: loading dock A with one roll-up door open, one half open, and workers by the staged pallets"
            loading="lazy"
            className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Latest frame, cam-b07</ItemTitle>
          <ItemDescription>Captured 2 seconds ago</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  );
}
```

#### Header and footer

`ItemHeader` and `ItemFooter` each take a full row, above and below the media and content line.
Use them for metadata that applies to the whole item, such as an identifier and status on top, or
progress underneath, without squeezing it into the description.

Demo `examples/catalog/src/demos/item/header-footer.tsx`:

```tsx
import {
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemHeader,
  ItemTitle,
  Progress,
} from "@robomous/ui-core";

/** `ItemHeader` and `ItemFooter` each take a full row, above and below the media and content line. */
export default function HeaderFooter() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemHeader>
        <span className="font-mono text-muted-foreground">deploy-2291</span>
        <Badge variant="info">rolling out</Badge>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>detector-v3.2 to Monterrey DC-2</ItemTitle>
        <ItemDescription>Replacing v3.1 on 48 cameras, 12 at a time.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">
          Roll back
        </Button>
      </ItemActions>
      <ItemFooter>
        <Progress value={75} aria-label="Cameras updated" />
        <span className="shrink-0 tabular-nums text-muted-foreground">36 / 48</span>
      </ItemFooter>
    </Item>
  );
}
```

#### Group with a separator

`ItemGroup` is `role="list"` and every `Item` inside it becomes a `listitem`, so assistive
technology reads the rows as a list with a count. `ItemSeparator` marks the boundary between rows
in place of each item drawing its own border; it is decorative, so it doesn't break the list.
Here the group sits inside a `Card`, which is the usual home for a settings-style list.

Demo `examples/catalog/src/demos/item/group.tsx`:

```tsx
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@robomous/ui-core";
import { BellIcon, DatabaseIcon, GitBranchIcon } from "@robomous/ui-core/icons";
import { Fragment } from "react";

const integrations = [
  {
    icon: DatabaseIcon,
    name: "S3 bucket",
    detail: "Exports land in s3://vision-exports",
    connected: true,
  },
  {
    icon: GitBranchIcon,
    name: "GitHub",
    detail: "Model cards sync to robomous/detectors",
    connected: true,
  },
  {
    icon: BellIcon,
    name: "Slack",
    detail: "Review alerts post to #vision-review",
    connected: false,
  },
];

/** `ItemGroup` is a list and each `Item` in it a list item; `ItemSeparator` sits between rows in place of each item's own border. */
export default function Group() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Integrations</CardTitle>
        <CardDescription>Where exports, model cards and alerts are sent.</CardDescription>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-0">
          {integrations.map(({ icon: Icon, name, detail, connected }, index) => (
            <Fragment key={name}>
              {index > 0 ? <ItemSeparator className="my-0" /> : null}
              <Item>
                <ItemMedia variant="icon">
                  <Icon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{name}</ItemTitle>
                  <ItemDescription>{detail}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Badge variant={connected ? "success" : "quiet"}>
                    {connected ? "connected" : "not connected"}
                  </Badge>
                </ItemActions>
              </Item>
            </Fragment>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}
```

#### As a link

`asChild` hands the row's classes to an anchor, so the whole item is one link and one tab stop,
and the row tints on hover. A linked item keeps its link role — it never becomes a `listitem` —
so put a set of linked rows in a `nav` rather than an `ItemGroup`.

Demo `examples/catalog/src/demos/item/as-child.tsx`:

```tsx
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@robomous/ui-core";
import { ChevronRightIcon } from "@robomous/ui-core/icons";

const datasets = [
  {
    slug: "pallet-detection",
    detail: "18,204 frames, 4 batches in review",
    image: "/assets/frames/dock.svg",
  },
  {
    slug: "forklift-night",
    detail: "8,730 frames, all reviewed",
    image: "/assets/frames/aisle-night.svg",
  },
  {
    slug: "shelf-inspection-2026",
    detail: "860 frames, annotation not started",
    image: "/assets/frames/aisle-3.svg",
  },
];

/** `asChild` hands the row's classes to an anchor: the whole item is one link and one tab stop, and the row tints on hover. */
export default function AsChild() {
  return (
    <nav aria-label="Datasets" className="flex w-full max-w-md flex-col gap-1">
      {datasets.map((dataset) => (
        <Item key={dataset.slug} asChild variant="outline">
          <a href={`/datasets/${dataset.slug}`}>
            <ItemMedia variant="image">
              <img
                src={dataset.image}
                alt=""
                loading="lazy"
                className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{dataset.slug}</ItemTitle>
              <ItemDescription>{dataset.detail}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            </ItemActions>
          </a>
        </Item>
      ))}
    </nav>
  );
}
```

### Guidelines

**Do**

- Keep the title to a name and the description to one line of state.
- Use `ItemMedia variant="icon"` when every row in the list has an icon, so the titles align.
- Use `asChild` with an `<a>` when the whole row navigates.
- Wrap a set of rows in `ItemGroup`, so they are announced as a list.

**Don't**

- Don't put several competing buttons in `ItemActions`; one action or one menu reads cleanly.
- Don't mix `outline` and `default` rows in one group unless the border carries meaning.
- Don't nest a link inside an `Item` that is itself a link.
- Don't rely on the description for key information: it clamps to two lines.

### Accessibility

`ItemGroup` renders `role="list"` and each `Item` inside it `role="listitem"`; outside a group an
`Item` is a plain row with no role. An `Item` with `asChild` keeps the semantics of the element you
give it, and its focus ring shows on `:focus-visible` only.

## Related

- [Card](card.md): A bounded surface for a header, a body and a footer, all sharing one spacing scale that a single `size` prop tightens at once.
- [Table](table.md): A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.
- [Avatar](avatar.md): A person or thing reduced to a circle, in three sizes carried as `data-size`. `AvatarFallback` stands in for a missing or still-loading image, so render it every time.
- [Attachment](attachment.md): An uploaded file as a card. `state` drives every part's styling, from a dashed idle drop target through a shimmering upload to a settled `done`.
