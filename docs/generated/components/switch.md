# Switch

> A setting that applies the moment it is flipped. `role="switch"` with `aria-checked`, not a pressed button, which says something else.

```tsx
import { Switch } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Switch
- **Source:** `src/components/switch.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

A setting takes effect the moment the reader flips it, such as live telemetry or a notification.

## When not to use

For a choice that is saved later with a Save button, use Checkbox. For a tool in a toolbar, use Toggle.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Switch` | `switch`, `switch-track`, `switch-thumb` | "Tecla" (#294): a raised key in a trough. The trough is a control (`rounded-control`, 10px, a capsule at this height, #290) inset with a hairline edge, 36×20 (`sm` 28×16); the key fills its height, 2px in from the trough's edge, so its corner is the trough's less 2px and the two stay concentric: at the default radii the key is round. Below about half the trough's height a retuned `--radius-control` makes both rounded squares. Off, the trough is `foreground` at 10% over `background` (14% in dark) and the key is the page colour (a light grey in dark): in light its edge, `foreground` at 55%, carries the key's boundary against the trough; in dark its fill does, and the edge is `background`. On, the trough fills with `selection` and the key turns `selection-foreground`, sliding across in 180ms on the strong ease-in-out while the fill and edge fade with it. A hover over a checked trough (or over its `Field`) mixes 10% of `foreground` into the fill (darker in light, lighter in dark), and an off trough does not change on hover. An invalid switch keeps a destructive edge and ring, on or off, hovered or not. Focus is the soft focus in the selection blue: the edge turns `selection` and `focus-ring-selection` glows outside the trough's corners. A press gives the trough 0.97 (none under reduced motion, where the key also moves without a transition). The control is a 24px-tall button with the trough drawn inside it. WCAG 2.5.8 measures the element that takes the press, and the 16px `sm` trough and the 20px `default` one are under 24px, so the button carries the size and a negative block margin gives the height back to the layout: the row is as tall as the trough. `className` lands on the button, so it takes layout (margin, alignment); the trough and the key are drawn from the button's state. |

## API

### Switch

Accepts everything `React.ComponentProps<typeof SwitchPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default"` | `"default"` | The switch's size: `sm` draws a smaller trough and key. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Switch`: controlled with `checked`, uncontrolled with `defaultChecked`; `onCheckedChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Switch`
- **`asChild`:** `Switch`

## Guide

Demo `examples/catalog/src/demos/switch/overview.tsx`:

```tsx
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Switch,
} from "@robomous/ui-core";

/** Each row applies the moment it is flipped, so there is no Save button and each one is a switch. */
export default function Overview() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="overview-notifications">Notifications</FieldLabel>
          <FieldDescription id="overview-notifications-hint">
            Get a message when something needs your attention.
          </FieldDescription>
        </FieldContent>
        <Switch
          id="overview-notifications"
          defaultChecked
          aria-describedby="overview-notifications-hint"
        />
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="overview-digest">Weekly digest</FieldLabel>
          <FieldDescription id="overview-digest-hint">
            A summary sent every Monday.
          </FieldDescription>
        </FieldContent>
        <Switch id="overview-digest" aria-describedby="overview-digest-hint" />
      </Field>
    </FieldGroup>
  );
}
```

### Usage

```tsx
import { Label, Switch } from "@robomous/ui-core";

export function NotificationsToggle() {
  return (
    <div className="flex items-center gap-2">
      <Switch id="notifications" defaultChecked />
      <Label htmlFor="notifications">Notifications</Label>
    </div>
  );
}
```

> **Note: Switch or Checkbox?**
>
> Use a switch when the change is immediate: a settings row or a per-project preference. A choice
> that waits for a Save button is a [Checkbox](/components/checkbox). A pressed or unpressed tool in
> a toolbar is a [Toggle](/components/toggle), which carries `aria-pressed`.

### Composition

```text
Switch
```

A switch has no text of its own. Put the label before it in a horizontal `Field`, or beside it with a
`Label` and `htmlFor`.

### Examples

#### Controlled

Use `checked` and `onCheckedChange` when something else on screen follows the switch, such as a
status line or a request. Here the text states the result of the flip, so the reader never has to
guess what "on" means.

Demo `examples/catalog/src/demos/switch/controlled.tsx`:

```tsx
import { Label, Switch } from "@robomous/ui-core";
import { useState } from "react";

/** Control the switch with `checked` and `onCheckedChange` when something else on screen follows it. */
export default function Controlled() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Label htmlFor="controlled-switch">Airplane mode</Label>
        <Switch id="controlled-switch" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <p className="text-muted-foreground">Airplane mode is {enabled ? "on" : "off"}.</p>
    </div>
  );
}
```

#### In a form

Give the switch a `name` and Radix adds a hidden native input inside a `<form>`. It posts `on`
when the switch is on and sends nothing when it is off, as a native checkbox does. Pass `value` to
post something else.

Demo `examples/catalog/src/demos/switch/in-form.tsx`:

```tsx
import { Button, Field, FieldLabel, Switch } from "@robomous/ui-core";
import { useState } from "react";

/** Inside a `<form>` a switch posts its `value` (default `on`) under its `name` when it is on. */
export default function InForm() {
  const [posted, setPosted] = useState<string | null>(null);

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setPosted(`newsletter = ${data.get("newsletter") ?? "(not sent)"}`);
      }}
    >
      <Field orientation="horizontal">
        <FieldLabel htmlFor="newsletter">Subscribe to the newsletter</FieldLabel>
        <Switch id="newsletter" name="newsletter" />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Save</Button>
        {posted && <span className="font-mono text-muted-foreground">{posted}</span>}
      </div>
    </form>
  );
}
```

#### Sizes

`size` takes `default` or `sm`, carried as `data-size` so the key scales with the trough. Use `sm`
where the row is dense, such as a table cell or a sidebar list; the demo shows both sizes side by side.

Demo `examples/catalog/src/demos/switch/sizes.tsx`:

```tsx
import { Label, Switch } from "@robomous/ui-core";

/** `default` for settings rows, `sm` for dense lists such as a table cell or a sidebar. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {(["default", "sm"] as const).map((size) => (
        <div key={size} className="flex items-center gap-2">
          <Switch id={`switch-${size}`} size={size} defaultChecked />
          <Label htmlFor={`switch-${size}`}>{size === "sm" ? "Small" : "Default"}</Label>
        </div>
      ))}
    </div>
  );
}
```

#### Invalid

`aria-invalid` paints the destructive ring, as on every other control; `data-invalid` on the `Field`
colours its label. Use it when the switch cannot be turned on yet, and say what is missing.

Demo `examples/catalog/src/demos/switch/invalid.tsx`:

```tsx
import { Field, FieldContent, FieldError, FieldLabel, Switch } from "@robomous/ui-core";

/** `aria-invalid` styles the destructive ring, as on every other control. */
export default function Invalid() {
  return (
    <Field orientation="horizontal" data-invalid className="max-w-sm">
      <FieldContent>
        <FieldLabel htmlFor="switch-invalid">Enable feature</FieldLabel>
        <FieldError id="switch-invalid-error">Finish setting up your account first.</FieldError>
      </FieldContent>
      <Switch id="switch-invalid" aria-invalid aria-describedby="switch-invalid-error" />
    </Field>
  );
}
```

#### Disabled

Disabled drops to half opacity and keeps the arrow cursor. Lead with the reason in the label, since
a locked switch gives the reader nothing to act on.

Demo `examples/catalog/src/demos/switch/disabled.tsx`:

```tsx
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Switch,
} from "@robomous/ui-core";

/** Disabled, on and off; the label and description dim with the switch. */
export default function Disabled() {
  return (
    <FieldGroup className="w-full max-w-sm gap-4">
      <Field orientation="horizontal" data-disabled>
        <FieldContent>
          <FieldLabel htmlFor="switch-disabled-off">Off</FieldLabel>
          <FieldDescription id="switch-disabled-off-hint">
            Turned off by your organization.
          </FieldDescription>
        </FieldContent>
        <Switch id="switch-disabled-off" disabled aria-describedby="switch-disabled-off-hint" />
      </Field>
      <Field orientation="horizontal" data-disabled>
        <FieldContent>
          <FieldLabel htmlFor="switch-disabled-on">On</FieldLabel>
          <FieldDescription id="switch-disabled-on-hint">Always on for your plan.</FieldDescription>
        </FieldContent>
        <Switch
          id="switch-disabled-on"
          disabled
          defaultChecked
          aria-describedby="switch-disabled-on-hint"
        />
      </Field>
    </FieldGroup>
  );
}
```

### Guidelines

**Do**

- Name the setting, not the action: "Live telemetry", not "Turn on live telemetry".
- Apply the change as soon as the switch moves, and confirm it where the reader is looking.
- Add a description when the on state has side effects the label does not show.
- Use `size="sm"` in dense rows, and keep one size within a list.

**Don't**

- Don't use a switch for a choice that needs a Save button; that is a `Checkbox`.
- Don't use a switch for a tool in a toolbar; that is a `Toggle`.
- Don't relabel the switch when it flips; the label stays and the position carries the state.
- Don't use two switches to pick between exclusive options; use a `RadioGroup`.

### Accessibility

A `button` with `role="switch"` and `aria-checked`, so a screen reader announces "on" or "off" rather
than "pressed". The button itself is 24px tall, so it meets the 24px target size (WCAG 2.5.8) even
though the trough drawn inside it is 16px or 20px; the row is no taller than the trough. A `Label`
with `htmlFor` makes the text a target too.

The switch is a raised key in a trough. Off, the key sits at the start, and the key's edge (light)
or fill (dark) reads at least 3:1 against the trough; on, the trough fills with the `selection`
blue, which reads at least 3:1 against every surface, and the key slides to the end; hovering an
on switch shifts the fill. Position and fill both carry the state, so it never rests on colour
alone. Keyboard focus turns the trough's edge blue and lights a 3px glow of it around the trough:
the system's soft focus, in blue, below 3:1 against the page by the maintainer's choice (DESIGN,
*Surfaces, borders and focus*). An invalid switch keeps its red edge and ring, and its glow turns
red on focus.

| Key | Action |
| --- | --- |
| Space | Toggles the switch. |
| Tab | Moves focus to the next control; a `disabled` switch is skipped. |

## Related

- [Checkbox](checkbox.md): A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
