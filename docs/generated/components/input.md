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
| `className` | `string` | — | — |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/input/overview.tsx`:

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
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";

/** A short create form: each input has a visible label, the one with a format rule says so underneath, and IDs and paths are monospace. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="flex items-center gap-3">
        <img
          src="/assets/frames/aisle-3.svg"
          alt=""
          width={40}
          height={40}
          className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex flex-col gap-0.5">
          <CardTitle>Create dataset</CardTitle>
          <CardDescription>Frames are imported once the dataset exists.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="in-ov-name">Dataset name</FieldLabel>
            <Input
              id="in-ov-name"
              placeholder="shelf-inspection-2026"
              autoComplete="off"
              aria-describedby="in-ov-name-hint"
            />
            <FieldDescription id="in-ov-name-hint">
              Lowercase letters, numbers and hyphens.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="in-ov-source">Source bucket</FieldLabel>
            <Input
              id="in-ov-source"
              placeholder="s3://robomous-mty/raw/cam-b07"
              autoComplete="off"
              className="font-mono"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="in-ov-owner">Owner email</FieldLabel>
            <Input
              id="in-ov-owner"
              type="email"
              autoComplete="email"
              placeholder="hannah.kim@robomous.ai"
            />
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Create dataset</Button>
      </CardFooter>
    </Card>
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

/** A visible label and a description tied to the control with `aria-describedby`; the rule sits where the reader looks before typing. */
export default function Default() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="in-model">Model name</FieldLabel>
        <Input
          id="in-model"
          placeholder="segmenter-v1.5"
          autoComplete="off"
          aria-describedby="in-model-hint"
        />
        <FieldDescription id="in-model-hint">
          Shown in the registry and in every deployment that uses it.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-tag">Version tag</FieldLabel>
        <Input
          id="in-tag"
          placeholder="2026.10-rc1"
          autoComplete="off"
          className="font-mono"
          aria-describedby="in-tag-hint"
        />
        <FieldDescription id="in-tag-hint">Letters, numbers, dots and hyphens.</FieldDescription>
      </Field>
    </FieldGroup>
  );
}
```

#### Types

`Input` passes `type` straight to the native element, so the browser supplies the right mobile
keyboard, autofill and basic validation; each field below names its type underneath. Pair
`type="number"` with `tabular-nums` so digits don't shift as they change.

Demo `examples/catalog/src/demos/input/types.tsx`:

```tsx
import { Field, FieldDescription, FieldLabel, Input } from "@robomous/ui-core";

/** The native `type` decides the on-screen keyboard, the built-in validation and the autofill, so pick the one that matches the data. */
export default function Types() {
  return (
    <div className="grid w-full max-w-xl gap-x-6 gap-y-5 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="in-ty-email">Work email</FieldLabel>
        <Input
          id="in-ty-email"
          type="email"
          autoComplete="email"
          placeholder="maria.lopez@robomous.ai"
          aria-describedby="in-ty-email-type"
        />
        <FieldDescription id="in-ty-email-type" className="font-mono">
          type="email"
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-ty-url">Webhook URL</FieldLabel>
        <Input
          id="in-ty-url"
          type="url"
          placeholder="https://hooks.robomous.ai/alerts"
          aria-describedby="in-ty-url-type"
        />
        <FieldDescription id="in-ty-url-type" className="font-mono">
          type="url"
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-ty-conf">Confidence threshold</FieldLabel>
        <Input
          id="in-ty-conf"
          type="number"
          inputMode="decimal"
          min={0}
          max={1}
          step={0.05}
          defaultValue={0.5}
          className="tabular-nums"
          aria-describedby="in-ty-conf-type"
        />
        <FieldDescription id="in-ty-conf-type" className="font-mono">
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

/** `type="file"` keeps the native picker; the button inside is restyled to match the form, and the chosen file is read back from `onChange`. */
export default function FileInput() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="in-file">Calibration file for cam-b07</FieldLabel>
      <Input
        id="in-file"
        type="file"
        accept=".yaml,.json"
        aria-describedby="in-file-hint"
        className="cursor-pointer"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
      />
      <FieldDescription id="in-file-hint" className="flex items-center justify-between gap-2">
        <span>YAML or JSON, up to 2 MB.</span>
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
tab order and its text can be selected, and it is still submitted with the form.

Demo `examples/catalog/src/demos/input/read-only.tsx`:

```tsx
import { Field, FieldDescription, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** `readOnly` stays focusable and selectable, so the value can be copied; `disabled` can't be. */
export default function ReadOnly() {
  return (
    <FieldGroup className="w-full max-w-md">
      <Field>
        <FieldLabel htmlFor="in-endpoint">Inference endpoint</FieldLabel>
        <Input
          id="in-endpoint"
          readOnly
          value="https://api.robomous.ai/v1/detector-prod/predict"
          className="font-mono"
          aria-describedby="in-endpoint-hint"
        />
        <FieldDescription id="in-endpoint-hint">
          Select the text to copy it. Changing the URL means creating a new endpoint.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-deployed">Serving model</FieldLabel>
        <Input id="in-deployed" readOnly value="detector-v3.2 (mAP 0.71)" className="font-mono" />
      </Field>
    </FieldGroup>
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
import { Button, Field, FieldError, FieldLabel, Input } from "@robomous/ui-core";

/** `aria-invalid` styles the invalid state, the error is tied back with `aria-describedby`, and it all clears as soon as the value is valid. */
export default function Invalid() {
  const [url, setUrl] = useState("http://hooks.robomous.ai/fleet-alerts");
  const invalid = url !== "" && !url.startsWith("https://");

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field data-invalid={invalid}>
        <FieldLabel htmlFor="in-webhook">Alert webhook URL</FieldLabel>
        <Input
          id="in-webhook"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          aria-invalid={invalid}
          aria-describedby={invalid ? "in-webhook-error" : undefined}
          className="font-mono"
        />
        {invalid && (
          <FieldError id="in-webhook-error">Webhook URLs must start with https://.</FieldError>
        )}
      </Field>
      <Button disabled={invalid || url === ""} className="self-end">
        Save webhook
      </Button>
    </div>
  );
}
```

#### Disabled

Disabled keeps the arrow cursor and drops to half opacity: nothing will respond to focus or a
keystroke, and the control leaves the tab order. Say why nearby when the reason isn't obvious, and
note how the editable field above it keeps its full contrast.

Demo `examples/catalog/src/demos/input/disabled.tsx`:

```tsx
import { Field, FieldDescription, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** Disabled keeps the arrow cursor and drops the opacity; nothing will respond to focus or input, so say why nearby. */
export default function Disabled() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="in-name">Display name</FieldLabel>
        <Input id="in-name" defaultValue="Aisle 14, north end" />
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="in-cam">Camera ID</FieldLabel>
        <Input
          id="in-cam"
          defaultValue="cam-02"
          disabled
          className="font-mono"
          aria-describedby="in-cam-hint"
        />
        <FieldDescription id="in-cam-hint">Assigned when the camera was paired.</FieldDescription>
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
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
- [Field](field.md): Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.
