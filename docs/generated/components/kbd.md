# Kbd

> A real `<kbd>` for a single keystroke, with `KbdGroup` holding several keys together as one chord.

```tsx
import { Kbd, KbdGroup } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** native HTML
- **Source:** `src/components/kbd.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A key or a chord needs to be shown, such as the shortcut for a command or an instruction to press Esc.

## When not to use

For something the reader presses, use Button. For a command to run, use Snippet.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Kbd` | `kbd` | — |
| `KbdGroup` | `kbd-group` | — |

## API

### Kbd

Accepts everything `React.ComponentProps<"kbd">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### KbdGroup

Accepts everything `React.ComponentProps<"kbd">` does, plus:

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

Demo `examples/catalog/src/demos/kbd/overview.tsx`:

```tsx
import { Kbd, KbdGroup } from "@robomous/ui-core";

/** A `Kbd` for one key, and a `KbdGroup` for a chord. */
export default function Overview() {
  return (
    <div className="flex items-center gap-4">
      <Kbd>Esc</Kbd>
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </div>
  );
}
```

### Usage

```tsx
import { Kbd, KbdGroup } from "@robomous/ui-core";

export function ApproveHint() {
  return (
    <p>
      Approve the frame with{" "}
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>Enter</Kbd>
      </KbdGroup>
    </p>
  );
}
```

> **Note: It documents a shortcut; it does not create one**
>
> `Kbd` only draws the key. Binding the shortcut is your job, and the two must stay in step: a hint
> that shows `⌘K` over a handler that listens for something else is worse than no hint.

### Composition

```text
Kbd
KbdGroup
└─ Kbd
```

### Examples

#### Chord

`KbdGroup` holds a chord: keys that are pressed together and read as one shortcut, not a list of
separate ones.

Demo `examples/catalog/src/demos/kbd/chord.tsx`:

```tsx
import { Kbd, KbdGroup } from "@robomous/ui-core";

const chords = [
  ["⌘", "K"],
  ["⌘", "Shift", "P"],
  ["Ctrl", "Alt", "Delete"],
];

/** `KbdGroup` holds a chord: the keys read together as one shortcut, not a list of separate ones. */
export default function Chord() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {chords.map((keys) => (
        <KbdGroup key={keys.join("+")}>
          {keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </KbdGroup>
      ))}
    </div>
  );
}
```

#### Single key

A lone `Kbd` sits inline with body text, sized to the line rather than as a boxed control. Reach
for `KbdGroup` only once there is more than one key to read together.

Demo `examples/catalog/src/demos/kbd/single.tsx`:

```tsx
import { Kbd } from "@robomous/ui-core";

/** A real `<kbd>`, sized to sit inline with body text rather than as a boxed control. */
export default function Single() {
  return (
    <p className="text-muted-foreground">
      Press <Kbd>Enter</Kbd> to confirm or <Kbd>Esc</Kbd> to cancel.
    </p>
  );
}
```

#### Inside a button

`data-icon="inline-end"` pads a `KbdGroup` the same way it pads an icon, so the shortcut sits at the
label's edge. The button stays the control; the keys are a reminder of the faster path.

Demo `examples/catalog/src/demos/kbd/in-button.tsx`:

```tsx
import { Button, Kbd, KbdGroup } from "@robomous/ui-core";

/** `data-icon="inline-end"` pads a `KbdGroup` the same way it pads an icon, so the shortcut sits at the label's edge. */
export default function InButton() {
  return (
    <Button variant="outline">
      Save
      <KbdGroup data-icon="inline-end">
        <Kbd>⌘</Kbd>
        <Kbd>S</Kbd>
      </KbdGroup>
    </Button>
  );
}
```

#### Inside a tooltip

`Kbd`'s background and text recolour automatically inside a `TooltipContent`, so it reads on the
tooltip's own fill instead of the page's. This is the place for the shortcut of an icon-only button.

Demo `examples/catalog/src/demos/kbd/in-tooltip.tsx`:

```tsx
import {
  Button,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";

/** Inside a `TooltipContent`, `Kbd` recolours itself to sit on the tooltip's fill. */
export default function InTooltip() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Search">
            <SearchIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Search <Kbd>/</Kbd>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
```

#### By platform

Keycaps are plain children, so the modifier can follow the reader's platform. Render the neutral
form first and switch after mount, so server and client markup agree and nothing flashes in the
wrong key.

Demo `examples/catalog/src/demos/kbd/platform.tsx`:

```tsx
import { Kbd, KbdGroup } from "@robomous/ui-core";
import { useEffect, useState } from "react";

/** Keycaps are text, so they can follow the platform: ⌘ on a Mac, Ctrl everywhere else. */
export default function Platform() {
  const [modifier, setModifier] = useState("Ctrl");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setModifier("⌘");
  }, []);

  return (
    <KbdGroup>
      <Kbd>{modifier}</Kbd>
      <Kbd>S</Kbd>
    </KbdGroup>
  );
}
```

### Guidelines

**Do**

- Show one key per `Kbd` and group a chord in `KbdGroup`.
- Match the label of the key to what is on the keyboard: `Esc`, `Enter`, `Shift`.
- Put the hint at the edge of the control it triggers, or in its tooltip.
- Switch `⌘` to `Ctrl` for readers who are not on a Mac.

**Don't**

- Don't put a whole chord such as `Ctrl+Shift+L` in one `Kbd`; the parts read as separate keys.
- Don't use `Kbd` for buttons or badges; it is styled to look like a key, not a control.
- Don't show a shortcut that nothing handles.
- Don't rely on symbols alone for assistive tech; add `sr-only` text for `⌘` and `⇧`.

### Accessibility

`Kbd` renders a native `<kbd>`, which marks the text as keyboard input but adds no role and is not
focusable. It is `pointer-events-none` and `select-none`, so it never intercepts a click on the
control it decorates. Screen readers announce symbols such as `⌘` inconsistently; where the key
matters, include its name as visually hidden text.

## Related

- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
- [Tooltip](tooltip.md): A short label that appears near its trigger on hover or focus. `TooltipProvider` owns the shared `delayDuration`, which defaults to `0` here, and the content inverts with the page.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
