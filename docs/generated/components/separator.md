# Separator

> A one-pixel rule between two blocks of content or two inline items, decorative by default so a screen reader skips straight over it.

```tsx
import { Separator } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** Radix Separator
- **Source:** `src/components/separator.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Two blocks of content, or two inline items such as controls in a toolbar, change topic and spacing alone is too weak a signal.

## When not to use

For a boxed grouping of content, use Card. Between the segments of a ButtonGroup, use its own `ButtonGroupSeparator`.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Separator` | `separator` | — |

## API

### Separator

Accepts everything `React.ComponentProps<typeof SeparatorPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Either `vertical` or `horizontal`. Defaults to `horizontal`. |
| `decorative` | `boolean` | `true` | Whether or not the component is purely decorative. When true, accessibility-related attributes are updated so that that the rendered element is removed from the accessibility tree. |
| `className` | `string` | — | — |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Separator`
- **`asChild`:** `Separator`

## Guide

Demo `examples/catalog/src/demos/separator/overview.tsx`:

```tsx
import { Button, Separator } from "@robomous/ui-core";

/** A run summary: horizontal rules between its sections, vertical ones between the facts in the strip. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border p-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">detector-v3.2 · run 418</span>
        <span className="text-muted-foreground">Started 2h ago by María López</span>
      </div>
      <Separator />
      <div className="flex items-center gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground">Epoch</span>
          <span className="tabular-nums">42 / 120</span>
        </div>
        <Separator orientation="vertical" />
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground">mAP</span>
          <span className="tabular-nums">0.713</span>
        </div>
        <Separator orientation="vertical" />
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground">GPU</span>
          <span className="tabular-nums">A100 · 87%</span>
        </div>
      </div>
      <Separator />
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm">
          Pause
        </Button>
        <Button size="sm">Open run</Button>
      </div>
    </div>
  );
}
```

### Usage

```tsx
import { Separator } from "@robomous/ui-core";

export function SiteList() {
  return (
    <div className="flex flex-col gap-3">
      <span>Monterrey DC-2</span>
      <Separator />
      <span>Querétaro DC-1</span>
    </div>
  );
}
```

> **Note: A vertical rule needs a row to stretch in**
>
> `orientation="vertical"` is one pixel wide and `self-stretch` tall, so it takes the height of the
> flex row it sits in. In a block context it collapses to nothing; put it in a `flex` container, or
> give it an explicit `h-*`.

### Composition

```text
Separator
```

### Examples

#### Horizontal

The default orientation: a full-width hairline that divides stacked blocks. Place one between each
pair, not after the last item, so the list does not end on a stray rule.

Demo `examples/catalog/src/demos/separator/horizontal.tsx`:

```tsx
import { Badge, Separator } from "@robomous/ui-core";

const sites = [
  {
    name: "Monterrey DC-2",
    status: "14 robots · 3 charging",
    tone: "success" as const,
    label: "Healthy",
  },
  {
    name: "Querétaro DC-1",
    status: "9 robots · all on mission",
    tone: "success" as const,
    label: "Healthy",
  },
  {
    name: "Guadalajara Hub",
    status: "6 robots · 1 offline",
    tone: "warning" as const,
    label: "Attention",
  },
];

/** A horizontal rule between stacked rows: one Separator between each pair, none after the last. */
export default function Horizontal() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-4">
      <span className="text-sm font-medium">Sites</span>
      {sites.map(({ name, status, tone, label }) => (
        <div key={name} className="flex flex-col gap-3">
          <Separator />
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <span className="font-medium">{name}</span>
              <span className="text-muted-foreground tabular-nums">{status}</span>
            </div>
            <Badge variant={tone}>{label}</Badge>
          </div>
        </div>
      ))}
    </div>
  );
}
```

#### Vertical

`orientation="vertical"` divides inline items instead, such as the facts in a status strip. It
stretches to the row's height, so it always matches the tallest item beside it.

Demo `examples/catalog/src/demos/separator/vertical.tsx`:

```tsx
import { Avatar, AvatarFallback, Separator } from "@robomous/ui-core";

/** `orientation="vertical"` divides inline items; it stretches to the height of the row it sits in. */
export default function Vertical() {
  return (
    <div className="flex w-fit items-center gap-4 rounded-lg border px-4 py-3 text-xs">
      <div className="flex items-center gap-2">
        <Avatar>
          <AvatarFallback>A7</AvatarFallback>
        </Avatar>
        <span className="text-sm font-medium">atlas-07</span>
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Site</span>
        <span>Monterrey DC-2</span>
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Battery</span>
        <span className="tabular-nums">82%</span>
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Firmware</span>
        <span className="tabular-nums">2.8.1</span>
      </div>
    </div>
  );
}
```

#### With a label

A rule has no slot for text, so compose it: two `Separator`s that flex to fill, with the label
between them. This is the "or" between two sign-in methods.

Demo `examples/catalog/src/demos/separator/with-label.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
} from "@robomous/ui-core";

/** A label between two rules: the Separators flex to fill, the text keeps its own width. */
export default function WithLabel() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Sign in to Robomous</CardTitle>
        <CardDescription>Use your team's identity provider or an emailed link.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Button variant="outline">Continue with SSO</Button>
        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-muted-foreground">or</span>
          <Separator className="flex-1" />
        </div>
        <Button variant="outline">Sign in with a magic link</Button>
      </CardContent>
    </Card>
  );
}
```

#### Grouping a toolbar

In a dense toolbar a short vertical rule (`h-4 data-vertical:self-center`) splits tools into
clusters. A fixed height opts out of the stretch, and `self-center`
keeps the shorter rule on the row's middle line, so it stays lighter than the buttons around it.

Demo `examples/catalog/src/demos/separator/toolbar.tsx`:

```tsx
import { Button, Separator } from "@robomous/ui-core";
import {
  BoxIcon,
  HandIcon,
  MousePointer2Icon,
  Redo2Icon,
  Undo2Icon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@robomous/ui-core/icons";

/** Vertical rules split a dense toolbar into groups, so the reader finds tools by cluster instead of by scanning. */
export default function Toolbar() {
  return (
    <div className="flex w-fit flex-col items-center gap-3">
      <div
        role="toolbar"
        aria-label="Annotation tools"
        className="flex h-9 items-center gap-1.5 rounded-lg border px-1"
      >
        <Button variant="ghost" size="icon-sm" aria-label="Select">
          <MousePointer2Icon />
        </Button>
        <Button variant="secondary" size="icon-sm" aria-label="Draw box" aria-pressed="true">
          <BoxIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Pan">
          <HandIcon />
        </Button>
        <Separator orientation="vertical" className="h-4 data-vertical:self-center" />
        <Button variant="ghost" size="icon-sm" aria-label="Undo">
          <Undo2Icon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Redo">
          <Redo2Icon />
        </Button>
        <Separator orientation="vertical" className="h-4 data-vertical:self-center" />
        <Button variant="ghost" size="icon-sm" aria-label="Zoom out">
          <ZoomOutIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Zoom in">
          <ZoomInIcon />
        </Button>
      </div>
      <span className="text-muted-foreground">Tools · History · View</span>
    </div>
  );
}
```

#### Semantic

`decorative` is `true` by default: the rule renders with `role="none"` and assistive tech never
meets it. Pass `decorative={false}` only when the rule is the sole marker of a boundary, and
then it is announced as a `separator`; give it a label if the context is not obvious.

Demo `examples/catalog/src/demos/separator/semantic.tsx`:

```tsx
import { Badge, Separator } from "@robomous/ui-core";

/** `decorative={false}` exposes the rule as `role="separator"`: use it when it is the only thing marking the boundary. */
export default function Semantic() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">Training split</span>
          <span className="text-muted-foreground tabular-nums">8,420 images</span>
        </div>
        <Badge variant="secondary" className="tabular-nums">
          89%
        </Badge>
      </div>
      <Separator decorative={false} aria-label="Between splits" />
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">Validation split</span>
          <span className="text-muted-foreground tabular-nums">1,052 images</span>
        </div>
        <Badge variant="secondary" className="tabular-nums">
          11%
        </Badge>
      </div>
    </div>
  );
}
```

### Guidelines

**Do**

- Use a separator where the content changes topic and spacing alone is too weak a signal.
- Put a vertical rule in a flex row so it can stretch to the row's height.
- Leave `decorative` on when headings or layout already mark the boundary.
- Shorten a vertical rule with `h-4 data-vertical:self-center` inside toolbars so it stays quieter than the controls.

**Don't**

- Don't put a rule between every row of a long list; whitespace or a `divide-y` does that cheaper.
- Don't use a separator to add vertical space; use `gap-*` or margin.
- Don't set `decorative={false}` on rules that repeat what the layout already says.
- Don't draw a boxed card and a rule inside it for the same grouping; pick one.

### Accessibility

Decorative separators render with `role="none"`, so a screen reader skips them. With
`decorative={false}` the element becomes `role="separator"`, and a vertical one also carries
`aria-orientation="vertical"`. A separator is never focusable.

## Related

- [Card](card.md): A bounded surface for a header, a body and a footer, all sharing one spacing scale that a single `size` prop tightens at once.
- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [ButtonGroup](button-group.md): Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.
