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

For a list whose entries are rows with media, a title and actions, use Item. For rows and columns of data, use Table.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Card` | `card` | — |
| `CardHeader` | `card-header` | — |
| `CardFooter` | `card-footer` | — |
| `CardTitle` | `card-title` | — |
| `CardAction` | `card-action` | — |
| `CardDescription` | `card-description` | — |
| `CardContent` | `card-content` | — |

## API

### Card

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm"` | `"default"` | — |
| `className` | `string` | — | — |

### CardHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CardFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CardTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CardAction

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CardDescription

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CardContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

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
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Progress,
} from "@robomous/ui-core";
import { PauseIcon } from "@robomous/ui-core/icons";

/** A training run as a card: status in the header, progress and metrics in the body, owner and actions in a ruled footer. */
export default function Overview() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Run 0418</CardTitle>
        <CardDescription>detector-v3.2 on gpu-node-03, started 14 minutes ago.</CardDescription>
        <CardAction>
          <Badge variant="info">running</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between">
            <span className="text-muted-foreground">Epoch</span>
            <span className="tabular-nums">38 / 60</span>
          </div>
          <Progress value={63} aria-label="Training progress" />
        </div>
        <dl className="grid grid-cols-3 gap-4">
          <div>
            <dt className="text-muted-foreground">mAP@50</dt>
            <dd className="font-heading text-sm font-medium tabular-nums">0.912</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Val loss</dt>
            <dd className="font-heading text-sm font-medium tabular-nums">0.241</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Frames</dt>
            <dd className="font-heading text-sm font-medium tabular-nums">18,204</dd>
          </div>
        </dl>
      </CardContent>
      <CardFooter className="gap-2 border-t">
        <Avatar size="sm">
          <AvatarImage src="/assets/people/daniel-okafor.svg" alt="" />
          <AvatarFallback>DO</AvatarFallback>
        </Avatar>
        <span className="mr-auto text-muted-foreground">Daniel Okafor</span>
        <Button variant="ghost">
          <PauseIcon data-icon="inline-start" />
          Pause
        </Button>
        <Button>View metrics</Button>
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

export function RunSummary() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Run 0418</CardTitle>
        <CardDescription>detector-v3.2 on gpu-node-03, started 14 minutes ago.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Epoch 38 of 60. Validation mAP@50 is 0.912.</p>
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
└─ CardFooter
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
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
} from "@robomous/ui-core";
import { EllipsisIcon } from "@robomous/ui-core/icons";

/** `CardAction` parks a control in the header's second column, aligned to the title however tall the header grows. */
export default function WithAction() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Card>
        <CardHeader>
          <CardTitle>rb-07 Atlas</CardTitle>
          <CardDescription>Docked at bay 3, Monterrey DC-2.</CardDescription>
          <CardAction>
            <Badge variant="success">charging</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <span className="text-muted-foreground">Battery</span>
              <span className="tabular-nums">82%</span>
            </div>
            <Progress value={82} aria-label="Battery level" />
            <p className="text-pretty text-muted-foreground">
              The next mission, a zone B sweep, starts at 90%.
            </p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>pallet-detection</CardTitle>
          <CardDescription>
            18,204 frames across 41 batches. Last export Oct 28, 14:32.
          </CardDescription>
          <CardAction>
            <Button variant="ghost" size="icon-sm" aria-label="Dataset actions">
              <EllipsisIcon />
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    </div>
  );
}
```

#### Form

A card makes a good frame for a short form. Give the footer a `border-t`: the rule marks it as the
place for actions, and the footer adds the matching top padding itself. Put the `form` inside the
card with the same `gap-(--card-spacing)`, so the fields keep the card's rhythm.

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
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";

/** A card around a form: the header says what it does, the footer's top rule sets the submit apart from the fields. */
export default function Form() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Create API key</CardTitle>
        <CardDescription>Keys can read datasets and call deployed models.</CardDescription>
      </CardHeader>
      <form className="flex flex-col gap-(--card-spacing)">
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="card-key-name">Name</FieldLabel>
              <Input id="card-key-name" placeholder="ci-pipeline" />
            </Field>
            <Field>
              <FieldLabel htmlFor="card-key-expiry">Expires in</FieldLabel>
              <Input
                id="card-key-expiry"
                defaultValue="90 days"
                aria-describedby="card-key-expiry-hint"
              />
              <FieldDescription id="card-key-expiry-hint">
                You will be emailed a week before it stops working.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t">
          <Button type="button" variant="ghost">
            Cancel
          </Button>
          <Button type="submit">Create key</Button>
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
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";
import { MaximizeIcon } from "@robomous/ui-core/icons";

/** An `<img>` as the first child bleeds to the card's edges: the top padding drops and the image takes the rounded corners. */
export default function CoverImage() {
  return (
    <Card className="w-full max-w-xs">
      <img
        src="/assets/frames/dock.svg"
        alt="Latest frame from cam-b07: Dock A with staged pallets, a pallet jack and two workers"
        loading="lazy"
        className="aspect-video w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <CardHeader>
        <CardTitle>cam-b07</CardTitle>
        <CardDescription>Dock A, Monterrey DC-2. Frame captured 2 seconds ago.</CardDescription>
        <CardAction>
          <Badge variant="success">online</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter className="gap-2">
        <Button variant="outline" size="sm">
          <MaximizeIcon data-icon="inline-start" />
          Open stream
        </Button>
        <span className="text-muted-foreground tabular-nums">2 people in view</span>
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
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

const team = [
  { initials: "SB", image: "/assets/people/sofia-brennan.svg" },
  { initials: "MT", image: "/assets/people/mei-tanaka.svg" },
  { initials: "JW", image: "/assets/people/jonas-weber.svg" },
];

/** The same card at both sizes: `size="sm"` tightens `--card-spacing` for header, content and footer at once. */
export default function Compact() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
      {(["default", "sm"] as const).map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <span className="font-mono text-xs text-muted-foreground">size="{size}"</span>
          <Card size={size}>
            <CardHeader>
              <CardTitle>Seats</CardTitle>
              <CardDescription>Annotators and reviewers on this team.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <AvatarGroup>
                {team.map(({ initials, image }) => (
                  <Avatar key={initials} size="sm">
                    <AvatarImage src={image} alt="" />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                ))}
                <AvatarGroupCount>+11</AvatarGroupCount>
              </AvatarGroup>
              <span className="tabular-nums">14 of 20 used</span>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm">
                Manage seats
              </Button>
            </CardFooter>
          </Card>
        </div>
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

const stats: {
  label: string;
  value: string;
  note: string;
  variant: "success" | "destructive" | "quiet";
}[] = [
  { label: "Streams online", value: "46", note: "of 48", variant: "success" },
  { label: "Streams offline", value: "2", note: "dock C", variant: "destructive" },
  { label: "Retention", value: "30 d", note: "default", variant: "quiet" },
];

/** Cards are the grid unit a dashboard is laid out from; `size="sm"` keeps a stat tile to one compact block. */
export default function StatTile() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
      {stats.map(({ label, value, note, variant }) => (
        <Card key={label} size="sm">
          <CardHeader>
            <CardDescription>{label}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
            <CardAction>
              <Badge variant={variant}>{note}</Badge>
            </CardAction>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
```

#### With a table

`CardContent` is where a `Table` often lives. The table brings its own bordered frame, so the card
only supplies the header and the inset around it.

Demo `examples/catalog/src/demos/card/with-table.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";

const members = [
  {
    name: "Lena Fischer",
    initials: "LF",
    image: "/assets/people/lena-fischer.svg",
    role: "Owner",
  },
  { name: "Ravi Shah", initials: "RS", image: "/assets/people/ravi-shah.svg", role: "Admin" },
  {
    name: "Sofia Brennan",
    initials: "SB",
    image: "/assets/people/sofia-brennan.svg",
    role: "Annotator",
  },
];

/** `CardContent` is where a `Table` usually lives: the card's own padding stays out of the table's cells. */
export default function WithTable() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Members</CardTitle>
        <CardDescription>People with access to this workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => (
              <TableRow key={member.name}>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Avatar size="sm">
                      <AvatarImage src={member.image} alt="" />
                      <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                    {member.name}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="quiet">{member.role}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

### Guidelines

**Do**

- Give every card a `CardTitle` that says what it holds, so a scan of the page reads as a list.
- Use `CardAction` for a single status or menu, kept in the header's second column.
- Rule the footer with `border-t` when it carries actions.
- Use `size="sm"` for repeated cards in dense layouts.

**Don't**

- Don't nest a card inside a card; use a `border` or an `Item` for the inner group.
- Don't override padding region by region; change `--card-spacing` instead.
- Don't make the whole card clickable with an `onClick` on the `div`; wrap the title in a link.
- Don't use a card for a single line of text; an `Alert` or plain paragraph is lighter.

### Accessibility

Every part is a plain `div`, so a card carries no role of its own. `CardTitle` is a `div`, not a
heading: when the card belongs in the page outline, put an `<h3>` inside it at the level that fits.

## Related

- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
- [Empty](empty.md): The panel that says what is missing and what to do about it, in place of a blank list.
- [Table](table.md): A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.
