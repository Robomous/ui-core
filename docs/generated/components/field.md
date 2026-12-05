# Field

> Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.

```tsx
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** native HTML
- **Source:** `src/components/field.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A form control needs its label, description and error laid out together, or related controls need one legend.

## When not to use

For a label on its own, use Label. For an icon, a unit or a button inside the control's border, use InputGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Field` | `field` | — |
| `FieldLabel` | `field-label` | — |
| `FieldDescription` | `field-description` | — |
| `FieldError` | `field-error` | — |
| `FieldGroup` | `field-group` | — |
| `FieldLegend` | `field-legend` | — |
| `FieldSeparator` | `field-separator`, `field-separator-content` | — |
| `FieldSet` | `field-set` | — |
| `FieldContent` | `field-content` | — |
| `FieldTitle` | `field-label` | — |

## API

### Field

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal" \| "responsive"` | `"vertical"` | — |
| `className` | `string` | — | — |

### FieldLabel

Accepts everything `React.ComponentProps<typeof Label>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### FieldDescription

Accepts everything `React.ComponentProps<"p">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### FieldError

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `errors` | `Array<{ message?: string } \| undefined>` | — | — |
| `className` | `string` | — | — |

### FieldGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### FieldLegend

Accepts everything `React.ComponentProps<"legend">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"legend" \| "label"` | `"legend"` | — |
| `className` | `string` | — | — |

### FieldSeparator

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### FieldSet

Accepts everything `React.ComponentProps<"fieldset">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### FieldContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### FieldTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

- `Field` `orientation`: `vertical` (default), `horizontal`, `responsive`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Label`, `Separator`
- **`asChild`:** `FieldLabel`

## Guide

Demo `examples/catalog/src/demos/field/overview.tsx`:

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
  FieldGroup,
  FieldLabel,
  Input,
  Switch,
} from "@robomous/ui-core";

/** A settings form: stacked fields with a description, and a horizontal field where the control sits at the end. */
export default function Overview() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="flex items-center gap-3">
        <img
          src="/assets/frames/aisle-2.svg"
          alt=""
          width={40}
          height={40}
          className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col gap-0.5">
          <CardTitle>New endpoint</CardTitle>
          <CardDescription>Serve detector-v3.2 behind an HTTPS URL.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="f-ov-name">Endpoint name</FieldLabel>
            <Input
              id="f-ov-name"
              placeholder="detector-prod"
              autoComplete="off"
              aria-describedby="f-ov-name-hint"
            />
            <FieldDescription id="f-ov-name-hint">
              Appears in the inference URL and can't be changed later.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="f-ov-replicas">Minimum replicas</FieldLabel>
            <Input
              id="f-ov-replicas"
              type="number"
              min={1}
              defaultValue={2}
              className="tabular-nums"
            />
          </Field>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="f-ov-autoscale">Autoscaling</FieldLabel>
              <FieldDescription id="f-ov-autoscale-hint">
                Add replicas when requests queue up.
              </FieldDescription>
            </FieldContent>
            <Switch id="f-ov-autoscale" defaultChecked aria-describedby="f-ov-autoscale-hint" />
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Create endpoint</Button>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@robomous/ui-core";

export function EndpointName({ error }: { error?: string }) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor="endpoint">Endpoint name</FieldLabel>
      <Input
        id="endpoint"
        aria-invalid={!!error}
        aria-describedby={error ? "endpoint-error" : "endpoint-hint"}
      />
      {error ? (
        <FieldError id="endpoint-error">{error}</FieldError>
      ) : (
        <FieldDescription id="endpoint-hint">Appears in the inference URL.</FieldDescription>
      )}
    </Field>
  );
}
```

> **Warning: Anatomy, not wiring**
>
> Nothing generates `htmlFor`, `id`, `aria-describedby` or `aria-invalid` for you. The call site
> owns the ids, so it writes them, and sets `data-invalid` on the `Field` together with
> `aria-invalid` on the control.

### Composition

```text
FieldSet                       a real <fieldset>
├─ FieldLegend                 its <legend>
└─ FieldGroup                  spaces fields; the container for "responsive"
   ├─ Field                    role="group", orientation, data-invalid
   │  ├─ FieldLabel
   │  ├─ <control>
   │  ├─ FieldContent          label + description as one block, beside a control
   │  │  ├─ FieldLabel · FieldTitle
   │  │  └─ FieldDescription
   │  └─ FieldError            role="alert"
   └─ FieldSeparator
```

### Examples

#### Label, control and description

The basic field. The label is tied to the control with `htmlFor` and `id`, and the description is
tied to it with `aria-describedby`, so a screen reader reads it when the control gets focus.
Put the rule here, before the reader meets it as an error.

Demo `examples/catalog/src/demos/field/default.tsx`:

```tsx
import { Field, FieldDescription, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** Label, control and description: the call site writes `htmlFor`, `id` and `aria-describedby` itself. */
export default function Default() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="f-endpoint">Endpoint name</FieldLabel>
        <Input
          id="f-endpoint"
          placeholder="detector-prod"
          autoComplete="off"
          aria-describedby="f-endpoint-hint"
        />
        <FieldDescription id="f-endpoint-hint">
          Appears in the inference URL and can't be changed later.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="f-region">Region</FieldLabel>
        <Input
          id="f-region"
          defaultValue="us-east-2"
          autoComplete="off"
          className="font-mono"
          aria-describedby="f-region-hint"
        />
        <FieldDescription id="f-region-hint">
          Pick the region closest to your cameras.
        </FieldDescription>
      </Field>
    </FieldGroup>
  );
}
```

#### Invalid

Three attributes the call site sets together: `data-invalid` on the `Field` tints the label,
`aria-invalid` on the control draws the ring, and the `FieldError` takes the place of the
description. The error is announced when it appears because it has `role="alert"`. Fields beside
it are untouched.

Demo `examples/catalog/src/demos/field/invalid.tsx`:

```tsx
import { Field, FieldError, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** `data-invalid` on Field, `aria-invalid` on the control, and a FieldError (`role="alert"`) tied back with `aria-describedby`: three attributes, none of them automatic. Only the invalid field changes. */
export default function Invalid() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="f-member">Teammate name</FieldLabel>
        <Input id="f-member" defaultValue="Lucas Moreau" />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="f-email">Teammate email</FieldLabel>
        <Input
          id="f-email"
          defaultValue="lucas.moreau@robomous"
          aria-invalid
          aria-describedby="f-email-error"
        />
        <FieldError id="f-email-error">
          Enter a full address, like lucas.moreau@robomous.ai.
        </FieldError>
      </Field>
    </FieldGroup>
  );
}
```

#### Several errors

Pass `errors` and `FieldError` does the formatting: a single message renders as text, several as a
list, and duplicates are dropped. It accepts any `{ message }` objects, which is what most form
libraries produce. `children` win over `errors` when both are given.

Demo `examples/catalog/src/demos/field/errors.tsx`:

```tsx
import { useState } from "react";
import { Button, Field, FieldError, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** Pass `errors` (anything shaped like `{ message }`, as form libraries produce) and FieldError drops duplicates, then renders one message as text and several as a list. */
export default function Errors() {
  const [password, setPassword] = useState("atlas");

  const errors = [
    password.length < 12 ? { message: "Use at least 12 characters." } : undefined,
    /\d/.test(password) ? undefined : { message: "Include at least one number." },
  ].filter((error) => error !== undefined);
  const invalid = errors.length > 0;

  return (
    <FieldGroup className="w-full max-w-sm">
      <Field data-invalid={invalid}>
        <FieldLabel htmlFor="f-password">New password</FieldLabel>
        <Input
          id="f-password"
          type="text"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={invalid}
          aria-describedby={invalid ? "f-password-errors" : undefined}
        />
        <FieldError id="f-password-errors" errors={errors} />
      </Field>
      <Button disabled={invalid} className="self-end">
        Update password
      </Button>
    </FieldGroup>
  );
}
```

#### Horizontal

`orientation="horizontal"` puts the label beside the control. Use it for short values like a speed
or a number, and for checkboxes and switches. When there is a description too, wrap label and
description in `FieldContent` so the control stays aligned with the first line.

Demo `examples/catalog/src/demos/field/horizontal.tsx`:

```tsx
import {
  Card,
  CardContent,
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Switch,
} from "@robomous/ui-core";

/** `orientation="horizontal"` lines the label up beside the control; wrap label and description in `FieldContent` and the control stays aligned with the first line. */
export default function Horizontal() {
  return (
    <Card className="w-full max-w-md">
      <CardContent>
        <FieldGroup>
          <Field orientation="horizontal">
            <FieldLabel htmlFor="f-speed">Max speed (m/s)</FieldLabel>
            <Input
              id="f-speed"
              type="number"
              defaultValue={1.2}
              step={0.1}
              className="max-w-20 tabular-nums"
            />
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="f-stop" defaultChecked aria-describedby="f-stop-hint" />
            <FieldContent>
              <FieldLabel htmlFor="f-stop">Stop on obstacle</FieldLabel>
              <FieldDescription id="f-stop-hint">
                The robot halts when the lidar sees something within 0.5 m.
              </FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="f-lights">Headlights</FieldLabel>
              <FieldDescription id="f-lights-hint">
                Switch on automatically in dark aisles.
              </FieldDescription>
            </FieldContent>
            <Switch id="f-lights" aria-describedby="f-lights-hint" />
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
```

#### Responsive

`orientation="responsive"` stacks the label above the control while its `FieldGroup` is narrow,
then sets it beside the control once the group is wide enough. It is a container query against the
group's width, not the viewport's, so the same form works in a sidebar, a dialog and a full page.
The dashed boxes mark the two groups; the field inside each is identical.

Demo `examples/catalog/src/demos/field/responsive.tsx`:

```tsx
import { Field, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** `orientation="responsive"` stacks while its FieldGroup is narrow and goes side by side once the group itself is wide enough: a container query, so it answers to the group's width, not the viewport's. */
export default function Responsive() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Narrow group, 14rem: stacked</p>
        <div className="w-fit rounded-lg border border-dashed p-3">
          <FieldGroup className="w-56">
            <Field orientation="responsive">
              <FieldLabel htmlFor="f-narrow">Site code</FieldLabel>
              <Input id="f-narrow" placeholder="mty-dc2" className="font-mono" />
            </Field>
          </FieldGroup>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Wide group: side by side</p>
        <div className="rounded-lg border border-dashed p-3">
          <FieldGroup>
            <Field orientation="responsive">
              <FieldLabel htmlFor="f-wide">Site code</FieldLabel>
              <Input id="f-wide" placeholder="mty-dc2" className="font-mono" />
            </Field>
          </FieldGroup>
        </div>
      </div>
    </div>
  );
}
```

#### Fieldset, legend and separator

A `FieldSet` and `FieldLegend` give a set of fields a real `<fieldset>` and `<legend>`, which a
screen reader announces as a group. `FieldGroup` spaces the fields inside, and `FieldSeparator`
splits them into parts, with a label when the parts need a name.

Demo `examples/catalog/src/demos/field/field-set.tsx`:

```tsx
import {
  Card,
  CardContent,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input,
} from "@robomous/ui-core";

/** `FieldSet` and `FieldLegend` are a real `<fieldset>` and `<legend>`; `FieldGroup` spaces what is inside, and `FieldSeparator` splits it into parts. */
export default function FieldSetComposition() {
  return (
    <Card className="w-full max-w-sm">
      <CardContent>
        <FieldSet>
          <FieldLegend>Site retention</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="fs-site">Site</FieldLabel>
              <Input id="fs-site" defaultValue="Monterrey DC-2" />
            </Field>
            <Field>
              <FieldLabel htmlFor="fs-days">Keep footage for (days)</FieldLabel>
              <Input
                id="fs-days"
                type="number"
                defaultValue={30}
                className="tabular-nums"
                aria-describedby="fs-days-hint"
              />
              <FieldDescription id="fs-days-hint">
                Older footage is deleted from all streams at this site.
              </FieldDescription>
            </Field>
            <FieldSeparator>Exports</FieldSeparator>
            <Field>
              <FieldLabel htmlFor="fs-bucket">Archive bucket</FieldLabel>
              <Input
                id="fs-bucket"
                placeholder="s3://robomous-mty/archive"
                autoComplete="off"
                className="font-mono"
              />
            </Field>
          </FieldGroup>
        </FieldSet>
      </CardContent>
    </Card>
  );
}
```

### Guidelines

**Do**

- Wire `htmlFor`, `id` and `aria-describedby` at the call site, where the ids are known.
- Replace the description with the error while a field is invalid, and clear it when it isn't.
- Wrap related fields, like a radio group, in a `FieldSet` with a `FieldLegend`.
- Use `responsive` inside a `FieldGroup` that is reused at different widths.

**Don't**

- Don't set `data-invalid` without `aria-invalid` on the control; one is only a style.
- Don't use `FieldDescription` for text the reader must see; it is supporting copy.
- Don't use a `FieldTitle` where a real `FieldLabel` and control are paired.
- Don't nest a `Field` in a `Field`, except a card-style choice inside a `FieldLabel`.

### Accessibility

`Field` renders `role="group"` and `FieldSet` a native `<fieldset>`, so related controls are
announced together. `FieldError` has `role="alert"`, so a new error is read out as it appears.
Field adds no keyboard behaviour of its own; focus stays with the controls inside it.

## Related

- [Label](label.md): Names the control it pairs with through `htmlFor`/`id`, and dims when that control is disabled, through `peer-disabled` or a `group`.
- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
