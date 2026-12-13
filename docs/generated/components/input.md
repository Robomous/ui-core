# Input

> A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.

```tsx
import { Input } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** native HTML
- **Source:** `src/components/input.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader types one line of text, such as a name, an email, a URL or a number, with the native `type` that fits.

## When not to use

For text that runs past one line, use Textarea. For searching, use SearchInput.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Input` | `input` | — |

## API

### Input

Accepts everything `React.ComponentProps<"input">` does, plus:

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

Demo `examples/catalog/src/demos/input/overview.tsx`:

```tsx
import { Field, FieldLabel, Input } from "@robomous/ui-core";

/** A labelled input with a placeholder. */
export default function Overview() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="in-ov-name">Full name</FieldLabel>
      <Input id="in-ov-name" placeholder="Alex Morgan" autoComplete="off" />
    </Field>
  );
}
```

### Usage

```tsx
import { Field, FieldLabel, Input } from "@robomous/ui-core";

export function DatasetName() {
  return (
    <Field>
      <FieldLabel htmlFor="dataset-name">Dataset name</FieldLabel>
      <Input id="dataset-name" placeholder="retail-shelves-q3" />
    </Field>
  );
}
```

> **Warning: A bare Input has no name**
>
> Pair it with a visible `FieldLabel` or `Label` through `htmlFor` and `id`. If a visible label
> really doesn't fit, give the input an `aria-label`.

### Composition

```text
Input
```

### Examples

#### Label and description

A visible label names the field; a description says the rule before the reader breaks it. Tie the
description to the input with `aria-describedby` so a screen reader reads it on focus.

Demo `examples/catalog/src/demos/input/default.tsx`:

```tsx
import { Field, FieldDescription, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** A visible label and a description tied to the control with `aria-describedby`. */
export default function Default() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="in-username">Username</FieldLabel>
        <Input
          id="in-username"
          placeholder="alex-morgan"
          autoComplete="off"
          aria-describedby="in-username-hint"
        />
        <FieldDescription id="in-username-hint">Letters, numbers and hyphens.</FieldDescription>
      </Field>
    </FieldGroup>
  );
}
```

#### Types

`Input` passes `type` straight to the native element, so the browser supplies the right mobile
keyboard, autofill and basic validation; each field below names its type underneath. A field with
`type="number"`, or an `inputMode` of `numeric` or `decimal`, sets its digits in tabular figures by
itself, so they don't shift as they change. For a count or an amount
the reader nudges as well as types, such as a quantity, a size or a percentage, use
`NumberStepper` instead of `type="number"`: it adds minus and plus buttons, bounds, a step and a
locale-aware parse.

Demo `examples/catalog/src/demos/input/types.tsx`:

```tsx
import { Field, FieldDescription, FieldLabel, Input } from "@robomous/ui-core";

/** The native `type` decides the on-screen keyboard, the built-in validation and the autofill. */
export default function Types() {
  return (
    <div className="grid w-full max-w-xl gap-x-6 gap-y-5 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="in-ty-email">Email</FieldLabel>
        <Input
          id="in-ty-email"
          type="email"
          autoComplete="email"
          placeholder="alex@example.com"
          aria-describedby="in-ty-email-type"
        />
        <FieldDescription id="in-ty-email-type" className="font-mono">
          type="email"
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-ty-url">Website</FieldLabel>
        <Input
          id="in-ty-url"
          type="url"
          placeholder="https://example.com"
          aria-describedby="in-ty-url-type"
        />
        <FieldDescription id="in-ty-url-type" className="font-mono">
          type="url"
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-ty-number">Quantity</FieldLabel>
        <Input
          id="in-ty-number"
          type="number"
          inputMode="decimal"
          min={0}
          max={10}
          step={0.5}
          defaultValue={1}
          aria-describedby="in-ty-number-type"
        />
        <FieldDescription id="in-ty-number-type" className="font-mono">
          type="number"
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-ty-pass">Password</FieldLabel>
        <Input
          id="in-ty-pass"
          type="password"
          autoComplete="new-password"
          defaultValue="correct-horse"
          aria-describedby="in-ty-pass-type"
        />
        <FieldDescription id="in-ty-pass-type" className="font-mono">
          type="password"
        </FieldDescription>
      </Field>
    </div>
  );
}
```

#### File

`type="file"` keeps the native picker. The component restyles the file button so it sits in the
same box as every other field. The accepted formats go in `accept` and the description, and the
chosen file is read back from `onChange`, here as its size.

Demo `examples/catalog/src/demos/input/file.tsx`:

```tsx
import { useState } from "react";
import { Badge, Field, FieldDescription, FieldLabel, Input } from "@robomous/ui-core";

/** `type="file"` keeps the native picker; the chosen file is read back from `onChange`. */
export default function FileInput() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="in-file">Document</FieldLabel>
      <Input
        id="in-file"
        type="file"
        accept=".pdf,.txt"
        aria-describedby="in-file-hint"
        className="cursor-pointer"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
      />
      <FieldDescription id="in-file-hint" className="flex items-center justify-between gap-2">
        <span>PDF or text, up to 2 MB.</span>
        {file ? (
          <Badge variant="secondary" className="tabular-nums">
            {(file.size / 1024).toFixed(1)} KB
          </Badge>
        ) : null}
      </FieldDescription>
    </Field>
  );
}
```

#### Read only

Use `readOnly` for a value the reader should copy but not edit. Unlike `disabled`, it stays in the
tab order and its text can be selected, and it is still submitted with the form. It darkens its
border on keyboard focus and draws no ring, because there is nothing to edit. End the field with a
copy button by composing it in an [`InputGroup`](/components/input-group): an `InputGroupInput`
with `readOnly`, and an `InputGroupCopyButton` in an `inline-end` addon.

Demo `examples/catalog/src/demos/input/read-only.tsx`:

```tsx
import {
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupCopyButton,
  InputGroupInput,
} from "@robomous/ui-core";

const accountId = "acct-4821-0937";

/**
 * `readOnly` stays focusable and selectable; `disabled` cannot be. The copy button ends the field,
 * so the reader does not have to select the value first.
 */
export default function ReadOnly() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="in-read-only">Account ID</FieldLabel>
      <InputGroup>
        <InputGroupInput id="in-read-only" readOnly value={accountId} />
        <InputGroupAddon align="inline-end">
          <InputGroupCopyButton value={accountId} copyLabel="Copy account ID" />
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
```

#### Invalid

`aria-invalid` is the only thing that switches on the destructive border and ring, so the
stylesheet and a screen reader agree. Set it with the error, tie the message back with
`aria-describedby`, and clear all of it as soon as the value is fine. The action that would send
the bad value stays disabled until then.

Demo `examples/catalog/src/demos/input/invalid.tsx`:

```tsx
import { useState } from "react";
import { Field, FieldError, FieldLabel, Input } from "@robomous/ui-core";

/** `aria-invalid` styles the invalid state, the error is tied back with `aria-describedby`, and both clear once the value is valid. */
export default function Invalid() {
  const [url, setUrl] = useState("http://example.com");
  const invalid = url !== "" && !url.startsWith("https://");

  return (
    <Field data-invalid={invalid} className="w-full max-w-sm">
      <FieldLabel htmlFor="in-url">Website</FieldLabel>
      <Input
        id="in-url"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? "in-url-error" : undefined}
      />
      {invalid && <FieldError id="in-url-error">The address must start with https://.</FieldError>}
    </Field>
  );
}
```

#### Disabled

Disabled keeps the arrow cursor and drops to half opacity: nothing will respond to focus or a
keystroke, and the control leaves the tab order. Say why nearby when the reason isn't obvious, and
note how the editable field above it keeps its full contrast.

Demo `examples/catalog/src/demos/input/disabled.tsx`:

```tsx
import { Field, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** Disabled keeps the arrow cursor and drops the opacity; nothing responds to focus or input. */
export default function Disabled() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="in-editable">Editable</FieldLabel>
        <Input id="in-editable" defaultValue="Alex Morgan" />
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="in-disabled">Disabled</FieldLabel>
        <Input id="in-disabled" defaultValue="Alex Morgan" disabled />
      </Field>
    </FieldGroup>
  );
}
```

### Guidelines

**Do**

- Choose the native `type` that matches the data: `email`, `url`, `number`.
- Set `autoComplete` so the browser can fill known fields, and `off` for IDs and names.
- Show the format rule in a description before the reader gets it wrong.
- Use a monospace class for IDs, URLs and paths that people compare character by character.

**Don't**

- Don't use a placeholder as the label; it vanishes while typing.
- Don't validate on every keystroke before the reader has finished the first attempt.
- Don't use `disabled` for a value to copy; use `readOnly`.
- Don't turn an Input into a multi-line field; use `Textarea`.

### Accessibility

A native `<input>`, so the role, value, focus and form behaviour all come from the platform. The
focus ring is drawn on `:focus-visible`, and `aria-invalid` is what both the invalid style and
assistive technology read.

| Key | Action |
| --- | --- |
| Tab | Moves focus into the input; a `disabled` input is skipped. |
| Shift+Tab | Moves focus to the previous control. |

## Related

- [Textarea](textarea.md): A native multi-line text control that grows with what is typed through `field-sizing-content`, instead of scrolling inside a fixed height.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in one outlined box, or an opt-in filled piece, with one focus ring.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
- [NumberStepper](number-stepper.md): A single-line number field with decrement and increment buttons, a step, bounds, and parsing that follows the locale. Base UI's NumberField drawn as an InputGroup.
- [Field](field.md): Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.
