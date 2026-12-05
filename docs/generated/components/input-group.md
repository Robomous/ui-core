# InputGroup

> Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** native HTML
- **Source:** `src/components/input-group.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

One field needs an icon, a unit, a shortcut or a button inside its border, and the parts should read as one control.

## When not to use

For a plain text field, use Input. For a search field, use SearchInput.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `InputGroup` | `input-group` | — |
| `InputGroupAddon` | `input-group-addon` | — |
| `InputGroupButton` | — | — |
| `InputGroupText` | — | — |
| `InputGroupInput` | `input-group-control` | — |
| `InputGroupTextarea` | `input-group-control` | — |

## API

### InputGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### InputGroupAddon

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` | `"inline-start"` | — |
| `className` | `string` | — | — |

### InputGroupButton

Accepts everything `Omit<React.ComponentProps<typeof Button>, "size">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"xs" \| "sm" \| "icon-xs" \| "icon-sm"` | `"xs"` | — |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | — |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost"` | `"ghost"` | — |
| `className` | `string` | — | — |

### InputGroupText

Accepts everything `React.ComponentProps<"span">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### InputGroupInput

Accepts everything `React.ComponentProps<"input">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### InputGroupTextarea

Accepts everything `React.ComponentProps<"textarea">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

- `InputGroupAddon` `align`: `inline-start` (default), `inline-end`, `block-start`, `block-end`
- `InputGroupButton` `size`: `xs` (default), `sm`, `icon-xs`, `icon-sm`

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`, `Input`, `Textarea`
- **`asChild`:** `InputGroupButton`

## Guide

Demo `examples/catalog/src/demos/input-group/overview.tsx`:

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@robomous/ui-core";
import { ArrowUpIcon, DatabaseIcon, PlusIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A prompt box: the textarea fills the group, a `block-start` addon names the context, and the actions sit in a `block-end` addon underneath. */
export default function Overview() {
  const [question, setQuestion] = useState("");

  return (
    <InputGroup className="w-full max-w-lg">
      <InputGroupAddon align="block-start">
        <InputGroupText>
          <DatabaseIcon />
          pallet-detection
        </InputGroupText>
      </InputGroupAddon>
      <InputGroupTextarea
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        placeholder="Which frames have a forklift near a person?"
        aria-label="Ask about this dataset"
      />
      <InputGroupAddon align="block-end">
        <InputGroupButton
          variant="outline"
          size="icon-xs"
          className="rounded-full"
          aria-label="Attach a file"
        >
          <PlusIcon />
        </InputGroupButton>
        <InputGroupText className="ml-auto">detector-v3.2</InputGroupText>
        <InputGroupButton
          variant="default"
          size="icon-xs"
          className="rounded-full"
          aria-label="Send question"
          disabled={question.trim() === ""}
        >
          <ArrowUpIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
```

### Usage

```tsx
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";

export function FrameSearch() {
  return (
    <InputGroup>
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput placeholder="Search frames by class or ID" aria-label="Search frames" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton>Search</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
```

> **Note: The border belongs to the group**
>
> Use `InputGroupInput` and `InputGroupTextarea`, not a bare `Input`: they drop their own border
> and ring, so the group draws one border, and one focus ring when the control inside has focus.
> Clicking an addon that isn't a button focuses the `InputGroupInput` next to it.

### Composition

```text
InputGroup
├─ InputGroupAddon  align="inline-start" | "inline-end" | "block-start" | "block-end"
│  ├─ InputGroupButton
│  └─ InputGroupText
├─ InputGroupInput
└─ InputGroupTextarea
```

### Examples

#### Icon and button

An icon at `inline-start` says what the field is for; a button at `inline-end` acts on it. Inline
addons sit in the row with the input, which keeps the group's single-line height. Put the button
in a `<form>` with `type="submit"` so Enter does the same as a click.

Demo `examples/catalog/src/demos/input-group/with-addons.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** An icon at `inline-start`, the control, and a button at `inline-end`; a click on the icon refocuses the input, and Enter submits as well as the button. */
export default function WithAddons() {
  const [submitted, setSubmitted] = useState("");

  return (
    <form
      className="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get("frame-query") ?? ""));
      }}
    >
      <Field>
        <FieldLabel htmlFor="ig-frames">Find frames</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            id="ig-frames"
            name="frame-query"
            placeholder="Class or frame ID"
            aria-describedby="ig-frames-hint"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit">Search</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription id="ig-frames-hint" role="status">
          {submitted
            ? `Showing frames that match “${submitted}”.`
            : "Try forklift or frame-004812 in pallet-detection."}
        </FieldDescription>
      </Field>
    </form>
  );
}
```

#### Units and suffixes

`InputGroupText` is plain, non-interactive copy: a unit, a prefix, a currency. Putting it in an
addon, instead of in the label, lets the reader see the value and its unit in one glance. Pair
a numeric input with `tabular-nums`. The addon can sit before the value as well, as the `s3://`
prefix does.

Demo `examples/catalog/src/demos/input-group/units-text.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";
import { BatteryLowIcon } from "@robomous/ui-core/icons";

/** `InputGroupText` is plain, non-interactive copy: a unit after the value or a prefix before it, never part of what the reader types. */
export default function UnitsText() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Mission defaults</CardTitle>
        <CardDescription>Applied to rb-07 Atlas at Monterrey DC-2.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="ig-dock">Return-to-dock threshold</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <BatteryLowIcon />
              </InputGroupAddon>
              <InputGroupInput
                id="ig-dock"
                type="number"
                defaultValue={20}
                min={5}
                max={50}
                className="tabular-nums"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupText>% charge</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel htmlFor="ig-speed">Maximum speed</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="ig-speed"
                type="number"
                defaultValue={1.2}
                step={0.1}
                className="tabular-nums"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupText>m/s</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel htmlFor="ig-bucket">Archive bucket</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText>s3://</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                id="ig-bucket"
                placeholder="robomous-mty/archive"
                className="font-mono"
              />
            </InputGroup>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
```

#### Copy a value

A read-only value with its action attached is the common case for endpoints, IDs and webhooks.
Swap the icon for a check on success, and keep the `aria-label` in step so the change is
announced too.

Demo `examples/catalog/src/demos/input-group/copy.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@robomous/ui-core";
import { CheckIcon, CopyIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const endpoint = "https://api.robomous.ai/v1/detector-prod";

/** A read-only value with its action attached: the button flips to a check for a moment once the text is on the clipboard. */
export default function Copy() {
  const [copied, setCopied] = useState(false);

  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="ig-endpoint">Inference endpoint</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="ig-endpoint"
          readOnly
          value={endpoint}
          aria-describedby="ig-endpoint-hint"
          className="font-mono"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={copied ? "Copied" : "Copy endpoint"}
            onClick={async () => {
              await navigator.clipboard.writeText(endpoint);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription id="ig-endpoint-hint">
        Send a POST request with an image to get detections from detector-v3.2.
      </FieldDescription>
    </Field>
  );
}
```

#### Reveal a secret

An icon-only toggle changes the input's `type`. The label says what the button will do next
("Show API key"), because an icon alone doesn't say which state it is in.

Demo `examples/catalog/src/demos/input-group/reveal.tsx`:

```tsx
import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@robomous/ui-core";
import { EyeIcon, EyeOffIcon, KeyRoundIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A secret stays masked until asked: the toggle swaps the input's `type` and says what it will do next. */
export default function Reveal() {
  const [visible, setVisible] = useState(false);

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="ig-key">API key</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <KeyRoundIcon />
        </InputGroupAddon>
        <InputGroupInput
          id="ig-key"
          type={visible ? "text" : "password"}
          defaultValue="rk_live_9f2c41d7b8a3e605"
          autoComplete="off"
          aria-describedby="ig-key-hint"
          className="font-mono"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={visible ? "Hide API key" : "Show API key"}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription id="ig-key-hint">
        Created Oct 28, 14:32. Treat it like a password and rotate it if it leaks.
      </FieldDescription>
    </Field>
  );
}
```

#### Button sizes

`InputGroupButton` defaults to `xs`, the size that fits inside the group's own height without
enlarging it. `sm`, `icon-xs` and `icon-sm` cover the rest; the icon sizes are square and need an
`aria-label`. Each row is labelled with its `size` value.

Demo `examples/catalog/src/demos/input-group/button-sizes.tsx`:

```tsx
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@robomous/ui-core";
import { UserPlusIcon } from "@robomous/ui-core/icons";

/** Four sizes, `xs` by default: it is the one that fits inside the group's own height without enlarging it. */
export default function ButtonSizes() {
  return (
    <div className="grid w-full max-w-md grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3">
      <span className="font-mono text-muted-foreground">xs</span>
      <InputGroup>
        <InputGroupInput placeholder="hannah.kim@robomous.ai" aria-label="Invite a teammate, xs" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="xs">Invite</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">sm</span>
      <InputGroup>
        <InputGroupInput placeholder="hannah.kim@robomous.ai" aria-label="Invite a teammate, sm" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="sm">Invite</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">icon-xs</span>
      <InputGroup>
        <InputGroupInput
          placeholder="hannah.kim@robomous.ai"
          aria-label="Invite a teammate, icon-xs"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Send invite">
            <UserPlusIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span className="font-mono text-muted-foreground">icon-sm</span>
      <InputGroup>
        <InputGroupInput
          placeholder="hannah.kim@robomous.ai"
          aria-label="Invite a teammate, icon-sm"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-sm" aria-label="Send invite">
            <UserPlusIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
```

#### With a textarea

`block-start` and `block-end` addons sit above and below an `InputGroupTextarea`, as a header and
a footer for the text. The group takes its height from the textarea instead of the fixed
single-line height, as in the prompt box at the top of the page.

Demo `examples/catalog/src/demos/input-group/with-textarea.tsx`:

```tsx
import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@robomous/ui-core";

const LIMIT = 200;

/** `block-start` and `block-end` addons frame an `InputGroupTextarea`; the group grows with the text instead of around a fixed height. */
export default function WithTextarea() {
  const [reason, setReason] = useState("");

  return (
    <InputGroup className="w-full max-w-md">
      <InputGroupAddon align="block-start">
        <InputGroupText>Rejection reason</InputGroupText>
        <InputGroupText className="ml-auto">
          <Avatar size="sm">
            <AvatarImage src="/assets/people/mei-tanaka.svg" alt="" />
            <AvatarFallback>MT</AvatarFallback>
          </Avatar>
          Mei Tanaka
        </InputGroupText>
      </InputGroupAddon>
      <InputGroupTextarea
        value={reason}
        maxLength={LIMIT}
        onChange={(event) => setReason(event.target.value)}
        placeholder="What should the annotator fix? Mention the box or class."
        aria-label="Rejection reason"
      />
      <InputGroupAddon align="block-end">
        <InputGroupText className="tabular-nums">
          {reason.length}/{LIMIT}
        </InputGroupText>
        <InputGroupButton
          variant="default"
          size="sm"
          className="ml-auto"
          disabled={reason.trim() === ""}
        >
          Reject frame
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
```

### Guidelines

**Do**

- Put the icon first and the action last, as in `inline-start` then `inline-end`.
- Use `InputGroupText` for units, so the unit is not part of the value.
- Give an icon-only `InputGroupButton` an `aria-label`.
- Use `block-end` for the actions of a multi-line control.

**Don't**

- Don't put a bare `Input` inside; it would draw a second border.
- Don't stack several buttons in one inline addon; the field is left too narrow.
- Don't use the group's button as the only way to submit; Enter should work too.
- Don't rely on the icon addon alone to name the field.

### Accessibility

The group is `role="group"`, so a screen reader knows the addons and the control belong together;
name the control itself with `aria-label` or a `Label`, since the addons don't label it. Buttons in
an addon are real buttons with `type="button"`, in the normal tab order.

| Key | Action |
| --- | --- |
| Tab | Moves focus from the control to the addon buttons, in visual order. |
| Enter / Space | Activates a focused `InputGroupButton`. |

## Related

- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
- [Textarea](textarea.md): A native multi-line text control that grows with what is typed through `field-sizing-content`, instead of scrolling inside a fixed height.
- [ButtonGroup](button-group.md): Buttons, text, inputs and separators welded into one control. Every segment carries a `data-slot`, which is what rounds the first and the last of them.
