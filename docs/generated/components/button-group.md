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
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | — |
| `className` | `string` | — | — |

### ButtonGroupSeparator

Accepts everything `React.ComponentProps<typeof Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"vertical"` | Either `vertical` or `horizontal`. Defaults to `horizontal`. |
| `className` | `string` | — | — |

### ButtonGroupText

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | — |
| `className` | `string` | — | — |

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
import { Badge, Button, ButtonGroup, ButtonGroupText } from "@robomous/ui-core";
import { ChevronLeftIcon, ChevronRightIcon, VideoIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const TOTAL_FRAMES = 480;

/** A frame stepper for video review: two icon buttons welded around a read-only counter. */
export default function Overview() {
  const [frame, setFrame] = useState(142);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border p-2">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/aisle.svg"
          alt="Camera frame of a racking aisle with a forklift and a worker in a yellow vest"
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="absolute top-[36.2%] left-[51%] h-[15.1%] w-[4.2%] rounded-sm border-2 border-warning">
          <span className="absolute -top-px left-0 -translate-y-full rounded-t-sm bg-warning px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
            forklift 0.94
          </span>
        </div>
        <div className="absolute top-[40%] left-[56.5%] h-[17.2%] w-[3.9%] rounded-sm border-2 border-info">
          <span className="absolute -bottom-px left-0 translate-y-full rounded-b-sm bg-info px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
            person 0.88
          </span>
        </div>
        <Badge variant="secondary" className="absolute bottom-2 left-2">
          <VideoIcon data-icon="inline-start" />
          cam-a12 · Aisle 14
        </Badge>
      </div>
      <div className="flex items-center justify-between gap-3 px-1 pb-1">
        <span className="text-muted-foreground tabular-nums">
          {(frame / 30).toFixed(2).padStart(5, "0")} s
        </span>
        <ButtonGroup aria-label="Frame stepper">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous frame"
            disabled={frame === 1}
            onClick={() => setFrame((current) => current - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          <ButtonGroupText className="tabular-nums">
            Frame {frame} / {TOTAL_FRAMES}
          </ButtonGroupText>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next frame"
            disabled={frame === TOTAL_FRAMES}
            onClick={() => setFrame((current) => current + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </ButtonGroup>
      </div>
    </div>
  );
}
```

### Usage

```tsx
import { Button, ButtonGroup, ButtonGroupText } from "@robomous/ui-core";

export function FrameStepper({ frame, total }: { frame: number; total: number }) {
  return (
    <ButtonGroup>
      <Button variant="outline" size="icon" aria-label="Previous frame">
        <ChevronLeftIcon />
      </Button>
      <ButtonGroupText>
        Frame {frame} / {total}
      </ButtonGroupText>
      <Button variant="outline" size="icon" aria-label="Next frame">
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
button leave. Pass `asChild` to render the text as a `<label>` instead of a `div`.

Demo `examples/catalog/src/demos/button-group/text-input.tsx`:

```tsx
import {
  Button,
  ButtonGroup,
  ButtonGroupText,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";

/** Text and a button flank an input; the group rounds only the first and the last segment. */
export default function TextInput() {
  return (
    <FieldGroup className="w-full max-w-md rounded-lg border p-4">
      <Field>
        <FieldLabel htmlFor="stream-address">Stream address</FieldLabel>
        <ButtonGroup className="w-full">
          <ButtonGroupText asChild className="font-mono">
            <label htmlFor="stream-address">rtsp://</label>
          </ButtonGroupText>
          <Input id="stream-address" defaultValue="10.4.2.31:554/dock-a" className="font-mono" />
          <Button variant="outline">Test stream</Button>
        </ButtonGroup>
        <FieldDescription>The camera must be reachable from the edge gateway.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="site-slug">Site address</FieldLabel>
        <ButtonGroup className="w-full">
          <ButtonGroupText className="font-mono">https://</ButtonGroupText>
          <Input id="site-slug" defaultValue="monterrey-dc2" className="font-mono" />
          <ButtonGroupText className="font-mono">.robomous.ai</ButtonGroupText>
        </ButtonGroup>
      </Field>
    </FieldGroup>
  );
}
```

#### Separator

A `ButtonGroupSeparator` is a `Separator` underneath: it takes its orientation from the group, and
it is what keeps two filled buttons from running together. Use it for a main action welded to a
chevron that opens its options. For a ready-made version with the menu wired up, reach for
[SplitButton](/components/split-button).

Demo `examples/catalog/src/demos/button-group/split.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
} from "@robomous/ui-core";
import { ChevronDownIcon } from "@robomous/ui-core/icons";

/** A separator marks the seam between two segments; it takes its orientation from the group. */
export default function Split() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src="/assets/people/daniel-okafor.svg" alt="" />
          <AvatarFallback>DO</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <span className="font-medium">detector-v3.2</span>
          <div className="flex items-center gap-2">
            <Badge variant="success">Passed eval</Badge>
            <span className="text-muted-foreground tabular-nums">mAP 0.71</span>
          </div>
        </div>
      </div>
      <ButtonGroup>
        <Button variant="secondary">Deploy to staging</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary" size="icon" aria-label="More deploy options">
          <ChevronDownIcon />
        </Button>
      </ButtonGroup>
    </div>
  );
}
```

#### Vertical

`orientation="vertical"` stacks the segments and rounds the top and the bottom instead of the
ends. Use it for a short list of peer actions in a narrow panel; left-align the labels when the
group is wider than its content.

Demo `examples/catalog/src/demos/button-group/vertical.tsx`:

```tsx
import { Badge, Button, ButtonGroup } from "@robomous/ui-core";
import { HouseIcon, PauseIcon, StethoscopeIcon } from "@robomous/ui-core/icons";

/** `orientation="vertical"` stacks the segments and rounds the top and bottom instead of the ends. */
export default function Vertical() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3 rounded-xl border p-1.5">
      <div className="relative aspect-[16/7] overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/aisle-3.svg"
          alt="rb-07's camera: a racking aisle with a worker in a yellow vest ahead"
          loading="lazy"
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <Badge variant="info" className="absolute top-2 right-2">
          On mission
        </Badge>
      </div>
      <div className="flex flex-col gap-3 px-1.5 pb-1.5">
        <div className="flex items-center gap-3">
          <img
            src="/assets/robots/atlas.svg"
            alt=""
            loading="lazy"
            className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">rb-07 Atlas</span>
            <span className="text-muted-foreground tabular-nums">Monterrey DC-2 · battery 82%</span>
          </div>
        </div>
        <ButtonGroup orientation="vertical" className="w-full" aria-label="Robot controls">
          <Button variant="outline" className="justify-start">
            <PauseIcon data-icon="inline-start" />
            Pause mission
          </Button>
          <Button variant="outline" className="justify-start">
            <HouseIcon data-icon="inline-start" />
            Return to dock
          </Button>
          <Button variant="outline" className="justify-start">
            <StethoscopeIcon data-icon="inline-start" />
            Run diagnostics
          </Button>
        </ButtonGroup>
      </div>
    </div>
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
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, XIcon } from "@robomous/ui-core/icons";

/** A group of groups: the outer group puts a gap between the two, each inner one stays welded. */
export default function Nested() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-xl border p-2">
      <div className="relative aspect-[2/1] overflow-hidden rounded-lg bg-muted">
        <img
          src="/assets/frames/conveyor.svg"
          alt="Overhead view of two sorting belts carrying parcels under a scanner gantry"
          loading="lazy"
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="absolute top-[30.4%] left-[33.7%] h-[17.5%] w-[8.8%] rounded-sm border-2 border-warning">
          <span className="absolute -top-px left-0 -translate-y-full rounded-t-sm bg-warning px-1 text-[0.625rem] whitespace-nowrap text-background tabular-nums">
            damaged-parcel 0.81
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 pl-1">
        <span className="pl-1 text-muted-foreground tabular-nums">Annotation 14 / 32</span>
        <ButtonGroup>
          <ButtonGroup>
            <Button variant="outline" size="icon" aria-label="Previous annotation">
              <ArrowLeftIcon />
            </Button>
            <Button variant="outline" size="icon" aria-label="Next annotation">
              <ArrowRightIcon />
            </Button>
          </ButtonGroup>
          <ButtonGroup>
            <Button variant="outline">
              <XIcon data-icon="inline-start" />
              Reject
            </Button>
            <Button variant="outline">
              <CheckIcon data-icon="inline-start" />
              Accept
            </Button>
          </ButtonGroup>
        </ButtonGroup>
      </div>
    </div>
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
    <div className="grid w-fit grid-cols-[4rem_auto_auto] items-center gap-x-8 gap-y-4">
      <span className="text-muted-foreground">sm</span>
      <ButtonGroup aria-label="Zoom, small">
        <Button variant="outline" size="icon-sm" aria-label="Zoom out">
          <MinusIcon />
        </Button>
        <Button variant="outline" size="sm" className="min-w-12 tabular-nums">
          100%
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Zoom in">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <span className="text-muted-foreground">icon-sm · sm · icon-sm</span>
      <span className="text-muted-foreground">default</span>
      <ButtonGroup aria-label="Zoom, default">
        <Button variant="outline" size="icon" aria-label="Zoom out">
          <MinusIcon />
        </Button>
        <Button variant="outline" className="min-w-12 tabular-nums">
          100%
        </Button>
        <Button variant="outline" size="icon" aria-label="Zoom in">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <span className="text-muted-foreground">icon · default · icon</span>
      <span className="text-muted-foreground">lg</span>
      <ButtonGroup aria-label="Zoom, large">
        <Button variant="outline" size="icon-lg" aria-label="Zoom out">
          <MinusIcon />
        </Button>
        <Button variant="outline" size="lg" className="min-w-12 tabular-nums">
          100%
        </Button>
        <Button variant="outline" size="icon-lg" aria-label="Zoom in">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <span className="text-muted-foreground">icon-lg · lg · icon-lg</span>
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
