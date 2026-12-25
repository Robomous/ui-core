# Button

> The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.

```tsx
import { Button, buttonVariants } from "@robomous/ui-core";
```

- **Category:** Actions
- **Built on:** Radix Slot
- **Source:** `src/components/button.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

The reader starts an action, such as saving, deploying or removing something. When the action navigates, render the button as a link with `asChild`.

## When not to use

For an option that stays on until the reader turns it off, use Toggle. For a default action with a menu of close variants, use SplitButton.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Button` | `button` | — |

Also exported: `buttonVariants`.

## API

### Button

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline" \| "secondary" \| "ghost" \| "destructive" \| "link"` | `"default"` | The button's emphasis. `default` is the one high-emphasis action, lit from inside (a top light and a bottom shade, no outer shadow); `secondary`, `outline` and `ghost` step down from it, `destructive` is for an action that removes something (a soft tint of `destructive` with `destructive` ink, focused with a destructive edge and ring), and `link` reads as text. |
| `size` | `"default" \| "xs" \| "sm" \| "lg" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"default"` | The button's height and padding. `icon` and the `icon-*` steps are square, for a button that holds only an icon and needs an `aria-label`. |
| `asChild` | `boolean` | `false` | Render the child element (an `<a>`, a router link) instead of a `<button>`, handing it the classes. `disabled` stays meaningful: a link has no such attribute, so the child gets `aria-disabled`, leaves the tab order and ignores clicks. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `Button` `variant`: `default` (default), `outline`, `secondary`, `ghost`, `destructive`, `link`
- `Button` `size`: `default` (default), `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **`asChild`:** `Button`

## Guide

Demo `examples/catalog/src/demos/button/overview.tsx`:

```tsx
import { Button } from "@robomous/ui-core";

/** A secondary and a primary action side by side. */
export default function Overview() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline">Cancel</Button>
      <Button>Save changes</Button>
    </div>
  );
}
```

### Usage

```tsx
import { Button } from "@robomous/ui-core";

export function SaveBar() {
  return (
    <div className="flex gap-2">
      <Button variant="outline">Cancel</Button>
      <Button type="submit">Save changes</Button>
    </div>
  );
}
```

> **Note: It never submits by accident**
>
> A plain `Button` renders `type="button"`, so dropping one inside a `<form>` does not submit it.
> Pass `type="submit"` on the one button that should.

### Composition

```text
Button
└─ <Icon data-icon="inline-start" | "inline-end" />   optional
```

### Examples

#### Variants

Six variants, one intent each. `default` is the page's single primary action; `outline` and
`secondary` sit beside it; `ghost` is for toolbars and dense rows; `link` is navigation that
reads as text. `default` fills with the charcoal `primary` and is lit from inside, a light along
its top edge and a shade along the bottom, with no outer shadow. `destructive` is the only one
wearing a status colour, because it ends something — there is no `success` button. It is soft, a
tint of `destructive` under `destructive` ink that deepens on hover, and focus draws its edge and
ring in the same red. It sits closer in weight to `secondary` than to `default`, so the red and
the word carry the warning: give a view one, at the moment of the decision.

Demo `examples/catalog/src/demos/button/variants.tsx`:

```tsx
import { Button } from "@robomous/ui-core";

/** The six variants, one intent each. */
export default function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>Default</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="link">Link</Button>
    </div>
  );
}
```

#### Sizes

Four text heights on one baseline. `default` fits a form, `sm` a toolbar or table row, `xs` an
inline chip of actions, `lg` a page's lone call to action. Every size has a control's corner but
`xs` and `icon-xs`, which at 20px take a mark's, like the Badge they stand beside.

Demo `examples/catalog/src/demos/button/sizes.tsx`:

```tsx
import { Button } from "@robomous/ui-core";

/** Four text heights on one baseline. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="xs">
        Extra small
      </Button>
      <Button variant="outline" size="sm">
        Small
      </Button>
      <Button variant="outline">Default</Button>
      <Button variant="outline" size="lg">
        Large
      </Button>
    </div>
  );
}
```

#### Icon only

Square sizes for a bare icon: `icon-xs`, `icon-sm`, `icon` and `icon-lg`, each matching the
height of its text sibling. With no visible text, the name moves to `aria-label`.

Demo `examples/catalog/src/demos/button/icon.tsx`:

```tsx
import { Button } from "@robomous/ui-core";
import { SettingsIcon } from "@robomous/ui-core/icons";

/** Square sizes for a bare icon, each as tall as its text sibling. The label moves to `aria-label`. */
export default function Icon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="icon-xs" aria-label="Settings, extra small">
        <SettingsIcon />
      </Button>
      <Button variant="outline" size="icon-sm" aria-label="Settings, small">
        <SettingsIcon />
      </Button>
      <Button variant="outline" size="icon" aria-label="Settings">
        <SettingsIcon />
      </Button>
      <Button variant="outline" size="icon-lg" aria-label="Settings, large">
        <SettingsIcon />
      </Button>
    </div>
  );
}
```

#### With an icon

An icon reads as part of the label. `data-icon="inline-start"` or `"inline-end"` tells the button
which side to pad, so the optical spacing stays even on both sides of the text.

Demo `examples/catalog/src/demos/button/with-icon.tsx`:

```tsx
import { Button } from "@robomous/ui-core";
import { ArrowRightIcon, PlusIcon } from "@robomous/ui-core/icons";

/** `data-icon` tells the button which side to pad. */
export default function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline">
        <PlusIcon data-icon="inline-start" />
        New file
      </Button>
      <Button variant="outline">
        Continue
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    </div>
  );
}
```

#### Loading

While a request runs, disable the button, say what is happening in the label, and put a `Spinner`
in the icon slot.

Demo `examples/catalog/src/demos/button/loading.tsx`:

```tsx
import { Button, Spinner } from "@robomous/ui-core";

/** A loading button is disabled, says what is happening and puts a `Spinner` in the icon slot. */
export default function Loading() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled>
        <Spinner data-icon="inline-start" />
        Saving…
      </Button>
      <Button variant="outline" disabled>
        <Spinner data-icon="inline-start" />
        Loading…
      </Button>
      <Button variant="secondary" disabled>
        <Spinner data-icon="inline-start" />
        Please wait
      </Button>
    </div>
  );
}
```

#### Loading on press

Drive the same state from a request: set it when the press starts the work and clear it when the
work ends. A `min-w` on the button keeps its width close to the original, so the row around it
doesn't jump when the label changes.

Demo `examples/catalog/src/demos/button/loading-action.tsx`:

```tsx
import { Button, Spinner } from "@robomous/ui-core";
import { useState } from "react";

/** The same state driven by a request: press to start it, the button settles when it ends. */
export default function LoadingAction() {
  const [pending, setPending] = useState(false);

  return (
    <Button
      className="min-w-32"
      disabled={pending}
      onClick={() => {
        setPending(true);
        setTimeout(() => setPending(false), 1800);
      }}
    >
      {pending ? <Spinner data-icon="inline-start" /> : null}
      {pending ? "Saving…" : "Save changes"}
    </Button>
  );
}
```

#### As a link

`asChild` hands the classes to the child element, so a link looks like a button and stays a link:
it can open in a new tab, shows its URL on hover and is announced as a link. Add an external-link
icon when it leaves the app.

A link cannot be `disabled` natively, so `asChild` with `disabled` makes the child inert by hand:
it gets `aria-disabled="true"`, leaves the tab order, ignores clicks (its own `onClick` included)
and takes the same dimmed look.

Demo `examples/catalog/src/demos/button/as-child.tsx`:

```tsx
import { Button } from "@robomous/ui-core";
import { ExternalLinkIcon } from "@robomous/ui-core/icons";

/** `asChild` hands the classes to the link, so it looks like a button and stays a link. */
export default function AsChild() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild>
        <a href="#settings">Go to settings</a>
      </Button>
      <Button asChild variant="outline">
        <a href="https://example.com" target="_blank" rel="noreferrer">
          Documentation
          <ExternalLinkIcon data-icon="inline-end" />
        </a>
      </Button>
    </div>
  );
}
```

#### Disabled

Disabled keeps the arrow cursor and drops to half opacity: nothing will respond to a press. Prefer
explaining why an action is unavailable nearby over disabling it silently.

Demo `examples/catalog/src/demos/button/disabled.tsx`:

```tsx
import { Button } from "@robomous/ui-core";

/** Disabled keeps the arrow cursor: nothing will respond to a press. */
export default function Disabled() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled>Default</Button>
      <Button variant="outline" disabled>
        Outline
      </Button>
      <Button variant="destructive" disabled>
        Destructive
      </Button>
    </div>
  );
}
```

### Guidelines

**Do**

- Keep one `default` button per view; it is the answer to "what do I do here?"
- Label with a verb and its object: "Deploy model", not "OK".
- Use `asChild` with an `<a>` when the action navigates.
- Put the primary action last in a row, where the reader's eye finishes.

**Don't**

- Don't line up several `default` buttons; they cancel each other out.
- Don't use `destructive` for emphasis. It means the action ends or removes something.
- Don't use an `onClick` that changes the URL; that is a link.
- Don't leave an icon-only button without an `aria-label`.

### Accessibility

A native `<button>` underneath, so focus, activation and the disabled state come from the
platform. The focus ring is drawn on `:focus-visible` only, never on a mouse press.

A pointer press scales the button to 0.97 from its centre, quickly in and a little slower out. A
keyboard press and `prefers-reduced-motion` leave it still, and so does a button that opens a menu
(`aria-haspopup`): the menu opening is its feedback.

| Key | Action |
| --- | --- |
| Enter / Space | Activates the button. |
| Tab | Moves focus to the next control; a disabled button or `asChild` link is skipped. |

## Related

- [ButtonGroup](button-group.md): Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.
- [SplitButton](split-button.md): One clear default action welded to a menu of its close variants. Only `default`, `secondary` and `outline` are offered, so a destructive button never hides in a dropdown.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
