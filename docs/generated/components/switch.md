# Switch

> A setting that applies the moment it is flipped. `role="switch"` with `aria-checked`, not a pressed button, which says something else.

```tsx
import { Switch } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Switch
- **Source:** `src/components/switch.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A setting takes effect the moment the reader flips it, such as live telemetry or a notification.

## When not to use

For a choice that is saved later with a Save button, use Checkbox. For a tool in a toolbar, use Toggle.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Switch` | `switch`, `switch-track`, `switch-thumb` | The control is a 24px-tall button with the track drawn inside it. WCAG 2.5.8 measures the element that takes the press, and the 14px `sm` track and the 16.6px `default` one are under 24px, so the button carries the size and a negative block margin gives the height back to the layout: the track sits where it always did. `className` lands on the button, so it takes layout (margin, alignment); the track is drawn from the button's state. |

## API

### Switch

Accepts everything `React.ComponentProps<typeof SwitchPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default"` | `"default"` | — |
| `className` | `string` | — | — |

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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Fleet alerts</CardTitle>
        <CardDescription>Monterrey DC-2. Changes apply to everyone on the team.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="alert-offline">Robot goes offline</FieldLabel>
              <FieldDescription id="alert-offline-hint">
                After 2 minutes without a heartbeat.
              </FieldDescription>
            </FieldContent>
            <Switch id="alert-offline" defaultChecked aria-describedby="alert-offline-hint" />
          </Field>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="alert-battery">Low battery</FieldLabel>
              <FieldDescription id="alert-battery-hint">
                Below 20% while on a mission.
              </FieldDescription>
            </FieldContent>
            <Switch id="alert-battery" defaultChecked aria-describedby="alert-battery-hint" />
          </Field>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="alert-drift">Model drift</FieldLabel>
              <FieldDescription id="alert-drift-hint">
                When mAP drops 5% below the deployed baseline of 0.71.
              </FieldDescription>
            </FieldContent>
            <Switch id="alert-drift" aria-describedby="alert-drift-hint" />
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
```

### Usage

```tsx
import { Label, Switch } from "@robomous/ui-core";

export function TelemetryToggle() {
  return (
    <div className="flex items-center gap-2">
      <Switch id="telemetry" defaultChecked />
      <Label htmlFor="telemetry">Live telemetry</Label>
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
status badge or a request. Here the badge states the result of the flip, so the reader never has to
guess what "on" means.

Demo `examples/catalog/src/demos/switch/controlled.tsx`:

```tsx
import { Badge, Label, Separator, Switch } from "@robomous/ui-core";
import { useState } from "react";

/** Control the switch with `checked` and `onCheckedChange` when something else on screen follows it. */
export default function Controlled() {
  const [live, setLive] = useState(true);

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border">
      <div className="relative aspect-video bg-muted">
        <img
          src="/assets/frames/dock.svg"
          alt="Loading dock A with two workers and staged pallets"
          className={`size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 transition-[opacity,filter] dark:outline-white/10 ${live ? "" : "opacity-50 grayscale"}`}
        />
        <Badge variant={live ? "success" : "quiet"} className="absolute top-3 left-3 shadow-xs">
          {live ? "Live · 10 fps" : "Stream paused"}
        </Badge>
      </div>
      <Separator />
      <div className="flex items-center justify-between gap-4 p-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">Dock A</span>
          <span className="font-mono text-muted-foreground">cam-b07 · Monterrey DC-2</span>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="stream-live">Live stream</Label>
          <Switch id="stream-live" checked={live} onCheckedChange={setLive} />
        </div>
      </div>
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
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  Switch,
} from "@robomous/ui-core";
import { useState } from "react";

/** Inside a `<form>` a switch posts its `value` (default `on`) under its `name` when it is on. */
export default function InForm() {
  const [posted, setPosted] = useState<string | null>(null);

  return (
    <Card className="w-full max-w-sm">
      <form
        className="contents"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setPosted(`autolabel = ${data.get("autolabel") ?? "(not sent)"}`);
        }}
      >
        <CardHeader>
          <CardTitle>Annotation settings</CardTitle>
          <CardDescription>Applied to every new frame in pallet-detection.</CardDescription>
        </CardHeader>
        <CardContent>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="autolabel">Pre-label with detector-v3.2</FieldLabel>
              <FieldDescription id="autolabel-hint">
                Annotators review boxes instead of drawing them.
              </FieldDescription>
            </FieldContent>
            <Switch id="autolabel" name="autolabel" aria-describedby="autolabel-hint" />
          </Field>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">Save</Button>
          {posted && <span className="font-mono text-muted-foreground">{posted}</span>}
        </CardFooter>
      </form>
    </Card>
  );
}
```

#### Sizes

`size` takes `default` or `sm`, carried as `data-size` so the thumb scales with the track. Use `sm`
where the row is dense, such as a table cell or a sidebar list; the demo lists the same sensors at both sizes.

Demo `examples/catalog/src/demos/switch/sizes.tsx`:

```tsx
import { Label, Switch } from "@robomous/ui-core";

const SENSORS = ["Front camera", "Rear camera", "Lidar", "IMU"];

/** `default` for settings rows, `sm` for dense lists such as a table cell or a sidebar. */
export default function Sizes() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-4">
      {(["default", "sm"] as const).map((size) => (
        <div key={size} className="flex flex-col gap-3 rounded-xl border p-4">
          <div className="flex flex-col gap-0.5">
            <code className="text-muted-foreground">{size}</code>
            <span className="font-medium">Atlas sensors</span>
          </div>
          {SENSORS.map((name, index) => (
            <div key={name} className="flex items-center justify-between gap-3">
              <Label htmlFor={`switch-${size}-${index}`}>{name}</Label>
              <Switch id={`switch-${size}-${index}`} size={size} defaultChecked={index < 3} />
            </div>
          ))}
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
  Switch,
} from "@robomous/ui-core";

/** `aria-invalid` styles the destructive ring, as on every other control. */
export default function Invalid() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>
          Choose where fleet alerts for Monterrey DC-2 are delivered.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Field orientation="horizontal" data-invalid>
          <FieldContent>
            <FieldLabel htmlFor="switch-invalid">Send alerts to Slack</FieldLabel>
            <FieldError id="switch-invalid-error">Connect a Slack workspace first.</FieldError>
          </FieldContent>
          <Switch id="switch-invalid" aria-invalid aria-describedby="switch-invalid-error" />
        </Field>
      </CardContent>
    </Card>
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
    <FieldGroup className="w-full max-w-sm gap-4 rounded-xl border p-5">
      <Field orientation="horizontal" data-disabled>
        <FieldContent>
          <FieldLabel htmlFor="switch-disabled-off">Public dataset sharing</FieldLabel>
          <FieldDescription id="switch-disabled-off-hint">
            Turned off by your organization.
          </FieldDescription>
        </FieldContent>
        <Switch id="switch-disabled-off" disabled aria-describedby="switch-disabled-off-hint" />
      </Field>
      <Field orientation="horizontal" data-disabled>
        <FieldContent>
          <FieldLabel htmlFor="switch-disabled-on">Audit log</FieldLabel>
          <FieldDescription id="switch-disabled-on-hint">
            Always on for the Team plan.
          </FieldDescription>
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
though the track drawn inside it is 14px or 16.6px; the row is no taller than the track. A `Label`
with `htmlFor` makes the text a target too.

| Key | Action |
| --- | --- |
| Space | Toggles the switch. |
| Tab | Moves focus to the next control; a `disabled` switch is skipped. |

## Related

- [Checkbox](checkbox.md): A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
