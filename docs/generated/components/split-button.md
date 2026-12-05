# SplitButton

> One clear default action welded to a menu of its close variants. Only `default`, `secondary` and `outline` are offered, so a destructive button never hides in a dropdown.

```tsx
import { SplitButton } from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix Dropdown Menu
- **Source:** `src/components/split-button.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

One action is the clear default, and one to four close variants of it belong in a menu beside it.

## When not to use

For unrelated actions, use a DropdownMenu behind a single Button. For a set of equal buttons, use ButtonGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `SplitButton` | `split-button` | One clear default action welded to a menu of its close variants: `Deploy` beside `Deploy to preview`. Children are the menu's items — mirror the primary action as the first one, so a keyboard or screen-reader user meets the same set. Only `default`, `secondary` and `outline` are offered: a destructive action hidden in a dropdown is a sharp edge. |

## API

### SplitButton

Accepts everything `Omit<React.ComponentProps<"div">, "onClick">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` (required) | `React.ReactNode` | — | The primary action's visible label. |
| `icon` | `React.ReactNode` | — | — |
| `onClick` | `React.MouseEventHandler<HTMLButtonElement>` | — | — |
| `menuLabel` (required) | `string` | — | The trigger's accessible name, a sentence naming the set: `More deploy options`. |
| `menuAlign` | `"start" \| "end"` | `"start"` | `end` when the button sits flush with its container's right edge. |
| `variant` | `"default" \| "secondary" \| "outline"` | `"default"` | — |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | — |
| `disabled` | `boolean` | — | — |
| `className` | `string` | — | — |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`, `ButtonGroup`, `DropdownMenu`

## Guide

Demo `examples/catalog/src/demos/split-button/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  DropdownMenuGroup,
  DropdownMenuItem,
  SplitButton,
} from "@robomous/ui-core";
import { RocketIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A model's release bar: the safe default is one click, its close variants sit behind the chevron. */
export default function Overview() {
  const [status, setStatus] = useState("Not deployed");

  return (
    <div className="flex w-full max-w-lg items-center justify-between gap-4 rounded-lg border p-4">
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <AvatarImage src="/assets/people/daniel-okafor.svg" alt="" />
          <AvatarFallback>DO</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">detector-v3.2</span>
          <span className="text-muted-foreground">Daniel Okafor · mAP 0.71</span>
          <Badge variant={status === "Not deployed" ? "quiet" : "success"} className="w-fit">
            {status}
          </Badge>
        </div>
      </div>
      <SplitButton
        icon={<RocketIcon data-icon="inline-start" />}
        label="Deploy"
        menuLabel="More deploy options"
        menuAlign="end"
        onClick={() => setStatus("Live in production")}
      >
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => setStatus("Live in production")}>
            Deploy
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setStatus("Live in staging")}>
            Deploy to Staging
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setStatus("Canary at 10% of traffic")}>
            Deploy as Canary
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </SplitButton>
    </div>
  );
}
```

### Usage

```tsx
import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

export function DeployButton() {
  return (
    <SplitButton label="Deploy" onClick={deploy} menuLabel="More deploy options">
      <DropdownMenuGroup>
        <DropdownMenuItem onSelect={deploy}>Deploy</DropdownMenuItem>
        <DropdownMenuItem onSelect={deployToStaging}>Deploy to Staging</DropdownMenuItem>
      </DropdownMenuGroup>
    </SplitButton>
  );
}
```

> **Note: Name the chevron**
>
> The chevron button has no visible text, so `menuLabel` is its only name for a screen reader. Write
> a sentence that names the set, such as `More deploy options`, not just "More".

### Composition

```text
SplitButton
└─ ButtonGroup
   ├─ Button                              the primary action: `label`, optional `icon`
   └─ DropdownMenu
      ├─ DropdownMenuTrigger → Button     the chevron: `menuLabel`
      └─ DropdownMenuContent → children
```

### Examples

#### Variants and sizes

`default` is the page's primary action, `secondary` and `outline` suit a toolbar. Three sizes
(`sm`, `default`, `lg`) step the chevron up and down with the label, and a filled variant draws a
hairline seam between the halves where an outline one shares its border.

Demo `examples/catalog/src/demos/split-button/default.tsx`:

```tsx
import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

const variants = ["default", "secondary", "outline"] as const;
const sizes = ["sm", "default", "lg"] as const;

/** `default`, `secondary` and `outline` at the three sizes; the chevron button always matches its sibling's height. */
export default function Default() {
  return (
    <div className="grid w-fit grid-cols-[5rem_repeat(3,auto)] items-center gap-x-6 gap-y-4">
      <span />
      {sizes.map((size) => (
        <span key={size} className="text-muted-foreground">
          {size}
        </span>
      ))}
      {variants.map((variant) => (
        <div key={variant} className="contents">
          <span className="text-muted-foreground">{variant}</span>
          {sizes.map((size) => (
            <SplitButton
              key={size}
              variant={variant}
              size={size}
              label="Deploy"
              menuLabel="More deploy options"
            >
              <DropdownMenuGroup>
                <DropdownMenuItem>Deploy</DropdownMenuItem>
                <DropdownMenuItem>Deploy to Staging</DropdownMenuItem>
                <DropdownMenuItem>Deploy as Canary</DropdownMenuItem>
              </DropdownMenuGroup>
            </SplitButton>
          ))}
        </div>
      ))}
    </div>
  );
}
```

#### Remember the last choice

When the variants are alternatives to the same job, such as an export format, let the menu choose and
the primary button repeat. Use a `DropdownMenuRadioGroup` so the checked item is the one the label
names, and the next export is one click.

Demo `examples/catalog/src/demos/split-button/last-used.tsx`:

```tsx
import { DropdownMenuRadioGroup, DropdownMenuRadioItem, SplitButton } from "@robomous/ui-core";
import { DownloadIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const formats = ["COCO JSON", "YOLO TXT", "Pascal VOC"] as const;

/** The menu picks a format and the primary button remembers it, so the next export is one click. */
export default function LastUsed() {
  const [format, setFormat] = useState<(typeof formats)[number]>("COCO JSON");

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <img
          src="/assets/frames/dock-2.svg"
          alt=""
          loading="lazy"
          className="size-10 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">pallet-detection</span>
          <span className="text-muted-foreground tabular-nums">18,204 frames · 41 batches</span>
        </div>
      </div>
      <SplitButton
        variant="outline"
        icon={<DownloadIcon data-icon="inline-start" />}
        label={`Export ${format}`}
        menuLabel="Choose export format"
        menuAlign="end"
      >
        <DropdownMenuRadioGroup
          value={format}
          onValueChange={(value) => setFormat(value as (typeof formats)[number])}
        >
          {formats.map((name) => (
            <DropdownMenuRadioItem key={name} value={name}>
              {name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </SplitButton>
    </div>
  );
}
```

#### With an icon

`icon` leads the label, with `data-icon="inline-start"` for the same padding a `Button` uses. Put a
destructive item last, under a separator, so it is the hardest to hit by accident.

Demo `examples/catalog/src/demos/split-button/with-icon.tsx`:

```tsx
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  SplitButton,
} from "@robomous/ui-core";
import { PlayIcon } from "@robomous/ui-core/icons";

/** `icon` leads the label; a destructive item goes last, under a separator, out of reach of a stray click. */
export default function WithIcon() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <img
          src="/assets/frames/aisle-3.svg"
          alt=""
          loading="lazy"
          className="size-10 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">Aisle 14 sweep</span>
          <span className="text-muted-foreground tabular-nums">
            rb-07 Atlas · 12 waypoints · ~18 min
          </span>
        </div>
      </div>
      <SplitButton
        variant="secondary"
        icon={<PlayIcon data-icon="inline-start" />}
        label="Start Mission"
        menuLabel="More mission options"
        menuAlign="end"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem>Start Mission</DropdownMenuItem>
          <DropdownMenuItem>Start in Simulation</DropdownMenuItem>
          <DropdownMenuItem>Schedule Mission</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Cancel Queued Missions</DropdownMenuItem>
      </SplitButton>
    </div>
  );
}
```

#### Menu alignment

The menu opens aligned to the start of the button, which suits a control on the left. When the
control sits flush against the right edge of its container, pass `menuAlign="end"` so the menu
opens inward instead of past the edge.

Demo `examples/catalog/src/demos/split-button/menu-alignment.tsx`:

```tsx
import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

const formats = ["Export as COCO JSON", "Export as YOLO TXT", "Export as Pascal VOC"];

/** `menuAlign="end"` when the button sits at the right edge, so the menu opens inward. */
export default function MenuAlignment() {
  return (
    <div className="flex w-full max-w-md flex-col rounded-lg border">
      <div className="flex items-center justify-between gap-4 p-3">
        <SplitButton variant="outline" label="Export" menuLabel="More export formats">
          <DropdownMenuGroup>
            {formats.map((name) => (
              <DropdownMenuItem key={name}>{name}</DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </SplitButton>
        <span className="text-muted-foreground">start (default): opens rightward</span>
      </div>
      <div className="flex items-center justify-between gap-4 border-t p-3">
        <span className="text-muted-foreground">end: opens leftward</span>
        <SplitButton
          variant="outline"
          label="Export"
          menuLabel="More export formats"
          menuAlign="end"
        >
          <DropdownMenuGroup>
            {formats.map((name) => (
              <DropdownMenuItem key={name}>{name}</DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </SplitButton>
      </div>
    </div>
  );
}
```

#### Disabled

`disabled` turns off the primary button and the trigger together. Say why the action is blocked
nearby, since neither half can be focused to explain it.

Demo `examples/catalog/src/demos/split-button/disabled.tsx`:

```tsx
import { Badge, DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

/** `disabled` turns off both halves at once, so the menu can't be opened around a blocked primary action. */
export default function Disabled() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <img
          src="/assets/frames/aisle-night.svg"
          alt=""
          loading="lazy"
          className="size-10 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col gap-1">
          <span className="font-medium">forklift-night</span>
          <div className="flex items-center gap-2">
            <Badge variant="warning">3 frames unlabeled</Badge>
            <span className="text-muted-foreground tabular-nums">8,730 frames</span>
          </div>
        </div>
      </div>
      <SplitButton
        label="Publish dataset"
        menuLabel="More publish options"
        menuAlign="end"
        disabled
      >
        <DropdownMenuGroup>
          <DropdownMenuItem>Publish dataset</DropdownMenuItem>
          <DropdownMenuItem>Publish as Private</DropdownMenuItem>
        </DropdownMenuGroup>
      </SplitButton>
    </div>
  );
}
```

### Guidelines

**Do**

- Use it when one action is the clear default and one to four close variants belong beside it.
- Mirror the primary action as the menu's first item, with the same words.
- Title Case every item as Verb + Noun, and put destructive items last under a separator.
- Pass `menuAlign="end"` when the button sits at the right edge of its container.

**Don't**

- Don't use it for unrelated actions; use a `DropdownMenu` behind a single button.
- Don't make the primary action the dangerous one.
- Don't pack more than four or five items in; the menu should stay a glance.
- Don't leave `menuLabel` as a bare "More".

### Accessibility

The chevron is a menu trigger from Radix `DropdownMenu`: it sets `aria-haspopup="menu"` and
`aria-expanded`, and the menu closes and returns focus to it on selection or Escape. The primary
button stays a plain button, so each half is its own tab stop.

| Key | Action |
| --- | --- |
| Enter / Space | Runs the primary action, or opens the menu from the chevron. |
| ArrowDown | Opens the menu from the chevron and moves through its items. |
| Escape | Closes the menu and returns focus to the chevron. |
| Tab | Moves from the primary button to the chevron, then on. |

## Related

- [ButtonGroup](button-group.md): Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
