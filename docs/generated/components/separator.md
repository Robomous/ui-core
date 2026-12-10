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
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
import { Separator } from "@robomous/ui-core";

/** A horizontal rule between blocks and vertical rules between inline items. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">Title</span>
        <span className="text-muted-foreground">A short description.</span>
      </div>
      <Separator />
      <div className="flex items-center gap-4">
        <span>Item 1</span>
        <Separator orientation="vertical" />
        <span>Item 2</span>
        <Separator orientation="vertical" />
        <span>Item 3</span>
      </div>
    </div>
  );
}
```

### Usage

```tsx
import { Separator } from "@robomous/ui-core";

export function List() {
  return (
    <div className="flex flex-col gap-3">
      <span>Item 1</span>
      <Separator />
      <span>Item 2</span>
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
import { Separator } from "@robomous/ui-core";

const items = ["Item 1", "Item 2", "Item 3"];

/** One Separator between each pair of stacked rows, none after the last. */
export default function Horizontal() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {items.map((item, index) => (
        <div key={item} className="flex flex-col gap-3">
          {index > 0 && <Separator />}
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}
```

#### Vertical

`orientation="vertical"` divides inline items instead, such as a row of label and value pairs. It
stretches to the row's height, so it always matches the tallest item beside it.

Demo `examples/catalog/src/demos/separator/vertical.tsx`:

```tsx
import { Separator } from "@robomous/ui-core";

/** `orientation="vertical"` divides inline items; it stretches to the height of the row it sits in. */
export default function Vertical() {
  return (
    <div className="flex w-fit items-center gap-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Label</span>
        <span>Value 1</span>
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Label</span>
        <span>Value 2</span>
      </div>
      <Separator orientation="vertical" />
      <div className="flex flex-col gap-0.5">
        <span className="text-muted-foreground">Label</span>
        <span>Value 3</span>
      </div>
    </div>
  );
}
```

#### With a label

A rule has no slot for text, so compose it: two `Separator`s that flex to fill, with the label
between them. This is the "or" between two alternatives.

Demo `examples/catalog/src/demos/separator/with-label.tsx`:

```tsx
import { Separator } from "@robomous/ui-core";

/** A label between two rules: the Separators flex to fill, the text keeps its own width. */
export default function WithLabel() {
  return (
    <div className="flex w-full max-w-xs items-center gap-3">
      <Separator className="flex-1" />
      <span className="text-muted-foreground">or</span>
      <Separator className="flex-1" />
    </div>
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
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "@robomous/ui-core/icons";

/** A short vertical rule splits a dense toolbar into groups: `h-4` opts out of the stretch, `self-center` keeps it on the middle line. */
export default function Toolbar() {
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex h-9 w-fit items-center gap-1.5 rounded-lg border px-1"
    >
      <Button variant="ghost" size="icon-sm" aria-label="Bold">
        <BoldIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Italic">
        <ItalicIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Underline">
        <UnderlineIcon />
      </Button>
      <Separator orientation="vertical" className="h-4 data-vertical:self-center" />
      <Button variant="ghost" size="icon-sm" aria-label="Align left">
        <AlignLeftIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Align center">
        <AlignCenterIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Align right">
        <AlignRightIcon />
      </Button>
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
import { Separator } from "@robomous/ui-core";

/** `decorative={false}` exposes the rule as `role="separator"`: use it when it is the only thing marking the boundary. */
export default function Semantic() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <span>Section 1</span>
      <Separator decorative={false} aria-label="Between sections" />
      <span>Section 2</span>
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
