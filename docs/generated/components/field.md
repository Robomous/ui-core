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
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

A form control needs its label, description and error laid out together, or related controls need one legend.

## When not to use

For a label on its own, use Label. For an icon, a unit or a button inside the control's border, use InputGroup. For an operation's error, such as a failed upload or request, use ErrorMessage.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Field` | `field` | — |
| `FieldLabel` | `field-label` | — |
| `FieldDescription` | `field-description` | — |
| `FieldError` | `field-error`, `field-error-content` | The validation error of one field: it sits inside its `Field`, and the call site ties it to the control with `aria-describedby` and sets `aria-invalid` on that control. `errors` takes `{ message }` objects, drops duplicates, and renders one message as text and several as a list. An operation's error (a failed upload or request) is `ErrorMessage`, not this. The message does not pop in. Its row opens from nothing to its height in 200ms, and the text follows a quarter of the way in, so the fields below slide down instead of jumping. The `Field`'s own gap is folded into the row while it is closed, so mounting it moves nothing. - **Always rendered** (`<FieldError errors={errors} />`): it opens when a message arrives and folds back in 140ms when the message clears. While it folds, the last message stays on the page, `aria-hidden` and `inert`, so a screen reader does not read it again; then it is removed. - **Rendered conditionally** (`{error && <FieldError>{error}</FieldError>}`): it still opens, through `@starting-style`, but it is unmounted with the caller's condition, so it leaves at once and the fields below close the gap in one step. Render it always to animate the exit. Under `prefers-reduced-motion` the base layer collapses the transitions to a frame: no row or movement, and the exit still completes. The element is a live region (`role="alert"`) that is announced when it is mounted with a message, and again when the message changes. |
| `FieldGroup` | `field-group` | — |
| `FieldLegend` | `field-legend` | — |
| `FieldSeparator` | `field-separator`, `field-separator-content` | — |
| `FieldSet` | `field-set` | — |
| `FieldContent` | `field-content` | — |
| `FieldTitle` | `field-title` | — |

## API

### Field

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal" \| "responsive"` | `"vertical"` | How the label, control and text sit. `vertical` stacks them, `horizontal` puts them on one row, and `responsive` stacks them in a narrow `FieldGroup` and switches to a row when it is wide. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldLabel

Accepts everything `React.ComponentProps<typeof Label>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldDescription

Accepts everything `React.ComponentProps<"p">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldError

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `errors` | `Array<{ message?: string } \| undefined>` | — | Validation errors, each with a `message`, as a form library reports them. One message is shown as text, several as a list, and equal ones once. Children take their place. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldLegend

Accepts everything `React.ComponentProps<"legend">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"legend" \| "label"` | `"legend"` | `legend` is the larger heading of a set; `label` sets it at the size of a field's label. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldSeparator

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldSet

Accepts everything `React.ComponentProps<"fieldset">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### FieldTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Switch,
} from "@robomous/ui-core";

/** Stacked fields with a description, and a horizontal field where the control sits at the end. */
export default function Overview() {
  return (
    <FieldGroup className="w-full max-w-md">
      <Field>
        <FieldLabel htmlFor="f-ov-name">Full name</FieldLabel>
        <Input
          id="f-ov-name"
          placeholder="Alex Morgan"
          autoComplete="off"
          aria-describedby="f-ov-name-hint"
        />
        <FieldDescription id="f-ov-name-hint">As it appears on your account.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="f-ov-updates">Email updates</FieldLabel>
          <FieldDescription id="f-ov-updates-hint">Send me product news.</FieldDescription>
        </FieldContent>
        <Switch id="f-ov-updates" defaultChecked aria-describedby="f-ov-updates-hint" />
      </Field>
    </FieldGroup>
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
import { Field, FieldDescription, FieldLabel, Input } from "@robomous/ui-core";

/** Label, control and description: the call site writes `htmlFor`, `id` and `aria-describedby` itself. */
export default function Default() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="f-username">Username</FieldLabel>
      <Input
        id="f-username"
        placeholder="alex-morgan"
        autoComplete="off"
        aria-describedby="f-username-hint"
      />
      <FieldDescription id="f-username-hint">Letters, numbers and hyphens.</FieldDescription>
    </Field>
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

/** `data-invalid` on Field, `aria-invalid` on the control, and a FieldError (`role="alert"`) tied back with `aria-describedby`. Only the invalid field changes. */
export default function Invalid() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="f-name">Name</FieldLabel>
        <Input id="f-name" defaultValue="Alex Morgan" />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="f-email">Email</FieldLabel>
        <Input
          id="f-email"
          defaultValue="alex@example"
          aria-invalid
          aria-describedby="f-email-error"
        />
        <FieldError id="f-email-error">Enter a full address, like alex@example.com.</FieldError>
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
import { Field, FieldError, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** Pass `errors` (anything shaped like `{ message }`) and FieldError drops duplicates, then renders one message as text and several as a list. */
export default function Errors() {
  const [password, setPassword] = useState("short");

  const errors = [
    password.length < 12 ? { message: "Use at least 12 characters." } : undefined,
    /\d/.test(password) ? undefined : { message: "Include at least one number." },
  ].filter((error) => error !== undefined);
  const invalid = errors.length > 0;

  return (
    <FieldGroup className="w-full max-w-sm">
      <Field data-invalid={invalid}>
        <FieldLabel htmlFor="f-password">Password</FieldLabel>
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
    </FieldGroup>
  );
}
```

#### Opening and folding

`FieldError` opens its row instead of popping in: it grows from nothing to its height in 200ms, the
text follows a quarter of the way in, and the fields below slide down instead of jumping one line.
The `Field`'s gap is folded into the row while it is closed, so nothing moves when it mounts.

Render it always, as in Email below (`<FieldError errors={errors} />`), and it also folds when the
message clears: in 140ms, with the last message kept on the page, `aria-hidden` and `inert`, so a
screen reader does not read a stale message again. Render it conditionally, as in Username below
(`{error && <FieldError>{error}</FieldError>}`), and it still opens, but it leaves with your
condition: the element is gone at once and the fields below close the gap in one step. Under
`prefers-reduced-motion` neither the row nor the text move, and the exit still completes.

Demo `examples/catalog/src/demos/field/validation.tsx`:

```tsx
import { useState } from "react";
import { Field, FieldError, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** The message row opens and folds, and the fields below slide with it. Email renders `FieldError` always, so it opens and folds; Username renders it only while invalid, so it opens and then leaves at once. */
export default function Validation() {
  const [email, setEmail] = useState("alex@example.com");
  const [username, setUsername] = useState("alex");

  const emailError = email.includes("@") ? [] : [{ message: "Enter a full address." }];
  const usernameError = username.length >= 3 ? "" : "Use at least 3 characters.";

  return (
    <FieldGroup className="w-full max-w-sm">
      <Field data-invalid={emailError.length > 0}>
        <FieldLabel htmlFor="fv-email">Email</FieldLabel>
        <Input
          id="fv-email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={emailError.length > 0}
          aria-describedby="fv-email-error"
        />
        <FieldError id="fv-email-error" errors={emailError} />
      </Field>
      <Field data-invalid={!!usernameError}>
        <FieldLabel htmlFor="fv-username">Username</FieldLabel>
        <Input
          id="fv-username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          aria-invalid={!!usernameError}
          aria-describedby={usernameError ? "fv-username-error" : undefined}
        />
        {usernameError && <FieldError id="fv-username-error">{usernameError}</FieldError>}
      </Field>
      <Field>
        <FieldLabel htmlFor="fv-nickname">Nickname</FieldLabel>
        <Input id="fv-nickname" />
      </Field>
    </FieldGroup>
  );
}
```

#### FieldError or ErrorMessage

`FieldError` is the validation error of one field: it lives inside the `Field`, and the call site
ties it to the control with `aria-describedby` and sets `aria-invalid` on it. A server rejecting
that one field's value is still its error. `ErrorMessage` is for an operation that failed, such as
a failed upload or a request that did not go through, and is tied to no field. Under a control, use
`FieldError`; beside a button or a row that failed, use `ErrorMessage`.

#### Horizontal

`orientation="horizontal"` puts the label beside the control. Use it for short values like a speed
or a number, and for checkboxes and switches. When there is a description too, wrap label and
description in `FieldContent` so the control stays aligned with the first line.

Demo `examples/catalog/src/demos/field/horizontal.tsx`:

```tsx
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Switch,
} from "@robomous/ui-core";

/** `orientation="horizontal"` lines the label up beside the control; `FieldContent` keeps a description aligned with the first line. */
export default function Horizontal() {
  return (
    <FieldGroup className="w-full max-w-md">
      <Field orientation="horizontal">
        <FieldLabel htmlFor="f-quantity">Quantity</FieldLabel>
        <Input id="f-quantity" type="number" defaultValue={2} className="max-w-20 tabular-nums" />
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="f-terms" defaultChecked aria-describedby="f-terms-hint" />
        <FieldContent>
          <FieldLabel htmlFor="f-terms">Accept the terms</FieldLabel>
          <FieldDescription id="f-terms-hint">You can change this later.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="f-notify">Notifications</FieldLabel>
          <FieldDescription id="f-notify-hint">Get an email for each update.</FieldDescription>
        </FieldContent>
        <Switch id="f-notify" aria-describedby="f-notify-hint" />
      </Field>
    </FieldGroup>
  );
}
```

#### Responsive

`orientation="responsive"` stacks the label above the control while its `FieldGroup` is narrow,
then sets it beside the control once the group is wide enough. It is a container query against the
group's width, not the viewport's, so the same form works in a sidebar, a dialog and a full page.
The field inside each group below is identical.

Demo `examples/catalog/src/demos/field/responsive.tsx`:

```tsx
import { Field, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** `orientation="responsive"` stacks while its FieldGroup is narrow and goes side by side once the group itself is wide enough. */
export default function Responsive() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Narrow group, 14rem: stacked</p>
        <FieldGroup className="w-56">
          <Field orientation="responsive">
            <FieldLabel htmlFor="f-narrow">Name</FieldLabel>
            <Input id="f-narrow" placeholder="Alex Morgan" />
          </Field>
        </FieldGroup>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Wide group: side by side</p>
        <FieldGroup>
          <Field orientation="responsive">
            <FieldLabel htmlFor="f-wide">Name</FieldLabel>
            <Input id="f-wide" placeholder="Alex Morgan" />
          </Field>
        </FieldGroup>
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
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input,
} from "@robomous/ui-core";

/** `FieldSet` and `FieldLegend` are a real `<fieldset>` and `<legend>`; `FieldGroup` spaces what is inside, and `FieldSeparator` splits it. */
export default function FieldSetComposition() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Profile</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="fs-first">First name</FieldLabel>
          <Input id="fs-first" defaultValue="Alex" />
        </Field>
        <Field>
          <FieldLabel htmlFor="fs-last">Last name</FieldLabel>
          <Input id="fs-last" defaultValue="Morgan" />
        </Field>
        <FieldSeparator>Contact</FieldSeparator>
        <Field>
          <FieldLabel htmlFor="fs-email">Email</FieldLabel>
          <Input id="fs-email" type="email" placeholder="alex@example.com" />
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
```

### Guidelines

**Do**

- Wire `htmlFor`, `id` and `aria-describedby` at the call site, where the ids are known.
- Replace the description with the error while a field is invalid, and clear it when it isn't.
- Render `FieldError` always, passing `errors`, when you want it to fold as well as open.
- Use `FieldError` for one field's validation error; use `ErrorMessage` for a failed operation.
- Wrap related fields, like a radio group, in a `FieldSet` with a `FieldLegend`.
- Use `responsive` inside a `FieldGroup` that is reused at different widths.

**Don't**

- Don't set `data-invalid` without `aria-invalid` on the control; one is only a style.
- Don't use `ErrorMessage` under a control; it is not wired to it. That is a `FieldError`.
- Don't use `FieldDescription` for text the reader must see; it is supporting copy.
- Don't use a `FieldTitle` where a real `FieldLabel` and control are paired.
- Don't nest a `Field` in a `Field`, except a card-style choice inside a `FieldLabel`.

### Accessibility

`Field` renders `role="group"` and `FieldSet` a native `<fieldset>`, so related controls are
announced together. `FieldError` has `role="alert"`, so a new error is read out as it appears. While it folds away it is
`aria-hidden` and `inert`, so the message that left is not read again.
Field adds no keyboard behaviour of its own; focus stays with the controls inside it.

## Related

- [Label](label.md): Names the control it pairs with through `htmlFor`/`id`, and dims when that control is disabled, through `peer-disabled` or a `group`.
- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [Error](error.md): An operation's error, one sentence in the destructive ink behind an alert icon, with an optional label and follow-up link. Exported as `ErrorMessage`.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.
