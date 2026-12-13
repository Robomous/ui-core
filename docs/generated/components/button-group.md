# ButtonGroup

> Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.

```tsx
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix Slot
- **Source:** `src/components/button-group.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Several buttons are siblings, such as steps in one direction or one subject with its modifiers, and should read as one control.

## When not to use

For one default action with a menu of close variants, use SplitButton. For a set whose items stay pressed, use ToggleGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ButtonGroup` | `button-group` | — |
| `ButtonGroupSeparator` | `button-group-separator` | — |
| `ButtonGroupText` | `button-group-text` | — |

Also exported: `buttonGroupVariants`.

## API

### ButtonGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Whether the buttons sit in a row (`horizontal`) or a column (`vertical`); the shared border and the corners follow. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ButtonGroupSeparator

Accepts everything `React.ComponentProps<typeof Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"vertical"` | Either `vertical` or `horizontal`. Defaults to `horizontal`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### ButtonGroupText

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<div>`, merging the part's props onto it, so it can be a link or any other element. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `ButtonGroup` `orientation`: `horizontal` (default), `vertical`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **Composes:** `Separator`
- **`asChild`:** `ButtonGroupSeparator`, `ButtonGroupText`

## Guide

Demo `examples/catalog/src/demos/button-group/overview.tsx`:

```tsx
import { Button, ButtonGroup, ButtonGroupText } from "@robomous/ui-core";
import { ChevronLeftIcon, ChevronRightIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const TOTAL = 12;

/** Two icon buttons welded around a read-only counter. */
export default function Overview() {
  const [page, setPage] = useState(3);

  return (
    <ButtonGroup aria-label="Pagination">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => setPage((current) => current - 1)}
      >
        <ChevronLeftIcon />
      </Button>
      <ButtonGroupText className="tabular-nums">
        Page {page} / {TOTAL}
      </ButtonGroupText>
      <Button
        variant="outline"
        size="icon"
        aria-label="Next page"
        disabled={page === TOTAL}
        onClick={() => setPage((current) => current + 1)}
      >
        <ChevronRightIcon />
      </Button>
    </ButtonGroup>
  );
}
```

### Usage

```tsx
import { Button, ButtonGroup, ButtonGroupText } from "@robomous/ui-core";

export function Pager({ page, total }: { page: number; total: number }) {
  return (
    <ButtonGroup>
      <Button variant="outline" size="icon" aria-label="Previous page">
        <ChevronLeftIcon />
      </Button>
      <ButtonGroupText>
        Page {page} / {total}
      </ButtonGroupText>
      <Button variant="outline" size="icon" aria-label="Next page">
        <ChevronRightIcon />
      </Button>
    </ButtonGroup>
  );
}
```

> **Warning: Filled buttons need a seam**
>
> The group removes the shared border between neighbours, which is what welds `outline` buttons.
> `default` and `secondary` have no border, so two of them would blur together: put a
> `ButtonGroupSeparator` between them.

### Composition

```text
ButtonGroup
├─ ButtonGroup               optional, for a group of groups
├─ ButtonGroupText
├─ ButtonGroupSeparator
└─ Button / Input / ...
```

### Examples

#### Text and input

`ButtonGroupText` is a muted, bordered label that takes a segment's place: a protocol, a unit, a
count. Beside an `Input` it reads as a prefix, and the input grows to fill what the text and the
button leave. Pass `asChild` to render the text as a `<label>` instead of a `div`. The input keeps
all four of its borders, so its focus colour lands on every side; the segment before it gives up its
edge instead.

Demo `examples/catalog/src/demos/button-group/text-input.tsx`:

```tsx
import {
  Button,
  ButtonGroup,
  ButtonGroupText,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";

/** Text and a button flank an input; the group rounds only the first and the last segment. */
export default function TextInput() {
  return (
    <FieldGroup className="w-full max-w-md">
      <Field>
        <FieldLabel htmlFor="url-address">Address</FieldLabel>
        <ButtonGroup className="w-full">
          <ButtonGroupText asChild>
            <label htmlFor="url-address">https://</label>
          </ButtonGroupText>
          <Input id="url-address" defaultValue="example.com" />
          <Button variant="outline">Check</Button>
        </ButtonGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="url-site">Site</FieldLabel>
        <ButtonGroup className="w-full">
          <ButtonGroupText>https://</ButtonGroupText>
          <Input id="url-site" defaultValue="acme" />
          <ButtonGroupText>.example.com</ButtonGroupText>
        </ButtonGroup>
      </Field>
    </FieldGroup>
  );
}
```

#### Separator

A `ButtonGroupSeparator` is a `Separator` underneath: it takes its orientation from the group, and
it is what keeps two filled buttons from running together. Use it for a main action welded to a
chevron that opens its options, or a button welded to an input; the input drops its own edge there,
so the seam is one line. For a ready-made version with the menu wired up, reach for
[SplitButton](/components/split-button).

Demo `examples/catalog/src/demos/button-group/split.tsx`:

```tsx
import { Button, ButtonGroup, ButtonGroupSeparator, Input } from "@robomous/ui-core";
import { ChevronDownIcon, SearchIcon } from "@robomous/ui-core/icons";

/**
 * A separator marks the seam between two segments; it takes its orientation from the group. Beside
 * an input it is the seam, and the input gives up its own edge there.
 */
export default function Split() {
  return (
    <div className="flex flex-col gap-4">
      <ButtonGroup>
        <Button variant="secondary">Save</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary" size="icon" aria-label="More save options">
          <ChevronDownIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="secondary" size="icon" aria-label="Search">
          <SearchIcon />
        </Button>
        <ButtonGroupSeparator />
        <Input aria-label="Query" placeholder="Search components" />
      </ButtonGroup>
    </div>
  );
}
```

#### Vertical

`orientation` is `"horizontal"` by default and always rendered as `data-orientation`.
`orientation="vertical"` stacks the segments and rounds the top and the bottom instead of the
ends. Use it for a short list of peer actions in a narrow panel; left-align the labels when the
group is wider than its content.

Demo `examples/catalog/src/demos/button-group/vertical.tsx`:

```tsx
import { Button, ButtonGroup } from "@robomous/ui-core";
import { CopyIcon, PencilIcon, TrashIcon } from "@robomous/ui-core/icons";

/** `orientation="vertical"` stacks the segments and rounds the top and bottom instead of the ends. */
export default function Vertical() {
  return (
    <ButtonGroup orientation="vertical" className="w-48" aria-label="Actions">
      <Button variant="outline" className="justify-start">
        <PencilIcon data-icon="inline-start" />
        Edit
      </Button>
      <Button variant="outline" className="justify-start">
        <CopyIcon data-icon="inline-start" />
        Duplicate
      </Button>
      <Button variant="outline" className="justify-start">
        <TrashIcon data-icon="inline-start" />
        Delete
      </Button>
    </ButtonGroup>
  );
}
```

#### Nested groups

A group that contains other groups spaces them apart instead of welding them. Each inner group
stays one control, so related actions cluster and the clusters stay distinct: navigation on one
side, a decision on the other.

Demo `examples/catalog/src/demos/button-group/nested.tsx`:

```tsx
import { Button, ButtonGroup } from "@robomous/ui-core";
import { ArrowLeftIcon, ArrowRightIcon } from "@robomous/ui-core/icons";

/** A group of groups: the outer group puts a gap between the two, each inner one stays welded. */
export default function Nested() {
  return (
    <ButtonGroup>
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label="Previous">
          <ArrowLeftIcon />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next">
          <ArrowRightIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Reject</Button>
        <Button variant="outline">Accept</Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
```

#### Sizes

`ButtonGroup` has no `size` prop. Each segment takes its own `size`, so use the matching text and
icon pair (`sm` with `icon-sm`, `lg` with `icon-lg`) to keep the group one height.

Demo `examples/catalog/src/demos/button-group/sizes.tsx`:

```tsx
import { Button, ButtonGroup } from "@robomous/ui-core";
import { MinusIcon, PlusIcon } from "@robomous/ui-core/icons";

/** The group has no size of its own: every segment takes the `size` you give its Button. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ButtonGroup aria-label="Zoom, small">
        <Button variant="outline" size="icon-sm" aria-label="Zoom out, small">
          <MinusIcon />
        </Button>
        <Button variant="outline" size="sm">
          Small
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Zoom in, small">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Zoom, default">
        <Button variant="outline" size="icon" aria-label="Zoom out">
          <MinusIcon />
        </Button>
        <Button variant="outline">Default</Button>
        <Button variant="outline" size="icon" aria-label="Zoom in">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Zoom, large">
        <Button variant="outline" size="icon-lg" aria-label="Zoom out, large">
          <MinusIcon />
        </Button>
        <Button variant="outline" size="lg">
          Large
        </Button>
        <Button variant="outline" size="icon-lg" aria-label="Zoom in, large">
          <PlusIcon />
        </Button>
      </ButtonGroup>
    </div>
  );
}
```

### Guidelines

**Do**

- Group actions that are siblings: steps in one direction, or one subject with its modifiers.
- Match sizes across segments so the group reads as one control.
- Put a `ButtonGroupSeparator` between filled buttons.
- Give icon-only segments an `aria-label`, and the group a name when its purpose is not obvious.

**Don't**

- Don't weld unrelated actions; a gap says they are separate.
- Don't put more than four or five segments in a group; use a menu instead.
- Don't mix a `default` button with outline neighbours; only one segment should win attention.
- Don't use it for a single selection that must stay on; that is a `ToggleGroup`.

### Accessibility

`ButtonGroup` renders a `div` with `role="group"`, so assistive tech announces its segments as one
set. Add an `aria-label` or `aria-labelledby` when the group's purpose is not clear from the
buttons alone. Each segment keeps its own semantics and tab stop.

| Key | Action |
| --- | --- |
| Tab | Moves focus through the group's segments one by one. |
| Enter / Space | Activates the focused button. |

## Related

- [SplitButton](split-button.md): One clear default action welded to a menu of its close variants. Only `default`, `secondary` and `outline` are offered, so a destructive button never hides in a dropdown.
- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
