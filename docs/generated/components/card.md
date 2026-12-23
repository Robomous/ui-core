# Card

> A bounded surface for a header, a body and a footer, all sharing one spacing scale that a single `size` prop tightens at once.

```tsx
import {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
} from "@robomous/ui-core";
```

- **Category:** Data display
- **Built on:** native HTML
- **Source:** `src/components/card.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Related content needs a bounded surface with a header, a body and a footer, such as a metric panel or a repeated summary.

## When not to use

For a list whose entries are rows with media, a title and actions, use Item. For rows and columns of data, use DataTable.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Card` | `card` | — |
| `CardHeader` | `card-header` | — |
| `CardFooter` | `card-footer` | The card's closing band: a muted surface with a top hairline, bled to the card's edges. Put the actions in it as direct children, and the context for them (when it changed, how many) in a `CardDescription`, which takes the start of the row and pushes the actions to the end. In a narrow card the metadata wraps onto its own line above the actions. Make it the card's last child, or the last child of the `form` that wraps the fields: the card then drops its bottom padding and the band follows the card's rounded corners. |
| `CardTitle` | `card-title` | — |
| `CardAction` | `card-action` | — |
| `CardDescription` | `card-description` | — |
| `CardContent` | `card-content` | — |

## API

### Card

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm"` | `"default"` | The spacing inside the card: `sm` tightens the padding and the gap between its parts. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CardHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CardFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CardTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CardAction

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CardDescription

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CardContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/card/overview.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

/** A header, a body and a footer band: the context at the start, the actions at the end. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Card title</CardTitle>
        <CardDescription>A short description of what the card holds.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>The body holds the content.</p>
      </CardContent>
      <CardFooter>
        <CardDescription>Edited 2 minutes ago</CardDescription>
        <Button variant="outline">Cancel</Button>
        <Button>Save</Button>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

export function Summary() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Card title</CardTitle>
        <CardDescription>A short description of what the card holds.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>The body holds the content.</p>
      </CardContent>
    </Card>
  );
}
```

> **Note: One variable sets the rhythm**
>
> The card reads `--card-spacing` for its padding, its gap and every region's inset, so `size="sm"`
> tightens the whole card by changing one value. Override that variable, not each region's padding.

### Composition

```text
Card
├─ <img />            optional, first child: bleeds to the edges
├─ CardHeader
│  ├─ CardTitle
│  ├─ CardDescription
│  └─ CardAction      optional: second column of the header
├─ CardContent
└─ CardFooter         optional, last child: a muted band bled to the edges
   ├─ CardDescription optional: the context, at the start
   └─ Button …        the actions, at the end
```

### Examples

#### Header action

`CardAction` opens a second column in `CardHeader` and pins itself to the title's row, however tall
the description makes the header. Use it for one status badge or one menu trigger, not a row of
buttons.

Demo `examples/catalog/src/demos/card/with-action.tsx`:

```tsx
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";
import { EllipsisIcon } from "@robomous/ui-core/icons";

/** `CardAction` parks a control in the header's second column, aligned to the title. */
export default function WithAction() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Card>
        <CardHeader>
          <CardTitle>Status badge</CardTitle>
          <CardDescription>The action is one badge.</CardDescription>
          <CardAction>
            <Badge variant="success">Active</Badge>
          </CardAction>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Menu trigger</CardTitle>
          <CardDescription>
            The action is one icon button, and it stays on the title's row however tall the
            description grows.
          </CardDescription>
          <CardAction>
            <Button variant="ghost" size="icon-sm" aria-label="Card actions">
              <EllipsisIcon />
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    </div>
  );
}
```

#### Footer

`CardFooter` is a muted band with a top hairline, bled to the card's edges, so it reads as the
place for actions and closes the card. Put the actions in it as direct children, secondary first and
the one that matters last: they sit at the end. Put the context for them in a `CardDescription`
(when it changed, how many): it takes the start of the row and, in a narrow card, wraps onto its own
line above the actions. Make the footer the card's last child. The card then drops its bottom
padding, and the band takes the card's rounded corners.

Demo `examples/catalog/src/demos/card/footer.tsx`:

```tsx
import {
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

/** The context sits at the start and the actions at the end; a narrow card wraps the context. */
export default function Footer() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 items-start gap-6 sm:grid-cols-[1fr_auto]">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Route pick-route-v3</CardTitle>
          <CardDescription>Warehouse north, 6 robots assigned.</CardDescription>
        </CardHeader>
        <CardFooter>
          <CardDescription>Updated 4 minutes ago</CardDescription>
          <Button variant="outline">Pause</Button>
          <Button>Open</Button>
        </CardFooter>
      </Card>
      <Card className="w-full sm:w-56">
        <CardHeader>
          <CardTitle>Narrow card</CardTitle>
          <CardDescription>The context wraps above the actions.</CardDescription>
        </CardHeader>
        <CardFooter>
          <CardDescription>Updated 4 minutes ago</CardDescription>
          <Button variant="outline">Pause</Button>
          <Button>Open</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
```

#### Form

A card makes a good frame for a short form. Wrap the content and the footer in a `form` with
`className="contents"`: the form leaves the card's layout alone, so the fields keep the card's
rhythm and the footer stays the last child.

Demo `examples/catalog/src/demos/card/form.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";

/** The footer band sets the actions apart from the fields, and closes the card. */
export default function Form() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Edit profile</CardTitle>
        <CardDescription>Change how your name appears to others.</CardDescription>
      </CardHeader>
      <form className="contents">
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="card-name">Name</FieldLabel>
              <Input id="card-name" defaultValue="Alex Morgan" />
            </Field>
            <Field>
              <FieldLabel htmlFor="card-email">Email</FieldLabel>
              <Input id="card-email" type="email" placeholder="name@example.com" />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="button" variant="ghost">
            Cancel
          </Button>
          <Button type="submit">Save</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
```

#### Cover image

An `<img>` as the first child bleeds to the card's edges: the top padding drops away and the image
takes the card's rounded corners. Give it a fixed aspect ratio so a grid of cards lines up, and a
footer can still carry the action below it.

Demo `examples/catalog/src/demos/card/cover-image.tsx`:

```tsx
import {
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

/** An `<img>` as the first child bleeds to the card's edges and takes its rounded corners. */
export default function CoverImage() {
  return (
    <Card className="w-full max-w-xs">
      <img
        src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
        alt=""
        className="aspect-video w-full bg-muted object-cover"
      />
      <CardHeader>
        <CardTitle>Cover image</CardTitle>
        <CardDescription>The image keeps a fixed aspect ratio.</CardDescription>
      </CardHeader>
      <CardFooter>
        <CardDescription>12 photos</CardDescription>
        <Button variant="outline" size="sm">
          Open
        </Button>
      </CardFooter>
    </Card>
  );
}
```

#### Compact

`size="sm"` tightens `--card-spacing` from 16px to 12px. Reach for it when cards repeat in a dense
grid or a sidebar, where the default padding would crowd out the content.

Demo `examples/catalog/src/demos/card/compact.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

/** `size="sm"` tightens `--card-spacing` for header, content and footer at once. */
export default function Compact() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
      {(["default", "sm"] as const).map((size) => (
        <Card key={size} size={size}>
          <CardHeader>
            <CardTitle>{size === "sm" ? "Small" : "Default"}</CardTitle>
            <CardDescription>A short description.</CardDescription>
          </CardHeader>
          <CardContent>
            <p>The body holds the content.</p>
          </CardContent>
          <CardFooter>
            <CardDescription>Updated today</CardDescription>
            <Button variant="outline" size="sm">
              Action
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
```

#### Stat tile

A card with only a header is the unit a dashboard is laid out from: `CardDescription` above for the
label, `CardTitle` below carrying the figure, and an optional `CardAction` for a status note. Add
`tabular-nums` so changing values don't jitter.

Demo `examples/catalog/src/demos/card/stat-tile.tsx`:

```tsx
import { Badge, Card, CardAction, CardDescription, CardHeader, CardTitle } from "@robomous/ui-core";

/** A card with only a header: the label above, the figure below and an optional `CardAction`. */
export default function StatTile() {
  return (
    <Card size="sm" className="w-full max-w-48">
      <CardHeader>
        <CardDescription>Label</CardDescription>
        <CardTitle className="text-2xl tabular-nums">1,248</CardTitle>
        <CardAction>
          <Badge variant="success">+12%</Badge>
        </CardAction>
      </CardHeader>
    </Card>
  );
}
```

#### With a table

`CardContent` is where a `DataTable` often lives. The table brings its own bordered frame, so the
card only supplies the header and the inset around it.

Demo `examples/catalog/src/demos/card/with-table.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  DataTableContent,
  createDataTableColumnHelper,
} from "@robomous/ui-core";

type Member = { name: string; role: string };

const MEMBERS: Member[] = [
  { name: "Alex Morgan", role: "Owner" },
  { name: "Sam Rivera", role: "Admin" },
  { name: "Jordan Lee", role: "Member" },
];

const column = createDataTableColumnHelper<Member>();
const columns = column.columns([
  column.accessor("name", { header: "Name" }),
  column.accessor("role", { header: "Role" }),
]);

/** `CardContent` is where a `DataTable` usually lives: the card's padding stays out of the table's cells. */
export default function WithTable() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Members</CardTitle>
        <CardDescription>People with access to this workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={MEMBERS} sortable={false} paginated={false}>
          <DataTableContent aria-label="Members" />
        </DataTable>
      </CardContent>
    </Card>
  );
}
```

### Guidelines

**Do**

- Give every card a `CardTitle` that says what it holds, so a scan of the page reads as a list.
- Use `CardAction` for a single status or menu, kept in the header's second column.
- Put actions in the `CardFooter` and the context for them in a `CardDescription` inside it.
- Make the footer the card's last child, so the band reaches the rounded edge.
- Use `size="sm"` for repeated cards in dense layouts.

**Don't**

- Don't nest a card inside a card; use a `border` or an `Item` for the inner group.
- Don't override padding region by region; change `--card-spacing` instead.
- Don't add a `border-t` or a background to the footer; it is already a band.
- Don't make the whole card clickable with an `onClick` on the `div`; wrap the title in a link.
- Don't use a card for a single line of text; an `Alert` or plain paragraph is lighter.

### Accessibility

Every part is a plain `div`, so a card carries no role of its own. `CardTitle` is a `div`, not a
heading: when the card belongs in the page outline, put an `<h3>` inside it at the level that fits.

## Related

- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
- [Empty](empty.md): The panel that says what is missing and what to do about it, in place of a blank list.
- [DataTable](data-table.md): The table of the system, on TanStack Table v9, for rows the reader compares across shared columns. It sorts, filters, hides columns, selects rows and pages, each slice controlled or held for you; turned off, it is a plain table with a caption, a summary row and a frame.
