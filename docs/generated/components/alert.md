# Alert

> An in-page notice with a plain `default` and four tonal variants, `info`, `success`, `warning` and `destructive`. A variant colours only the icon, with no fill and no tinted border.

```tsx
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@robomous/ui-core";
```

- **Category:** Feedback
- **Built on:** native HTML
- **Source:** `src/components/alert.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader needs to know about a condition on the page, such as a failed sync or a plan about to expire, and the notice should sit next to the content it concerns.

## When not to use

For the result of something the reader just did, use Toast. For a problem with one field, use Field with its FieldError; for a failed operation, use ErrorMessage.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Alert` | `alert` | — |
| `AlertTitle` | `alert-title` | — |
| `AlertDescription` | `alert-description` | — |
| `AlertAction` | `alert-action` | The action takes its own column, so the text wraps before it instead of running under it. Its box is one title line tall and centres what it holds, so a small button or an icon button lines up with the first line of text. A button that resolves the notice is `variant="secondary"` `size="sm"`; a dismiss button is a `ghost` icon button. |

## API

### Alert

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "info" \| "success" \| "warning" \| "destructive"` | `"default"` | The kind of message. `default` is neutral; `info`, `success`, `warning` and `destructive` tint the icon with their status role. `default`, `warning` and `destructive` are announced at once (`role="alert"`), `info` and `success` politely (`role="status"`). |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AlertTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AlertDescription

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AlertAction

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `Alert` `variant`: `default` (default), `info`, `success`, `warning`, `destructive`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library

## Guide

Demo `examples/catalog/src/demos/alert/overview.tsx`:

```tsx
import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import { CircleAlertIcon } from "@robomous/ui-core/icons";

/** An icon, a title that states the condition and a description with the next step. */
export default function Overview() {
  return (
    <Alert variant="destructive" className="w-full max-w-lg">
      <CircleAlertIcon />
      <AlertTitle>Sync failed</AlertTitle>
      <AlertDescription>
        Your changes were not saved. Check your connection and try again.
      </AlertDescription>
    </Alert>
  );
}
```

### Usage

```tsx
import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import { TriangleAlertIcon } from "@robomous/ui-core/icons";

export function IngestNotice() {
  return (
    <Alert variant="warning">
      <TriangleAlertIcon />
      <AlertTitle>Ingest paused</AlertTitle>
      <AlertDescription>The bucket is unreachable. Retrying in a minute.</AlertDescription>
    </Alert>
  );
}
```

> **Note: The variant also picks how it is announced**
>
> `default`, `warning` and `destructive` render `role="alert"` and are read out the moment they
> mount; `info` and `success` render `role="status"` and wait for a pause. Pick the variant for
> what the notice means, not for how it looks.

### Composition

```text
Alert
├─ <Icon />            optional, takes the first column
├─ AlertTitle
├─ AlertDescription
└─ AlertAction         optional, its own column on the right
```

### Examples

#### Variants

Every variant is the same quiet box: no fill, a neutral hairline, the title in the foreground and
the description muted. The variant colours the icon and nothing else, since that is the one mark
that has to be read at a glance; the title says the rest in words. `default` keeps a muted icon.

Demo `examples/catalog/src/demos/alert/variants.tsx`:

```tsx
import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import {
  CalendarClockIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "@robomous/ui-core/icons";

/** A neutral default, then four status roles: each colours its icon and nothing else. */
export default function Variants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Alert>
        <CalendarClockIcon />
        <AlertTitle>Default</AlertTitle>
        <AlertDescription>A neutral notice with a muted icon.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Info</AlertTitle>
        <AlertDescription>Something worth knowing.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <CircleCheckIcon />
        <AlertTitle>Success</AlertTitle>
        <AlertDescription>Something finished as expected.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>Something needs attention soon.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Destructive</AlertTitle>
        <AlertDescription>Something failed and needs action.</AlertDescription>
      </Alert>
    </div>
  );
}
```

#### With an action

`AlertAction` takes a column of its own on the right, so the title and description wrap before it
instead of running underneath. Its box is one title line tall, which lines a small button or an
icon button up with the first line of text. Use it for the one thing that resolves the notice, as a
`secondary` small `Button`: the alert has no fill, so the quiet filled button reads as an action
without competing with the page's `default` one.

Demo `examples/catalog/src/demos/alert/action.tsx`:

```tsx
import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from "@robomous/ui-core";
import { TriangleAlertIcon } from "@robomous/ui-core/icons";

/** `AlertAction` takes a column of its own on the right; the text wraps before it, and a small button lines up with the title. */
export default function Action() {
  return (
    <Alert variant="warning" className="w-full max-w-md">
      <TriangleAlertIcon />
      <AlertTitle>Connection lost</AlertTitle>
      <AlertDescription>We could not reach the server.</AlertDescription>
      <AlertAction>
        <Button variant="secondary" size="sm">
          Retry
        </Button>
      </AlertAction>
    </Alert>
  );
}
```

#### Dismissible

An `Alert` does not manage its own visibility. For a notice the reader can put away, hold the state
yourself and put a ghost icon button in `AlertAction`. Reserve this for information; a warning that
still applies should stay on the page.

Dismissing unmounts the button that was pressed, and focus falls back to the page. Move it
somewhere meaningful once the alert is gone, as the demo does: to the control that takes the
alert's place, or to the next item the reader was working on.

Demo `examples/catalog/src/demos/alert/dismissible.tsx`:

```tsx
import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from "@robomous/ui-core";
import { InfoIcon, XIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

/**
 * A notice the reader can put away: the close button lives in `AlertAction`, the state in your
 * component. The button that was pressed unmounts with the alert, so focus is moved to the one
 * that takes its place instead of falling back to the page.
 */
export default function Dismissible() {
  const [open, setOpen] = useState(true);
  const moved = useRef(false);
  const dismiss = useRef<HTMLButtonElement>(null);
  const restore = useRef<HTMLButtonElement>(null);

  // Only after the reader has pressed something: the demo must not take focus on load.
  useEffect(() => {
    if (!moved.current) return;
    (open ? dismiss : restore).current?.focus();
  }, [open]);

  return (
    <div className="flex min-h-20 w-full max-w-md flex-col items-center justify-center">
      {open ? (
        <Alert variant="info">
          <InfoIcon />
          <AlertTitle>New feature</AlertTitle>
          <AlertDescription>You can now pin items to the top of the list.</AlertDescription>
          <AlertAction>
            <Button
              ref={dismiss}
              variant="ghost"
              size="icon-xs"
              aria-label="Dismiss"
              onClick={() => {
                moved.current = true;
                setOpen(false);
              }}
            >
              <XIcon />
            </Button>
          </AlertAction>
        </Alert>
      ) : (
        <Button
          ref={restore}
          variant="outline"
          size="sm"
          onClick={() => {
            moved.current = true;
            setOpen(true);
          }}
        >
          Show notice again
        </Button>
      )}
    </div>
  );
}
```

#### Parts are optional

A title alone is enough for a one-line fact, and a description alone reads as a plain note. Without
an icon the content simply takes the full width.

Demo `examples/catalog/src/demos/alert/title-only.tsx`:

```tsx
import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import { CircleCheckIcon } from "@robomous/ui-core/icons";

/** Not every part is required: a title alone for a one-line fact, a description alone for plain prose. */
export default function TitleOnly() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Alert variant="success">
        <CircleCheckIcon />
        <AlertTitle>Changes saved</AlertTitle>
      </Alert>
      <Alert>
        <AlertDescription>A description alone reads as a plain note.</AlertDescription>
      </Alert>
    </div>
  );
}
```

#### Longer descriptions

The description takes paragraphs and links. Paragraphs get spacing between them and links are
underlined, so a notice can point to the next step without extra markup.

Demo `examples/catalog/src/demos/alert/details.tsx`:

```tsx
import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import { InfoIcon } from "@robomous/ui-core/icons";

/** A description can hold paragraphs and links; the alert spaces the paragraphs and underlines the links. */
export default function Details() {
  return (
    <Alert variant="info" className="w-full max-w-md">
      <InfoIcon />
      <AlertTitle>Your plan changes soon</AlertTitle>
      <AlertDescription>
        <p>The new pricing applies from the next billing cycle.</p>
        <p>
          Review what changes before then. <a href="#plans">Compare plans</a>
        </p>
      </AlertDescription>
    </Alert>
  );
}
```

### Guidelines

**Do**

- Lead with a title that states the condition, and use the description for cause and next step.
- Match the variant to the severity: `warning` for what needs attention, `destructive` for what failed.
- Put the one resolving action in `AlertAction` instead of burying it in the description, as a `secondary` `Button`.
- Place an alert next to the content it concerns, not at the top of an unrelated page.

**Don't**

- Don't use an alert for a result of something the reader just did; that is a toast.
- Don't stack several alerts on one view; merge them or keep the most severe.
- Don't rely on colour alone. The title must say what is wrong.
- Don't use `destructive` for a field-level problem; use the field's `FieldError`.
- Don't make an alert's action `default`, the page's one high-emphasis button, or `outline`, which draws a box inside the alert's own hairline.

### Accessibility

The root is a plain `div` with a role chosen from the variant: `alert` for `default`, `warning` and
`destructive`, `status` for `info` and `success`. There is no live-region prop and nothing to wire
up. Keep an icon decorative; the title already carries the meaning. An `AlertAction` button is a
normal button in the tab order, so an icon-only one needs an `aria-label`.

## Related

- [Error](error.md): An operation's error, one sentence in the destructive ink behind an alert icon, with an optional label and follow-up link. Exported as `ErrorMessage`.
- [Toast](toast.md): A short message about something the reader just did, shown for a moment. `Toaster` follows the `dark` class on `<html>`, and typed toasts carry their status in the icon alone.
- [Badge](badge.md): A small status or count marker with eleven variants. The status ones read as a soft surface plus ink, never a stroke; `count` takes the colour of the control it ends.
- [Empty](empty.md): The panel that says what is missing and what to do about it, in place of a blank list.
