# SplitButton

> One clear default action welded to a menu of its close variants. Only `default`, `secondary` and `outline` are offered, so a destructive button never hides in a dropdown.

```tsx
import { SplitButton } from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix Dropdown Menu
- **Source:** `src/components/split-button.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

One action is the clear default, and one to four close variants of it belong in a menu beside it.

## When not to use

For unrelated actions, use a DropdownMenu behind a single Button. For a set of equal buttons, use ButtonGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `SplitButton` | `split-button` | One clear default action welded to a menu of its close variants: `Deploy` beside `Deploy to preview`. Children are the menu's items — mirror the primary action as the first one, so a keyboard or screen-reader user meets the same set. Only `default`, `secondary` and `outline` are offered: a destructive action hidden in a dropdown is a sharp edge. A pointer press on either half scales the whole split as one object (`data-pressed` on the root), never a half alone. |

## API

### SplitButton

Accepts everything `Omit<React.ComponentProps<"div">, "onClick">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` (required) | `React.ReactNode` | — | The primary action's visible label. |
| `icon` | `React.ReactNode` | — | An icon ahead of the label. |
| `onClick` | `React.MouseEventHandler<HTMLButtonElement>` | — | Runs when the primary action is pressed. The menu has its own items. |
| `menuLabel` (required) | `string` | — | The trigger's accessible name, a sentence naming the set: `More deploy options`. |
| `menuAlign` | `"start" \| "end"` | `"start"` | `end` when the button sits flush with its container's right edge. |
| `variant` | `"default" \| "secondary" \| "outline"` | `"default"` | The look of both buttons. |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | The height of both buttons; the menu trigger is the matching square button. |
| `disabled` | `boolean` | — | Disables the primary action and the menu trigger together. |
| `buttonProps` | `Omit< React.ComponentProps<"button">, "children" \| "className" \| "onClick" \| "disabled" >` | — | Native props for the primary button, which `...props` (the group's `<div>`) cannot reach: `type="submit"` to submit a form, `form`, `name`, `value` or `aria-*`. Like `Button`, it renders `type="button"` unless asked. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

/** The default action is one click; its close variants sit behind the chevron. */
export default function Overview() {
  return (
    <SplitButton label="Save" menuLabel="More save options">
      <DropdownMenuGroup>
        <DropdownMenuItem>Save</DropdownMenuItem>
        <DropdownMenuItem>Save as draft</DropdownMenuItem>
        <DropdownMenuItem>Save and close</DropdownMenuItem>
      </DropdownMenuGroup>
    </SplitButton>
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

Props on the component itself reach the group's `<div>`. To give the primary button native props,
pass `buttonProps`: `type="submit"` makes it submit the form it sits in (it renders `type="button"`
otherwise), and `form`, `name`, `value` and `aria-*` work the same way.

```tsx
<form onSubmit={save}>
  <SplitButton label="Save" menuLabel="More save options" buttonProps={{ type: "submit" }}>
    <DropdownMenuItem onSelect={saveAsDraft}>Save as draft</DropdownMenuItem>
  </SplitButton>
</form>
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
(`sm`, `default`, `lg`) step the chevron up and down with the label. Every variant marks the seam
between the halves with a still hairline, half the button's height and vertically centred, never a
full-height stroke.

Demo `examples/catalog/src/demos/split-button/default.tsx`:

```tsx
import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

const variants = [
  { variant: "default", label: "Default" },
  { variant: "secondary", label: "Secondary" },
  { variant: "outline", label: "Outline" },
] as const;
const sizes = ["sm", "default", "lg"] as const;

/** `default`, `secondary` and `outline` at the three sizes; the chevron always matches its sibling's height. */
export default function Default() {
  return (
    <div className="flex flex-col gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-4">
          {variants.map(({ variant, label }) => (
            <SplitButton
              key={variant}
              variant={variant}
              size={size}
              label={label}
              menuLabel={`More ${label.toLowerCase()} options, ${size}`}
            >
              <DropdownMenuGroup>
                <DropdownMenuItem>{label}</DropdownMenuItem>
                <DropdownMenuItem>{label} as draft</DropdownMenuItem>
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

const formats = ["CSV", "JSON", "PDF"] as const;

/** The menu picks a format and the primary button remembers it, so the next export is one click. */
export default function LastUsed() {
  const [format, setFormat] = useState<(typeof formats)[number]>("CSV");

  return (
    <SplitButton
      variant="outline"
      icon={<DownloadIcon data-icon="inline-start" />}
      label={`Export ${format}`}
      menuLabel="Choose export format"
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
    <SplitButton
      variant="secondary"
      icon={<PlayIcon data-icon="inline-start" />}
      label="Start"
      menuLabel="More start options"
    >
      <DropdownMenuGroup>
        <DropdownMenuItem>Start</DropdownMenuItem>
        <DropdownMenuItem>Start in preview</DropdownMenuItem>
        <DropdownMenuItem>Schedule</DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">Cancel queued</DropdownMenuItem>
    </SplitButton>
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

/** `menuAlign="end"` when the button sits at the right edge, so the menu opens inward. */
export default function MenuAlignment() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4">
      <SplitButton variant="outline" label="Start" menuLabel="More options, aligned to start">
        <DropdownMenuGroup>
          <DropdownMenuItem>Option 1</DropdownMenuItem>
          <DropdownMenuItem>Option 2</DropdownMenuItem>
        </DropdownMenuGroup>
      </SplitButton>
      <SplitButton
        variant="outline"
        label="End"
        menuLabel="More options, aligned to end"
        menuAlign="end"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem>Option 1</DropdownMenuItem>
          <DropdownMenuItem>Option 2</DropdownMenuItem>
        </DropdownMenuGroup>
      </SplitButton>
    </div>
  );
}
```

#### Disabled

`disabled` turns off the primary button and the trigger together. Say why the action is blocked
nearby, since neither half can be focused to explain it.

Demo `examples/catalog/src/demos/split-button/disabled.tsx`:

```tsx
import { DropdownMenuGroup, DropdownMenuItem, SplitButton } from "@robomous/ui-core";

/** `disabled` turns off both halves at once, so the menu can't be opened around a blocked primary action. */
export default function Disabled() {
  return (
    <SplitButton label="Save" menuLabel="More save options" disabled>
      <DropdownMenuGroup>
        <DropdownMenuItem>Save</DropdownMenuItem>
        <DropdownMenuItem>Save as draft</DropdownMenuItem>
      </DropdownMenuGroup>
    </SplitButton>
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

A pointer press on either half scales the whole control to 0.97 as one object, never a half alone;
the menu stays aligned with the chevron. A keyboard press and `prefers-reduced-motion` leave it
still.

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
