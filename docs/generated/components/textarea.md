# Textarea

> A native multi-line text control that grows with what is typed through `field-sizing-content`, instead of scrolling inside a fixed height.

```tsx
import { Textarea } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** native HTML
- **Source:** `src/components/textarea.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader writes free text that can run past one line, such as notes, a reason or a description.

## When not to use

For a single-line value, use Input. For a text area with actions inside its border, use InputGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Textarea` | `textarea` | — |

## API

### Textarea

Accepts everything `React.ComponentProps<"textarea">` does, plus:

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

Demo `examples/catalog/src/demos/textarea/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldDescription,
  FieldLabel,
  Textarea,
} from "@robomous/ui-core";

/** A free-text note on a record: labelled, with the audience stated underneath and the actions in the footer. */
export default function Overview() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src="/assets/people/daniel-okafor.svg" alt="Daniel Okafor" />
          <AvatarFallback>DO</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <CardTitle>run-0419</CardTitle>
          <CardDescription className="tabular-nums">
            detector-v3.2 · 38 epochs · mAP 0.71
          </CardDescription>
        </div>
        <Badge variant="success">Completed</Badge>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="ta-ov-notes">Run notes</FieldLabel>
          <Textarea
            id="ta-ov-notes"
            defaultValue="Learning rate dropped to 1e-4 after epoch 20. Validation loss plateaued at epoch 31, so the best checkpoint is from epoch 29."
            aria-describedby="ta-ov-hint"
          />
          <FieldDescription id="ta-ov-hint">
            Visible to everyone on the team. Last edited Oct 28, 14:32.
          </FieldDescription>
        </Field>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Discard</Button>
        <Button>Save notes</Button>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import { Field, FieldLabel, Textarea } from "@robomous/ui-core";

export function BatchNotes() {
  return (
    <Field>
      <FieldLabel htmlFor="batch-notes">Batch notes</FieldLabel>
      <Textarea id="batch-notes" placeholder="Anything annotators should know?" />
    </Field>
  );
}
```

> **Note: No rows, no resize handle**
>
> The height comes from the content, down to a `min-h-16` floor, so a `rows` prop is rarely needed.
> `field-sizing-content` is a recent CSS feature; in a browser without it the box falls back to a
> fixed height and scrolls.

### Composition

```text
Textarea
```

### Examples

#### Empty

Empty, it is a two-line box with a placeholder that says what belongs inside. Always pair it with a
visible label; the placeholder is a hint for the first keystroke, not the field's name. The action
beside it stays off until there is text.

Demo `examples/catalog/src/demos/textarea/default.tsx`:

```tsx
import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Field,
  FieldLabel,
  Textarea,
} from "@robomous/ui-core";

/** Empty, it is a `min-h-16` box with a placeholder that says what belongs inside; the action stays off until there is something to send. */
export default function Default() {
  const [notes, setNotes] = useState("");

  return (
    <div className="flex w-full max-w-sm items-start gap-3">
      <Avatar>
        <AvatarImage src="/assets/people/sofia-brennan.svg" alt="Sofia Brennan" />
        <AvatarFallback>SB</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="ta-notes">Note for batch-0412</FieldLabel>
          <Textarea
            id="ta-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Anything annotators should know about this batch?"
          />
        </Field>
        <Button disabled={notes.trim() === ""} className="self-end">
          Add note
        </Button>
      </div>
    </div>
  );
}
```

#### Grows with content

The box grows as lines are added instead of scrolling inside a fixed height, and there is no resize
handle to drag. The reader always sees everything they wrote, and the page decides how much
room it can give.

Demo `examples/catalog/src/demos/textarea/grows-with-content.tsx`:

```tsx
import { useState } from "react";
import { Field, FieldDescription, FieldLabel, Textarea } from "@robomous/ui-core";

/** `field-sizing-content` grows the box with what is typed, instead of scrolling inside a fixed height. */
export default function GrowsWithContent() {
  const [value, setValue] = useState(
    "rb-07 Atlas stopped in aisle 14 at 09:14.\nLidar lens was dusty; cleaned and recalibrated.\nBack on the mission queue at 09:40.",
  );
  const lines = value.split("\n").length;

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="ta-log">Maintenance log</FieldLabel>
      <Textarea
        id="ta-log"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-describedby="ta-log-hint"
      />
      <FieldDescription id="ta-log-hint" className="flex justify-between gap-2">
        <span>Add lines and the box grows with them.</span>
        <span className="tabular-nums">
          {lines} {lines === 1 ? "line" : "lines"}
        </span>
      </FieldDescription>
    </Field>
  );
}
```

#### Taller minimum

The `min-h-16` floor is a default, not a rule. Raise it with `className` when the answer is
expected to be a paragraph, so the field looks like it invites one. The two boxes below are the
same component at both floors.

Demo `examples/catalog/src/demos/textarea/min-height.tsx`:

```tsx
import { Field, FieldDescription, FieldLabel, Textarea } from "@robomous/ui-core";

/** The `min-h-16` floor is a default: raise it with `className` when the answer is expected to be a paragraph. */
export default function MinHeight() {
  return (
    <div className="grid w-full max-w-xl items-start gap-4 sm:grid-cols-2">
      <div className="rounded-lg border p-4">
        <Field>
          <FieldLabel htmlFor="ta-short">Handover note</FieldLabel>
          <Textarea
            id="ta-short"
            placeholder="What should the next shift know?"
            aria-describedby="ta-short-hint"
          />
          <FieldDescription id="ta-short-hint" className="font-mono">
            min-h-16 (default)
          </FieldDescription>
        </Field>
      </div>
      <div className="rounded-lg border p-4">
        <Field>
          <FieldLabel htmlFor="ta-incident">Incident description</FieldLabel>
          <Textarea
            id="ta-incident"
            className="min-h-32"
            placeholder="What happened, where, and what the robot was doing at the time."
            aria-describedby="ta-incident-hint"
          />
          <FieldDescription id="ta-incident-hint" className="font-mono">
            min-h-32
          </FieldDescription>
        </Field>
      </div>
    </div>
  );
}
```

#### Character count

For a limit, set `maxLength` on the control and show the count beside the description. Use
`tabular-nums` so the number doesn't jitter while it changes. The browser stops input at the limit,
so there is no error state to design. The count turns to the warning colour for the last twenty
characters.

Demo `examples/catalog/src/demos/textarea/character-count.tsx`:

```tsx
import { useState } from "react";
import { Field, FieldDescription, FieldLabel, Textarea } from "@robomous/ui-core";

const LIMIT = 280;

/** A limit is `maxLength` on the control plus a live count beside the hint, so the reader sees it coming. */
export default function CharacterCount() {
  const [value, setValue] = useState(
    "Retrained on the Q3 shelf set with 4,100 new damaged-box frames. Fewer false positives on reflective packaging, and recall on forklift is up two points. Pallet edge cases still need work.",
  );
  const nearLimit = LIMIT - value.length <= 20;

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="ta-summary">Release summary</FieldLabel>
      <Textarea
        id="ta-summary"
        value={value}
        maxLength={LIMIT}
        onChange={(event) => setValue(event.target.value)}
        placeholder="What changed in this version?"
        aria-describedby="ta-summary-hint"
      />
      <FieldDescription id="ta-summary-hint" className="flex justify-between gap-2">
        <span>Shown on the model card.</span>
        <span className={nearLimit ? "text-warning tabular-nums" : "tabular-nums"}>
          {value.length}/{LIMIT}
        </span>
      </FieldDescription>
    </Field>
  );
}
```

#### Invalid

`aria-invalid` switches on the destructive border and ring, the same attribute a screen reader
reads. Here the rule is a minimum length: the error appears while the text is too short and clears
the moment it isn't, which also enables the action that was blocked.

Demo `examples/catalog/src/demos/textarea/invalid.tsx`:

```tsx
import { useState } from "react";
import { Button, Field, FieldError, FieldLabel, Textarea } from "@robomous/ui-core";

/** `aria-invalid` styles the invalid state; the error is tied to the control and clears once the rule is met. */
export default function Invalid() {
  const [reason, setReason] = useState("Need export.");
  const invalid = reason.trim().length < 20;

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field data-invalid={invalid}>
        <FieldLabel htmlFor="ta-reason">Why do you need forklift-night?</FieldLabel>
        <Textarea
          id="ta-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          aria-invalid={invalid}
          aria-describedby={invalid ? "ta-reason-error" : undefined}
        />
        {invalid && (
          <FieldError id="ta-reason-error">
            Add at least 20 characters so reviewers have context.
          </FieldError>
        )}
      </Field>
      <Button disabled={invalid} className="self-end">
        Request access
      </Button>
    </div>
  );
}
```

#### Disabled

Disabled keeps the arrow cursor and drops to half opacity: nothing will respond to focus or a
keystroke. For text the reader should still select and copy, use `readOnly` instead.

Demo `examples/catalog/src/demos/textarea/disabled.tsx`:

```tsx
import { Badge, Field, FieldDescription, FieldLabel, Textarea } from "@robomous/ui-core";

/** Disabled keeps the arrow cursor; nothing will respond to focus or input. */
export default function Disabled() {
  return (
    <Field data-disabled className="w-full max-w-sm">
      <FieldLabel htmlFor="ta-release" className="w-full justify-between">
        Release notes
        <Badge variant="secondary">In production</Badge>
      </FieldLabel>
      <Textarea
        id="ta-release"
        defaultValue="Promoted to production on Oct 12, 09:20. Serving 6 sites from detector-v3.2."
        disabled
        aria-describedby="ta-release-hint"
      />
      <FieldDescription id="ta-release-hint">
        Notes are locked once a version is live. Publish a new version to change them.
      </FieldDescription>
    </Field>
  );
}
```

### Guidelines

**Do**

- Use it for free text that can run past one line: notes, reasons, descriptions.
- Say in the description who will read the text.
- Raise `min-h-*` when the expected answer is a paragraph.
- Show a live count whenever you set `maxLength`.

**Don't**

- Don't use a Textarea for a single value; use `Input`.
- Don't give it a fixed `h-*` and a scrollbar; let it grow.
- Don't rely on the placeholder as the label.
- Don't block pasting or truncate text silently at the limit.

### Accessibility

A native `<textarea>`, so it is exposed as a multi-line text box, with its value, selection and
form behaviour from the platform. Name it with a `Label` and point `aria-describedby` at its
description or error.

| Key | Action |
| --- | --- |
| Enter | Inserts a new line; it does not submit the form. |
| Tab | Moves focus out of the field, instead of inserting a tab character. |
| Shift+Tab | Moves focus to the previous control. |

## Related

- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
- [Field](field.md): Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.
