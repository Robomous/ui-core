# Error

> An inline error, one sentence in the destructive ink behind an alert icon, with an optional label and follow-up link. Exported as `ErrorMessage`.

```tsx
import { ErrorMessage, errorMessageVariants } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/error.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A field, a row or a control failed, and the message belongs next to it, saying what happened and what to do.

## When not to use

For a page-level problem that needs a title, use Alert. For a transient failure of an action, use Toast.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ErrorMessage` | `error-message` | An inline error: one sentence in the destructive ink behind an alert icon. Named `ErrorMessage` rather than `Error`, which would shadow the global constructor in every file that imports it. With no visible `label`, the word "Error" is still read out first, so the sentence never arrives without its status. |

Also exported: `errorMessageVariants`.

## API

### ErrorMessage

Accepts everything `React.ComponentProps<"p">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | — |
| `label` | `React.ReactNode` | — | A visible lead-in: `Email error`. A colon is added after it. |
| `error` | `string \| globalThis.Error \| ErrorDetail` | — | A message string, a thrown `Error`, or a message with a follow-up link. Children win. |
| `className` | `string` | — | — |

## Variants

- `ErrorMessage` `size`: `sm`, `default` (default), `lg`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/error/overview.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorMessage,
} from "@robomous/ui-core";
import { RefreshCwIcon } from "@robomous/ui-core/icons";

/** A panel that couldn't load: say what failed, in place, and give the way to try again. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Fleet telemetry</CardTitle>
        <CardDescription>Monterrey DC-2 · 8 robots</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-3">
        <ErrorMessage>Couldn't load telemetry. The fleet gateway didn't respond.</ErrorMessage>
        <Button variant="outline" size="sm">
          <RefreshCwIcon data-icon="inline-start" />
          Try again
        </Button>
      </CardContent>
    </Card>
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
helps on a page where several things can fail and the reader has to tell them apart.

Demo `examples/catalog/src/demos/error/custom-label.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorMessage,
} from "@robomous/ui-core";

/** `label` adds a visible lead-in, for a page with more than one error on it. */
export default function CustomLabel() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Integrations</CardTitle>
        <CardDescription>Two destinations need attention.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ErrorMessage label="Webhook">
          The endpoint answered 502 on the last three deliveries.
        </ErrorMessage>
        <ErrorMessage label="Storage">The export bucket is read-only.</ErrorMessage>
      </CardContent>
    </Card>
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
    <div className="grid w-full max-w-md grid-cols-[4rem_1fr] items-start gap-x-4 gap-y-5">
      <span className="text-muted-foreground">sm</span>
      <ErrorMessage size="sm">Camera offline.</ErrorMessage>
      <span className="text-muted-foreground">default</span>
      <ErrorMessage>Camera cam-02 is offline.</ErrorMessage>
      <span className="text-muted-foreground">lg</span>
      <ErrorMessage size="lg">
        Camera cam-02 (Aisle 14) has been offline for 12 minutes.
      </ErrorMessage>
    </div>
  );
}
```

#### With a link

`error` can be an object: `message` is the sentence, `action` the words of the link and `link` its
URL. Use it when the failure has a clear next step elsewhere. The link opens in a new tab, so the
reader keeps their place.

Demo `examples/catalog/src/demos/error/with-error-property.tsx`:

```tsx
import { Badge, ErrorMessage } from "@robomous/ui-core";

/** `error` takes a message with a follow-up link: what happened, then the way out. */
export default function WithErrorProperty() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono font-medium">rb-12 “Kestrel”</span>
        <Badge variant="destructive">sync failed</Badge>
      </div>
      <ErrorMessage
        error={{
          message: "Couldn't sync firmware 4.2.1 to rb-12.",
          action: "View rollout log",
          link: "https://status.robomous.ai",
        }}
      />
    </div>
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
import { DownloadIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

async function exportBatch() {
  await new Promise((resolve) => setTimeout(resolve, 600));
  throw new Error("Couldn't export batch 0412. The bucket rejected the upload.");
}

/** `error` accepts a thrown `Error` as is, so a catch block can hand it straight over. */
export default function FromThrown() {
  const [error, setError] = useState<Error | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center gap-3">
        <img
          src="/assets/frames/conveyor-2.svg"
          alt=""
          loading="lazy"
          className="size-10 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-mono font-medium">batch-0412</span>
          <span className="text-muted-foreground tabular-nums">940 frames · 38 MB</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setError(null);
            exportBatch().catch(setError);
          }}
        >
          <DownloadIcon data-icon="inline-start" />
          Export
        </Button>
      </div>
      {error ? <ErrorMessage error={error} /> : null}
    </div>
  );
}
```

#### In a field

Under a control, give the message an `id` and point the control's `aria-describedby` at it. Mark the
input `aria-invalid` too, so the input and its message agree about what is wrong.

Demo `examples/catalog/src/demos/error/in-a-field.tsx`:

```tsx
import { ErrorMessage, Field, FieldLabel, Input } from "@robomous/ui-core";

/** Under a control, tied to it with `aria-describedby` so the input announces it on focus. */
export default function InAField() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="bucket">Export bucket</FieldLabel>
      <Input
        id="bucket"
        defaultValue="s3://vision-exports-old"
        aria-invalid
        aria-describedby="bucket-error"
        className="font-mono"
      />
      <ErrorMessage id="bucket-error">
        Couldn't write to this bucket. Check its policy.
      </ErrorMessage>
    </Field>
  );
}
```

#### In a row

When one item in a list fails, show the error beneath it at `size="sm"` instead of replacing the
whole list with a banner. The failure stays attached to what failed.

Demo `examples/catalog/src/demos/error/in-a-row.tsx`:

```tsx
import { Badge, ErrorMessage } from "@robomous/ui-core";

const cameras = [
  {
    id: "cam-b07",
    place: "Dock A",
    frame: "/assets/frames/dock.svg",
    state: "streaming",
    error: null,
  },
  {
    id: "cam-a12",
    place: "Aisle 14",
    frame: "/assets/frames/aisle.svg",
    state: "offline",
    error: "No heartbeat for 12 min. Check the PoE switch on rack 14B.",
  },
  {
    id: "cam-c03",
    place: "Sorting line",
    frame: "/assets/frames/conveyor.svg",
    state: "streaming",
    error: null,
  },
] as const;

/** Next to the row that failed, the small size keeps the message in step with the line around it. */
export default function InARow() {
  return (
    <ul className="flex w-full max-w-md flex-col divide-y rounded-lg border">
      {cameras.map(({ id, place, frame, state, error }) => (
        <li key={id} className="flex items-start gap-3 px-3 py-2.5">
          <img
            src={frame}
            alt=""
            loading="lazy"
            className={`aspect-[7/5] w-14 shrink-0 rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 ${error ? "opacity-50 grayscale" : ""}`}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="font-mono">{id}</span>
                <span className="text-muted-foreground">{place}</span>
              </div>
              <Badge variant={error ? "destructive" : "success"}>{state}</Badge>
            </div>
            {error ? <ErrorMessage size="sm">{error}</ErrorMessage> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
```

### Guidelines

**Do**

- Say what happened, then what to do: "Couldn't write to this bucket. Check its policy."
- Name the thing that failed, such as the bucket, camera or field.
- Place the message next to the control or row that failed.
- Offer a next step with `error={{ message, action, link }}` when one exists.

**Don't**

- Don't write "Oops" or "Something went wrong"; it tells the reader nothing.
- Don't use it for a transient failure of an action. Use `toast.error` instead.
- Don't use it for a page-level problem that needs a title; that is an `Alert`.
- Don't render the same message in a toast and inline.

### Accessibility

The message is a `<p role="alert">`: an error that appears after a request is announced without moving
focus. The icon is hidden from assistive technology, and when there is no visible `label` a
screen-reader-only "Error:" is read first so the sentence never arrives without its status. Under a
control, link it with `aria-describedby` so the input announces the problem when it gets focus.

## Related

- [Alert](alert.md): An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.
- [Toast](toast.md): A short message about something the reader just did, shown for a moment. `Toaster` follows the `dark` class on `<html>`, and typed toasts carry their status in the icon alone.
- [Field](field.md): Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.
- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
