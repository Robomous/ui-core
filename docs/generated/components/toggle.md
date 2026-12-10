# Toggle

> A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.

```tsx
import { Toggle, toggleVariants } from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix Toggle
- **Source:** `src/components/toggle.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

One option stays on until the reader turns it off, such as bold in an editor or a view setting.

## When not to use

For a one-shot action, use Button. For a setting in a form, use Checkbox, or Switch when it applies at once.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Toggle` | `toggle` | — |

Also exported: `toggleVariants`.

## API

### Toggle

Accepts everything `React.ComponentProps<typeof TogglePrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline"` | `"default"` | `default` has no border; `outline` draws one. |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | The toggle's height and padding: `default`, `sm` or `lg`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `Toggle` `variant`: `default` (default), `outline`
- `Toggle` `size`: `default` (default), `sm`, `lg`

## State

- `Toggle`: controlled with `pressed`, uncontrolled with `defaultPressed`; `onPressedChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Toggle`
- **`asChild`:** `Toggle`

## Guide

Demo `examples/catalog/src/demos/toggle/overview.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";
import { BookmarkIcon } from "@robomous/ui-core/icons";

/** An independent on/off preference; the label stays put while it flips. */
export default function Overview() {
  return (
    <Toggle variant="outline">
      <BookmarkIcon data-icon="inline-start" />
      Bookmark
    </Toggle>
  );
}
```

### Usage

```tsx
import { Toggle } from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";

export function WatchRun() {
  return (
    <Toggle variant="outline" defaultPressed>
      <BellIcon data-icon="inline-start" />
      Watch
    </Toggle>
  );
}
```

> **Note: The label never changes**
>
> A pressed `Toggle` is announced as "pressed" because of `aria-pressed`, so keep the same label in
> both states. Swapping "Watch" for "Unwatch" would read as "Unwatch, pressed", which says nothing
> useful.

### Composition

```text
Toggle
└─ <Icon data-icon="inline-start" | "inline-end" />   optional, beside the label
```

### Examples

#### Variants

`default` sits flush on the surface until it is pressed, which suits a dense toolbar that already
has a track around it. `outline` keeps a border in both states, so a lone toggle still reads as a
control.

Demo `examples/catalog/src/demos/toggle/variants.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";

/** `aria-pressed` carries the state; `outline` adds a border so a lone toggle still reads as a control. */
export default function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle>Default</Toggle>
      <Toggle defaultPressed>Default, pressed</Toggle>
      <Toggle variant="outline">Outline</Toggle>
      <Toggle variant="outline" defaultPressed>
        Outline, pressed
      </Toggle>
    </div>
  );
}
```

#### Sizes

Three heights, `sm`, `default` and `lg`, matched to the buttons and inputs a `Toggle` sits beside.
There is no separate square size: a bare icon already fits the minimum width.

Demo `examples/catalog/src/demos/toggle/sizes.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";

/** Three heights, matched to the buttons and inputs that sit beside a Toggle. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" size="sm">
        Small
      </Toggle>
      <Toggle variant="outline">Default</Toggle>
      <Toggle variant="outline" size="lg">
        Large
      </Toggle>
    </div>
  );
}
```

#### With a label

An icon and a word together read as one control, and the text makes the on state obvious without
relying on the fill alone. `data-icon="inline-start"` trims the padding on that side, as it does
on a `Button`.

Demo `examples/catalog/src/demos/toggle/with-a-label.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@robomous/ui-core/icons";

/** An icon and a word read as one control; `data-icon` pads the icon the way it does on a Button. */
export default function WithALabel() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" defaultPressed>
        <BoldIcon data-icon="inline-start" />
        Bold
      </Toggle>
      <Toggle variant="outline">
        <ItalicIcon data-icon="inline-start" />
        Italic
      </Toggle>
      <Toggle variant="outline">
        <UnderlineIcon data-icon="inline-start" />
        Underline
      </Toggle>
    </div>
  );
}
```

#### Controlled

Use `pressed` and `onPressedChange` when the toggle drives something else, here a line of text that
follows it. For a plain preference with no side effect, `defaultPressed` is enough.

Demo `examples/catalog/src/demos/toggle/controlled.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** `pressed` and `onPressedChange` let the Toggle drive other state. */
export default function Controlled() {
  const [watching, setWatching] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline" pressed={watching} onPressedChange={setWatching}>
        <BellIcon data-icon="inline-start" />
        Watch
      </Toggle>
      <span className="text-muted-foreground">
        {watching ? "You'll be notified of changes." : "You won't be notified."}
      </span>
    </div>
  );
}
```

#### Disabled

A disabled `Toggle` keeps the state it had, on or off, and drops to half opacity. Explain nearby
why it cannot be changed rather than leaving the reader to guess.

Demo `examples/catalog/src/demos/toggle/disabled.tsx`:

```tsx
import { Toggle } from "@robomous/ui-core";

/** A disabled Toggle keeps the state it had: off stays off, on stays on, and neither responds to a press. */
export default function Disabled() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" disabled>
        Off
      </Toggle>
      <Toggle variant="outline" defaultPressed disabled>
        On
      </Toggle>
    </div>
  );
}
```

### Guidelines

**Do**

- Use it for an option that stays on until turned off, such as a view setting or a subscription.
- Keep one label for both states and let the pressed fill show the change.
- Give an icon-only `Toggle` an `aria-label` that names what it turns on.
- Use `ToggleGroup` when several toggles belong to one set.

**Don't**

- Don't use it for a one-shot action; that is a `Button`.
- Don't use it for a setting inside a form that is saved later; a `Switch` or `Checkbox` fits better.
- Don't swap the label or icon between states; the pressed state already says it.
- Don't rely on the fill alone to show state in a row of identical icons; add text or a tooltip.

### Accessibility

A native `<button>` with `aria-pressed` set to `true` or `false` and `data-state` of `on` or `off`,
so assistive tech announces it as a toggle button. The focus ring shows on keyboard focus only.

| Key | Action |
| --- | --- |
| Enter / Space | Flips the pressed state. |
| Tab | Moves to the next control; a `disabled` toggle is skipped. |

## Related

- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
- [Switch](switch.md): A setting that applies the moment it is flipped. `role="switch"` with `aria-checked`, not a pressed button, which says something else.
- [Checkbox](checkbox.md): A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
