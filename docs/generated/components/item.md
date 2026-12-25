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
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

Each entry in a list is more than one line, with media, a title, a description and its own actions, such as a file, a member or an integration.

## When not to use

For a bounded surface with a header and a footer, use Card. For data the reader compares across shared columns, use DataTable.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Item` | `item`, `item-list-item` | — |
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
| `variant` | `"default" \| "outline" \| "muted"` | `"default"` | The row's surface: `default` has no border, `outline` draws one, and `muted` fills it faintly. |
| `size` | `"default" \| "sm" \| "xs"` | `"default"` | How much padding the row has: `default`, `sm` or `xs`. |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<div>`, merging the row's props onto it, so a row can be a link. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemMedia

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "icon" \| "image"` | `"default"` | The media's shape. `default` is bare, `icon` is a glyph on a muted tile and `image` is a small rounded picture. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemActions

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemSeparator

Accepts everything `React.ComponentProps<typeof Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemDescription

Accepts everything `React.ComponentProps<"p">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ItemFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

/** A row with media, a title and description that truncate before they push, and an action at the trailing edge. */
export default function Overview() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia variant="icon">
        <FileTextIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Item title</ItemTitle>
        <ItemDescription>A short description of the item.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">
          Action
        </Button>
      </ItemActions>
    </Item>
  );
}
```

### Usage

```tsx
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

export function FileRow() {
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <FileTextIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Item title</ItemTitle>
        <ItemDescription>A short description of the item.</ItemDescription>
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
demoted among the others.

Demo `examples/catalog/src/demos/item/variants.tsx`:

```tsx
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

const variants = ["default", "outline", "muted"] as const;

/** Three variants: `default` is borderless, `outline` draws a border, `muted` fills with the muted surface. */
export default function Variants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {variants.map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemMedia variant="icon">
            <FileTextIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="capitalize">{variant}</ItemTitle>
            <ItemDescription>A short description of the item.</ItemDescription>
          </ItemContent>
        </Item>
      ))}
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
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";

const sizes = ["default", "sm", "xs"] as const;

/** `sm` shrinks the icon tile; `xs` shrinks it further and trims the row's padding and the gap inside its content. */
export default function Sizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {sizes.map((size) => (
        <Item key={size} variant="outline" size={size}>
          <ItemMedia variant="icon">
            <FileTextIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{size}</ItemTitle>
            <ItemDescription>A short description of the item.</ItemDescription>
          </ItemContent>
        </Item>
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
import { FileTextIcon } from "@robomous/ui-core/icons";

/** `ItemMedia` `variant`: `default` leaves leading content unstyled, `icon` sizes an icon, `image` crops an image to a fixed square. */
export default function Media() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Item variant="outline">
        <ItemMedia>
          <span aria-hidden="true" className="size-2 rounded-full bg-success" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Default</ItemTitle>
          <ItemDescription>Unstyled leading content, such as a status dot.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <FileTextIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Icon</ItemTitle>
          <ItemDescription>An icon on a muted tile.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="image">
          <img src="/assets/frames/dock.svg" alt="" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Image</ItemTitle>
          <ItemDescription>An image cropped to a fixed square.</ItemDescription>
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
  Item,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemHeader,
  ItemTitle,
} from "@robomous/ui-core";

/** `ItemHeader` and `ItemFooter` each take a full row, above and below the media and content line. */
export default function HeaderFooter() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemHeader>
        <span className="text-muted-foreground">Header</span>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>Item title</ItemTitle>
        <ItemDescription>A short description of the item.</ItemDescription>
      </ItemContent>
      <ItemFooter>
        <span className="text-muted-foreground">Footer</span>
      </ItemFooter>
    </Item>
  );
}
```

#### Group with a separator

`ItemGroup` is `role="list"` and every `Item` inside it becomes a `listitem`, so assistive
technology reads the rows as a list with a count. `ItemSeparator` marks the boundary between rows
in place of each item drawing its own border; it is decorative, so it doesn't break the list.

Demo `examples/catalog/src/demos/item/group.tsx`:

```tsx
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@robomous/ui-core";
import { FileTextIcon } from "@robomous/ui-core/icons";
import { Fragment } from "react";

const items = ["Item 1", "Item 2", "Item 3"];

/** `ItemGroup` is a list and each `Item` in it a list item; `ItemSeparator` sits between rows in place of each item's own border. */
export default function Group() {
  return (
    <ItemGroup className="w-full max-w-md gap-0 rounded-lg border p-1">
      {items.map((title, index) => (
        <Fragment key={title}>
          {index > 0 ? <ItemSeparator className="my-0" /> : null}
          <Item>
            <ItemMedia variant="icon">
              <FileTextIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>A short description of the item.</ItemDescription>
            </ItemContent>
          </Item>
        </Fragment>
      ))}
    </ItemGroup>
  );
}
```

#### As a link

`asChild` hands the row's classes to an anchor, so the whole item is one link and one tab stop,
and the row tints on hover. A linked item keeps its link role. Inside an `ItemGroup` it is wrapped in
a layout-less `listitem`, so the list still holds only list items; for a set of linked rows,
a `nav` is usually the better container.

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
import { ChevronRightIcon, FileTextIcon } from "@robomous/ui-core/icons";

const items = ["Item 1", "Item 2", "Item 3"];

/** `asChild` hands the row's classes to an anchor: the whole item is one link and one tab stop, and the row tints on hover. */
export default function AsChild() {
  return (
    <nav aria-label="Items" className="flex w-full max-w-md flex-col gap-1">
      {items.map((title, index) => (
        <Item key={title} asChild variant="outline">
          <a href={`/items/${index + 1}`}>
            <ItemMedia variant="icon">
              <FileTextIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>A short description of the item.</ItemDescription>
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
give it: inside a group a `listitem` wraps it, so the list stays valid, and outside one nothing is
added. Its focus ring shows on `:focus-visible` only.

## Related

- [Card](card.md): A bounded surface for a header, a body and a footer, all sharing one spacing scale that a single `size` prop tightens at once.
- [DataTable](data-table.md): The table of the system, on TanStack Table v9, for rows the reader compares across shared columns. It sorts, filters, hides columns, selects rows and pages, each slice controlled or held for you; turned off, it is a plain table with a caption, a summary row and a frame.
- [Avatar](avatar.md): A person or thing reduced to a circle, in three sizes carried as `data-size`. `AvatarFallback` stands in for a missing or still-loading image, so render it every time.
- [Attachment](attachment.md): An uploaded file as a card. `state` drives every part's styling, from a dashed idle drop target through a shimmering upload to a settled `done`.
