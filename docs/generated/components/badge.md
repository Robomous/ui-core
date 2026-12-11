# Badge

> A small status or count marker with eleven variants. The status ones read as a soft surface plus ink, never a stroke; `count` takes the colour of the control it ends.

```tsx
import { Badge, badgeVariants } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** Radix Slot
- **Source:** `src/components/badge.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A short label states a status or a count, such as `finished` or `3 new`, next to the thing it describes. A number at the end of a Button, tab, menu item or sidebar row is `variant="count"`.

## When not to use

For a message the reader has to read, use Alert. For something the reader presses, use Button.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Badge` | `badge` | — |

Also exported: `badgeVariants`.

## API

### Badge

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "secondary" \| "destructive" \| "success" \| "warning" \| "info" \| "quiet" \| "outline" \| "ghost" \| "link" \| "count"` | `"default"` | The badge's emphasis. `default` is the primary colour; `secondary`, `quiet`, `outline`, `ghost` and `link` are quieter; `destructive` marks a negative state; `success`, `warning` and `info` use their status roles. `count` is for a number or a short word that belongs to the control it ends: it takes its colour from the host and, as the host's last child, sits in a pocket at its trailing edge (see below). |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<span>`, merging the badge's props onto it, so a badge can be a link. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `Badge` `variant`: `default` (default), `secondary`, `destructive`, `success`, `warning`, `info`, `quiet`, `outline`, `ghost`, `link`, `count`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **`asChild`:** `Badge`

## Guide

Demo `examples/catalog/src/demos/badge/overview.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";

/** A status badge for state, a quiet one for metadata that doesn't ask for attention. */
export default function Overview() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success">Active</Badge>
      <Badge variant="quiet">Draft</Badge>
      <Badge variant="outline">v1.2</Badge>
    </div>
  );
}
```

### Usage

```tsx
import { Badge } from "@robomous/ui-core";

export function RunRow() {
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono">run-0187</span>
      <Badge variant="success">finished</Badge>
    </div>
  );
}
```

> **Note: A badge describes, it does not act**
>
> A `Badge` is a `span`. Make it a link with `asChild` and an `<a>`, never an `onClick`; for
> something that toggles or runs, use a `Toggle` or a `Button`.

### Composition

```text
Badge
└─ <Icon data-icon="inline-start" | "inline-end" />   optional
```

### Examples

#### Variants

Eleven variants in three groups. The plain hierarchy is `default`, `secondary`, `outline`, `quiet`,
`ghost` and `link`; `quiet` is the muted one, for a state that should not ask for attention. The
status roles are `success`, `info`, `warning` and `destructive`; they share one recipe, a soft
surface in the role under ink in the same role, because colour is never the only signal and status
is never a stroke. `count` is the odd one out: it has no colour of its own and is made to sit
inside a control (see *Counts*).

Demo `examples/catalog/src/demos/badge/variants.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";

/** All eleven variants: the plain hierarchy, `count` (it is made for a host), then the statuses. */
export default function Variants() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="quiet">Quiet</Badge>
        <Badge variant="ghost">Ghost</Badge>
        <Badge variant="link">Link</Badge>
        <Badge variant="count">12</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="success">Success</Badge>
        <Badge variant="info">Info</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="destructive">Destructive</Badge>
      </div>
    </div>
  );
}
```

#### With an icon

An icon gives the status a shape as well as a colour, which helps when colour alone is not enough.
`data-icon="inline-start"` or `"inline-end"` trims the padding on that side so the optical spacing
stays even.

Demo `examples/catalog/src/demos/badge/with-icon.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";
import { CircleCheckIcon, ClockIcon, TriangleAlertIcon } from "@robomous/ui-core/icons";

/** An icon backs the colour with a shape; `data-icon` tells the badge which side to pad. */
export default function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success">
        <CircleCheckIcon data-icon="inline-start" />
        Success
      </Badge>
      <Badge variant="warning">
        <TriangleAlertIcon data-icon="inline-start" />
        Warning
      </Badge>
      <Badge variant="quiet">
        <ClockIcon data-icon="inline-start" />
        Quiet
      </Badge>
    </div>
  );
}
```

#### Counts

`variant="count"` is for a number, or a short word such as `New`, that belongs to the control it
ends: put it last in a Button, tab, menu item or sidebar row. It paints no colour of its own. It
takes the host's ink and a 14% wash of that ink (18% on a solid Button, where a lighter wash would
vanish), so it follows every Button variant, hover, selection and theme, and reads at 4.5:1 or
more in all of them. A highlighted menu item repaints its descendants with its own ink, which is
the colour the badge already wears. An inactive tab dims its label to 60%, so the count there
takes the full ink.

The badge is a pocket at the host's trailing edge: the same inset above, below and after it (4px,
3px on `xs` and `sm`), a radius concentric with the host's (the host's radius minus the inset) and
more room than the other variants, a 20px box with 11px type. The host gives up its end padding to
make the inset, and the badge steps its height and type to the host's size. Anywhere else,
including a table cell, it is a plain rounded chip.

Demo `examples/catalog/src/demos/badge/counts.tsx`:

```tsx
import { Badge, Button } from "@robomous/ui-core";

const variants = [
  { variant: "default", label: "Deploy", count: "3" },
  { variant: "secondary", label: "Inbox", count: "24" },
  { variant: "outline", label: "Filters", count: "2" },
  { variant: "ghost", label: "Issues", count: "12" },
  { variant: "destructive", label: "Discard", count: "5" },
  { variant: "link", label: "View queue", count: "128" },
] as const;

const sizes = ["xs", "sm", "default", "lg"] as const;

/**
 * A `count` badge is the last child of the Button it counts. It wears the Button's ink on a wash of
 * itself, so one variant reads in all six, and it steps its height with the Button's size.
 */
export default function Counts() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {variants.map(({ variant, label, count }) => (
          <Button key={variant} variant={variant}>
            {label}
            <Badge variant="count">{count}</Badge>
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {sizes.map((size) => (
          <Button key={size} variant="outline" size={size}>
            Filters
            <Badge variant="count">2</Badge>
          </Button>
        ))}
      </div>
    </div>
  );
}
```

#### In tabs, rows and cells

The same badge in a tab, a sidebar row and a table cell, active and selected states included.

Demo `examples/catalog/src/demos/badge/in-hosts.tsx`:

```tsx
import {
  Badge,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@robomous/ui-core";
import { BotIcon, FolderKanbanIcon, WorkflowIcon } from "@robomous/ui-core/icons";

/** A `count` badge in the other hosts it knows: tabs, sidebar rows and table cells. */
export default function InHosts() {
  return (
    <div className="grid min-w-0 gap-6">
      <Tabs defaultValue="flows">
        <TabsList>
          <TabsTrigger value="flows">
            Flows
            <Badge variant="count">24</Badge>
          </TabsTrigger>
          <TabsTrigger value="deploys">
            Deploys
            <Badge variant="count">3</Badge>
          </TabsTrigger>
          <TabsTrigger value="inspection">
            Inspection
            <Badge variant="count">New</Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="flows">24 flows, 3 waiting to deploy.</TabsContent>
      </Tabs>

      <SidebarProvider persist={false} keyboardShortcut={false} className="min-h-0">
        <nav aria-label="Project" className="w-full max-w-64 rounded-lg bg-sidebar p-1">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>
                <FolderKanbanIcon />
                <span className="flex-1">Projects</span>
                <Badge variant="count">12</Badge>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <WorkflowIcon />
                <span className="flex-1">Flows</span>
                <Badge variant="count">24</Badge>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <BotIcon />
                <span className="flex-1">Robots</span>
                <Badge variant="count">New</Badge>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </nav>
      </SidebarProvider>

      <div className="overflow-x-auto rounded-lg border">
        <Table aria-label="Robots and their alerts">
          <TableHeader>
            <TableRow>
              <TableHead>Robot</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead className="text-right">Alerts</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono">AMR-07</TableCell>
              <TableCell>B · Picking</TableCell>
              <TableCell className="text-right">
                <Badge variant="count">0</Badge>
              </TableCell>
            </TableRow>
            <TableRow data-state="selected">
              <TableCell className="font-mono">FLT-03</TableCell>
              <TableCell>A · Inbound</TableCell>
              <TableCell className="text-right">
                <Badge variant="count">14</Badge>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
```

#### In a menu

A menu item highlights with `accent` and repaints every descendant with `accent-foreground`. The
`default` variant is a charcoal chip under that ink and goes unreadable there; `count` wears the
item's ink, so the number stays legible under the pointer and the arrow keys.

Demo `examples/catalog/src/demos/badge/in-menu.tsx`:

```tsx
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import {
  ChevronDownIcon,
  CopyIcon,
  FileCode2Icon,
  RocketIcon,
  ScanSearchIcon,
} from "@robomous/ui-core/icons";

/**
 * A count at the end of a menu item. The highlighted item repaints its descendants with
 * `accent-foreground`; the badge already wears the item's ink, so it stays readable.
 */
export default function InMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          Flow actions
          <Badge variant="count">4</Badge>
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <CopyIcon />
            Duplicate flow
          </DropdownMenuItem>
          <DropdownMenuItem>
            <ScanSearchIcon />
            Simulate
            <Badge variant="count" className="ml-auto">
              New
            </Badge>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <FileCode2Icon />
            Export as YAML
            <Badge variant="count" className="ml-auto">
              2
            </Badge>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <RocketIcon />
            Deploy
            <Badge variant="count" className="ml-auto">
              3
            </Badge>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### As a link

`asChild` hands the badge's classes to the child, so a label can lead to a filtered view and still be
a real anchor: it is focusable, shows its URL and gets a hover state.

Demo `examples/catalog/src/demos/badge/as-link.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";

/** `asChild` hands the classes to an anchor: it stays a link, and the badge gains hover and focus styles. */
export default function AsLink() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge asChild variant="secondary">
        <a href="#option-1">Option 1</a>
      </Badge>
      <Badge asChild variant="secondary">
        <a href="#option-2">Option 2</a>
      </Badge>
      <Badge asChild variant="outline">
        <a href="#all">View all</a>
      </Badge>
    </div>
  );
}
```

#### In context

A status badge reads fastest beside the row it describes, not inside a sentence. Left-align it in
its own column so the eye can scan down the states.

Demo `examples/catalog/src/demos/badge/in-context.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";

const members = [
  { name: "Alex Morgan", status: "Active", variant: "success" },
  { name: "Sam Rivera", status: "Invited", variant: "info" },
  { name: "Jordan Lee", status: "Suspended", variant: "destructive" },
  { name: "Casey Kim", status: "Inactive", variant: "quiet" },
] as const;

/** A status badge in its own column, so the states scan down the list. */
export default function InContext() {
  return (
    <ul className="flex w-full max-w-sm flex-col gap-2 text-sm">
      {members.map(({ name, status, variant }) => (
        <li key={name} className="grid grid-cols-[1fr_6rem] items-center gap-3">
          <span className="truncate font-medium">{name}</span>
          <Badge variant={variant} className="justify-self-start">
            {status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
```

### Guidelines

**Do**

- Use one or two words in lowercase that name the state: `finished`, `diverged`.
- Keep a status in its own column or at the end of the row so states scan in a line.
- Choose the variant by meaning: `success` for done, `destructive` for failed, `quiet` for idle.
- Use `count` for a number at the end of a control, and make it the control's last child.
- Pair colour with text, and with an icon when the state is easy to miss.

**Don't**

- Don't put a long sentence in a badge; it is a label, not a message.
- Don't mix more than two or three variants in one row.
- Don't use `destructive` for emphasis. It means something failed or ended.
- Don't use `default` for a count inside a Button or a menu item: it vanishes on a primary host.
- Don't attach `onClick` to a badge; use `asChild` with a link or reach for a button.

### Accessibility

A `Badge` is a plain `span` with no role, so its text is read in the flow of the line around it.
That makes the words carry the meaning: never leave a status to colour alone. With `asChild` on an
anchor it is a normal link, focusable with a visible ring.

## Related

- [Alert](alert.md): An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
- [Avatar](avatar.md): A person or thing reduced to a circle, in three sizes carried as `data-size`. `AvatarFallback` stands in for a missing or still-loading image, so render it every time.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
