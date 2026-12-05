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
| `className` | `string` | — | — |

### KbdGroup

Accepts everything `React.ComponentProps<"kbd">` does, plus:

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

Demo `examples/catalog/src/demos/kbd/overview.tsx`:

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Kbd,
  KbdGroup,
  Separator,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";

/** A shortcut hint where the reader will reach for it: at the edge of the field it focuses, with the keys that drive the results beneath. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search robots, cameras, datasets" aria-label="Search" />
        <InputGroupAddon align="inline-end">
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </InputGroupAddon>
      </InputGroup>
      <Separator />
      <div className="flex items-center justify-between gap-4 text-muted-foreground">
        <span>
          <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move
        </span>
        <span>
          <Kbd>Enter</Kbd> to open
        </span>
        <span>
          <Kbd>Esc</Kbd> to close
        </span>
      </div>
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
separate ones. Use it for a shortcut sheet, where each action is paired with its keys.

Demo `examples/catalog/src/demos/kbd/chord.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Kbd,
  KbdGroup,
} from "@robomous/ui-core";

const shortcuts: [string, string[]][] = [
  ["Approve and next frame", ["⌘", "Enter"]],
  ["Flag as damaged-box", ["⌘", "D"]],
  ["Undo last box", ["⌘", "Z"]],
  ["Redo", ["⌘", "Shift", "Z"]],
  ["Toggle labels", ["Ctrl", "Shift", "L"]],
];

/** KbdGroup holds a chord: the keys read together as one shortcut, not a list of separate ones. */
export default function Chord() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Review shortcuts</CardTitle>
        <CardDescription>Work through batch 41 without leaving the keyboard.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-3 text-xs">
          {/* A dl allows one div around each term and its description, no deeper,
              so the rule between rows is the div's border, not a Separator. */}
          {shortcuts.map(([action, keys], index) => (
            <div
              key={action}
              className={`flex items-center justify-between gap-4 ${index > 0 ? "border-t pt-3" : ""}`}
            >
              <dt>{action}</dt>
              <dd>
                <KbdGroup>
                  {keys.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </KbdGroup>
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
```

#### Single key

A lone `Kbd` sits inline with body text, sized to the line rather than as a boxed control. Reach
for `KbdGroup` only once there is more than one key to read together.

Demo `examples/catalog/src/demos/kbd/single.tsx`:

```tsx
import { Badge, Kbd } from "@robomous/ui-core";
import { PentagonIcon } from "@robomous/ui-core/icons";

/** A real <kbd>, sized to sit inline with body text rather than as a boxed control. */
export default function Single() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">Polygon tool · frame-0417.jpg</span>
        <Badge variant="secondary">
          <PentagonIcon data-icon="inline-start" />
          <span className="tabular-nums">4 points</span>
        </Badge>
      </div>
      <p className="text-muted-foreground">
        Click to add a point. Press <Kbd>Enter</Kbd> to close the polygon, <Kbd>Backspace</Kbd> to
        drop the last point, or <Kbd>Esc</Kbd> to cancel the shape.
      </p>
    </div>
  );
}
```

#### Inside a button

`data-icon="inline-end"` pads a `KbdGroup` the same way it pads an icon, so the shortcut sits at the
label's edge. The button stays the control; the keys are a reminder of the faster path.

Demo `examples/catalog/src/demos/kbd/in-button.tsx`:

```tsx
import { Button, Kbd, KbdGroup } from "@robomous/ui-core";
import { CheckIcon, SearchIcon } from "@robomous/ui-core/icons";

/** data-icon="inline-end" pads a KbdGroup the same way it pads an icon, so the shortcut sits at the label's edge. */
export default function InButton() {
  return (
    <div className="flex w-fit flex-wrap items-center justify-center gap-2">
      <Button variant="outline">
        <SearchIcon data-icon="inline-start" />
        Search robots
        <KbdGroup data-icon="inline-end">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <Button variant="outline">
        <CheckIcon data-icon="inline-start" />
        Approve frame
        <KbdGroup data-icon="inline-end">
          <Kbd>⌘</Kbd>
          <Kbd>Enter</Kbd>
        </KbdGroup>
      </Button>
    </div>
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
import { MaximizeIcon, ZoomInIcon, ZoomOutIcon } from "@robomous/ui-core/icons";

const tools = [
  { label: "Zoom out", key: "-", icon: ZoomOutIcon },
  { label: "Zoom in", key: "+", icon: ZoomInIcon },
  { label: "Full screen", key: "F", icon: MaximizeIcon },
];

/** Inside a TooltipContent, Kbd's own background and text recolour to sit on the tooltip's fill: here the shortcuts of an icon-only viewer toolbar. */
export default function InTooltip() {
  return (
    <TooltipProvider>
      <div className="relative w-full max-w-sm overflow-hidden rounded-lg">
        <img
          src="/assets/frames/dock.svg"
          alt="Frame from cam-b07 on Dock A: four roll-up doors, staged pallets and two workers"
          loading="lazy"
          className="aspect-video w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div
          role="toolbar"
          aria-label="Viewer controls"
          className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg border bg-background p-1 shadow-sm"
        >
          {tools.map(({ label, key, icon: Icon }) => (
            <Tooltip key={label}>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={label}>
                  <Icon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {label} <Kbd>{key}</Kbd>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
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
import { Button, Kbd, KbdGroup } from "@robomous/ui-core";
import { SaveIcon } from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

/** Keycaps are text, so they can follow the platform: ⌘ on a Mac, Ctrl everywhere else. */
export default function Platform() {
  const [modifier, setModifier] = useState("Ctrl");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setModifier("⌘");
  }, []);

  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-lg border p-3">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">12 unsaved boxes</span>
        <span className="text-muted-foreground">frame-0418 of 2,350 · pallet-detection</span>
      </div>
      <Button variant="outline">
        <SaveIcon data-icon="inline-start" />
        Save
        <KbdGroup data-icon="inline-end">
          <Kbd>{modifier}</Kbd>
          <Kbd>S</Kbd>
        </KbdGroup>
      </Button>
    </div>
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
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
