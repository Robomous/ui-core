# Badge

> A small status or count marker with ten variants. The status ones read as a soft surface plus ink, never a stroke.

```tsx
import { Badge, badgeVariants } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** Radix Slot
- **Source:** `src/components/badge.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A short label states a status or a count, such as `finished` or `3 new`, next to the thing it describes.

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
| `variant` | `"default" \| "secondary" \| "destructive" \| "success" \| "warning" \| "info" \| "quiet" \| "outline" \| "ghost" \| "link"` | `"default"` | The badge's emphasis. `default` is the primary colour; `secondary`, `quiet`, `outline`, `ghost` and `link` are quieter; `destructive` marks a negative state; `success`, `warning` and `info` use their status roles. |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<span>`, merging the badge's props onto it, so a badge can be a link. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `Badge` `variant`: `default` (default), `secondary`, `destructive`, `success`, `warning`, `info`, `quiet`, `outline`, `ghost`, `link`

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

Ten variants in two groups. The plain hierarchy is `default`, `secondary`, `outline`, `quiet`,
`ghost` and `link`; `quiet` is the muted one, for a state that should not ask for attention. The
status roles are `success`, `info`, `warning` and `destructive`; they share one recipe, a soft
surface in the role under ink in the same role, because colour is never the only signal and status
is never a stroke.

Demo `examples/catalog/src/demos/badge/variants.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";

/** All ten variants: the plain hierarchy, then the status roles that carry a meaning. */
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

Put a badge inside a button's label to show how many items are behind it. Choose the variant by what
the number means: `destructive` for failures, `default` for work waiting, `quiet` for a total that
needs no action.

Demo `examples/catalog/src/demos/badge/counts.tsx`:

```tsx
import { Badge, Button } from "@robomous/ui-core";

/** A count rides inside the label it belongs to; `tabular-nums` keeps the width steady as it changes. */
export default function Counts() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm">
        Inbox
        <Badge variant="default" className="tabular-nums">
          24
        </Badge>
      </Button>
      <Button variant="ghost" size="sm">
        Failed
        <Badge variant="destructive" className="tabular-nums">
          3
        </Badge>
      </Button>
      <Button variant="ghost" size="sm">
        Archived
        <Badge variant="quiet" className="tabular-nums">
          118
        </Badge>
      </Button>
    </div>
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
- Pair colour with text, and with an icon when the state is easy to miss.

**Don't**

- Don't put a long sentence in a badge; it is a label, not a message.
- Don't mix more than two or three variants in one row.
- Don't use `destructive` for emphasis. It means something failed or ended.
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
