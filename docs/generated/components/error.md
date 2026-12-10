# Error

> An operation's error, one sentence in the destructive ink behind an alert icon, with an optional label and follow-up link. Exported as `ErrorMessage`.

```tsx
import { ErrorMessage, errorMessageVariants } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/error.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

An operation failed (an upload, a request, a row that would not update) and the message belongs next to it, saying what happened and what to do, tied to no single field.

## When not to use

For the validation error of one field, use Field with its FieldError. For a page-level problem that needs a title, use Alert. For a transient failure of an action, use Toast.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ErrorMessage` | `error-message` | An operation's error: one sentence in the destructive ink behind an alert icon, for a failed upload or a request that did not go through. It is tied to no field. The validation error of one field, under its control, is `FieldError` inside a `Field`, wired with `aria-describedby`. Named `ErrorMessage` rather than `Error`, which would shadow the global constructor in every file that imports it. With no visible `label`, the word "Error" is still read out first, so the sentence never arrives without its status. |

Also exported: `errorMessageVariants`.

## API

### ErrorMessage

Accepts everything `React.ComponentProps<"p">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | The text size of the message, with its icon scaled to match: `sm`, `default` or `lg`. |
| `label` | `React.ReactNode` | — | A visible lead-in: `Upload`. A colon and a space are added after it. |
| `errorLabel` | `string` | `"Error:"` | The `sr-only` word read ahead of the message when there is no visible `label`. |
| `learnMoreLabel` | `string` | `"Learn more"` | The link's words when the `error` detail gives no `action`. |
| `newTabLabel` | `string` | `"(opens in a new tab)"` | The `sr-only` note after a link that opens in a new tab. |
| `error` | `string \| globalThis.Error \| ErrorDetail` | — | A message string, a thrown `Error`, or a message with a follow-up link. Children win. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `ErrorMessage` `size`: `sm`, `default` (default), `lg`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/error/overview.tsx`:

```tsx
import { ErrorMessage } from "@robomous/ui-core";

/** Say what failed, in place, and what to do about it. */
export default function Overview() {
  return (
    <ErrorMessage>Couldn't save your changes. Check your connection and try again.</ErrorMessage>
  );
}
```

### Usage

```tsx
import { ErrorMessage } from "@robomous/ui-core";

export function MemberError() {
  return <ErrorMessage>This email address is already a member of the workspace.</ErrorMessage>;
}
```

> **Warning: Mount it only when there is an error**
>
> `ErrorMessage` renders `role="alert"`, which is announced when it appears. Render it conditionally
> (`{error ? <ErrorMessage error={error} /> : null}`) so it arrives as news, instead of sitting on the
> page empty. It is exported as `ErrorMessage` because a named import called `Error` would shadow the
> global constructor.

### Composition

```text
ErrorMessage
├─ <CircleAlertIcon />        always, decorative
└─ label?  message  link?
```

### Examples

#### Label

Without a label, a screen reader still hears "Error:" first. `label` makes that lead-in visible, which
helps on a page where several things can fail and the reader has to tell them apart. A colon and a
space follow it.

Demo `examples/catalog/src/demos/error/custom-label.tsx`:

```tsx
import { ErrorMessage } from "@robomous/ui-core";

/** `label` adds a visible lead-in, for a page where more than one operation can fail. */
export default function CustomLabel() {
  return (
    <div className="flex flex-col gap-3">
      <ErrorMessage label="Upload">report.pdf is larger than 10 MB.</ErrorMessage>
      <ErrorMessage label="Export">The batch is still running. Try again in a minute.</ErrorMessage>
    </div>
  );
}
```

#### Sizes

Three sizes to sit beside the type around them: `sm` in a dense row or table cell, `default` under a
field, `lg` in a panel. The icon scales with the text so the two stay aligned.

Demo `examples/catalog/src/demos/error/sizes.tsx`:

```tsx
import { ErrorMessage } from "@robomous/ui-core";

/** Three sizes, to sit beside the text around it: a table cell, a field, a panel. */
export default function Sizes() {
  return (
    <div className="flex flex-col gap-4">
      <ErrorMessage size="sm">Small error message.</ErrorMessage>
      <ErrorMessage>Default error message.</ErrorMessage>
      <ErrorMessage size="lg">Large error message.</ErrorMessage>
    </div>
  );
}
```

#### With a link

`error` can be an object: `message` is the sentence, `action` the words of the link and `link` its
URL. Use it when the failure has a clear next step elsewhere. An absolute `http(s)` URL opens in a
new tab, so the reader keeps their place, and is announced as "(opens in a new tab)". A path such
as `/settings` stays in the same tab.

Demo `examples/catalog/src/demos/error/with-error-property.tsx`:

```tsx
import { ErrorMessage } from "@robomous/ui-core";

/** `error` takes a message with a follow-up link: what happened, then the way out. */
export default function WithErrorProperty() {
  return (
    <ErrorMessage
      error={{
        message: "Couldn't connect to the server.",
        action: "View status",
        link: "https://example.com/status",
      }}
    />
  );
}
```

#### From a thrown Error

`error` also takes an `Error` instance, so a `catch` can pass what it caught straight in. Only the
`message` is shown, so write messages that are safe and useful to read. `children` always win over
`error` when both are given.

Demo `examples/catalog/src/demos/error/from-thrown.tsx`:

```tsx
import { Button, ErrorMessage } from "@robomous/ui-core";
import { useState } from "react";

async function save() {
  await new Promise((resolve) => setTimeout(resolve, 600));
  throw new Error("Couldn't save your changes. The server rejected the request.");
}

/** `error` accepts a thrown `Error` as is, so a catch block can hand it straight over. */
export default function FromThrown() {
  const [error, setError] = useState<Error | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setError(null);
          save().catch(setError);
        }}
      >
        Save changes
      </Button>
      {error ? <ErrorMessage error={error} /> : null}
    </div>
  );
}
```

#### Not for a field

`ErrorMessage` reports an operation that failed, and nothing ties it to a control: it carries no
`aria-describedby` target and marks no input invalid. The validation error of one field belongs to
`FieldError`, inside its `Field`, where the call site wires `aria-describedby` on the control and
`aria-invalid` with it. A server rejecting one field's value ("That email is taken") is still that
field's error.

| The message is about | Use |
| --- | --- |
| One field's value, shown under its control | `FieldError` in a `Field` |
| An operation: a failed upload, a request that did not go through | `ErrorMessage` |

#### In a row

When one item in a list fails, show the error beneath it at `size="sm"` instead of replacing the
whole list with a banner. The failure stays attached to what failed.

Demo `examples/catalog/src/demos/error/in-a-row.tsx`:

```tsx
import { ErrorMessage } from "@robomous/ui-core";

const rows = [
  { name: "Option 1", error: null },
  { name: "Option 2", error: "Couldn't update this item. Try again." },
  { name: "Option 3", error: null },
] as const;

/** Next to the row that failed, the small size keeps the message in step with the line around it. */
export default function InARow() {
  return (
    <ul className="flex w-full max-w-sm flex-col gap-3">
      {rows.map(({ name, error }) => (
        <li key={name} className="flex flex-col gap-1">
          <span className="font-medium">{name}</span>
          {error ? <ErrorMessage size="sm">{error}</ErrorMessage> : null}
        </li>
      ))}
    </ul>
  );
}
```

### Guidelines

**Do**

- Say what happened, then what to do: "Couldn't write to this bucket. Check its policy."
- Name the thing that failed, such as the bucket, the camera or the upload.
- Place the message next to the operation or row that failed.
- Use `FieldError` for the validation error of one field, inside its `Field`.
- Offer a next step with `error={{ message, action, link }}` when one exists.

**Don't**

- Don't use it under a control to explain that control's value; that is a `FieldError`.
- Don't write "Oops" or "Something went wrong"; it tells the reader nothing.
- Don't use it for a transient failure of an action. Use `toast.error` instead.
- Don't use it for a page-level problem that needs a title; that is an `Alert`.
- Don't render the same message in a toast and inline.

### Accessibility

The message is a `<p role="alert">`: an error that appears after a request is announced without moving
focus. The icon is hidden from assistive technology, and when there is no visible `label` a
screen-reader-only "Error:" is read first so the sentence never arrives without its status. It is
not tied to a control. A message that must be announced when an input gets focus is a `FieldError`,
linked with `aria-describedby`.

The words the message adds are props, for another language: `errorLabel` (the `sr-only` "Error:"),
`learnMoreLabel` (the link's text when the detail gives no `action`) and `newTabLabel` (the
`sr-only` "(opens in a new tab)" after an external link).

## Related

- [Alert](alert.md): An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.
- [Toast](toast.md): A short message about something the reader just did, shown for a moment. `Toaster` follows the `dark` class on `<html>`, and typed toasts carry their status in the icon alone.
- [Field](field.md): Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.
- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
