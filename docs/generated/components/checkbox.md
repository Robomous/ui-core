# Checkbox

> A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.

```tsx
import { Checkbox } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Checkbox
- **Source:** `src/components/checkbox.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader chooses any number of options, or answers yes or no, in a form that is submitted later.

## When not to use

For a setting that applies the moment it changes, use Switch. For exactly one of several options, use RadioGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Checkbox` | `checkbox`, `checkbox-box`, `checkbox-indicator` | `checked="indeterminate"` is `data-state="indeterminate"`, which shadcn's `data-checked` variant does not match, so the fill is written for "not unchecked": an indeterminate box is filled like a checked one, with a dash instead of the tick, so a partly chosen select-all never reads as fully chosen. Checked, the box fills with `selection`, and a hover over it (or over its `Field`) mixes 10% of `foreground` into the fill (darker in light, lighter in dark); an unchecked box does not change on hover. Invalid, an unchecked box takes a destructive edge and a checked one keeps its fill; both wear the destructive ring, and their focus glow turns destructive. Focus is the soft focus in the selection blue: the edge turns `selection` and `focus-ring-selection` glows outside it. A press gives the box a little (pointer and Space; none under reduced motion). The control is a 24px button with the 16px box drawn inside it, because WCAG 2.5.8 measures the element that takes the press. A negative margin gives the 4px back to the layout, so the box sits where it always did. `className` lands on the button, so it takes layout (margin, alignment); the box is drawn from the button's state. |

## API

### Checkbox

Accepts everything `React.ComponentProps<typeof CheckboxPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Checkbox`: controlled with `checked`, uncontrolled with `defaultChecked`; `onCheckedChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Checkbox`
- **`asChild`:** `Checkbox`

## Guide

Demo `examples/catalog/src/demos/checkbox/overview.tsx`:

```tsx
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@robomous/ui-core";

/** A checked and an unchecked option; each choice waits for the form to be saved. */
export default function Overview() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field orientation="horizontal">
        <Checkbox id="overview-terms" defaultChecked aria-describedby="overview-terms-hint" />
        <FieldContent>
          <FieldLabel htmlFor="overview-terms">Accept terms and conditions</FieldLabel>
          <FieldDescription id="overview-terms-hint">
            You agree to the terms of service and the privacy policy.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="overview-updates" />
        <FieldLabel htmlFor="overview-updates">Send me product updates</FieldLabel>
      </Field>
    </FieldGroup>
  );
}
```

### Usage

```tsx
import { Checkbox, Label } from "@robomous/ui-core";

export function NewsletterOption() {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id="newsletter" />
      <Label htmlFor="newsletter">Send me the newsletter</Label>
    </div>
  );
}
```

> **Note: Checkbox or Switch?**
>
> A checkbox is a choice that takes effect when the form is saved. A setting that applies the moment
> it changes is a [Switch](/components/switch).

### Composition

```text
Checkbox
```

A checkbox carries no text of its own. Pair it with a `Label` through `htmlFor`, or put it in a
`Field` next to a `FieldLabel`.

### Examples

#### With a description

Inside a horizontal `Field` with `FieldContent`, the box aligns to the first line of the label, so a
longer explanation can sit underneath without pulling the box down. Link it with
`aria-describedby`.

Demo `examples/catalog/src/demos/checkbox/with-description.tsx`:

```tsx
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@robomous/ui-core";

/** Inside a horizontal `Field`, the box aligns to the first line of a label with a description. */
export default function WithDescription() {
  return (
    <FieldGroup className="w-full max-w-sm gap-4">
      <Field orientation="horizontal">
        <Checkbox id="notify-email" defaultChecked aria-describedby="notify-email-hint" />
        <FieldContent>
          <FieldLabel htmlFor="notify-email">Email notifications</FieldLabel>
          <FieldDescription id="notify-email-hint">
            Get a message when something needs your attention, and a summary at the end of the week.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="notify-sms" aria-describedby="notify-sms-hint" />
        <FieldContent>
          <FieldLabel htmlFor="notify-sms">Text messages</FieldLabel>
          <FieldDescription id="notify-sms-hint">Only for urgent alerts.</FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}
```

#### Select all

`checked="indeterminate"` renders `aria-checked="mixed"`: a select-all over rows that are only
partly chosen. The box fills as it does when checked but draws a dash, not a tick, so a partial
selection never reads as a full one. The component does not derive the state; you compute it from
the rows.

Demo `examples/catalog/src/demos/checkbox/indeterminate.tsx`:

```tsx
import { Checkbox, Label } from "@robomous/ui-core";
import { useState } from "react";

const options = ["Option 1", "Option 2", "Option 3"];

/** A select-all reads `aria-checked="mixed"` while only some of its rows are chosen. */
export default function Indeterminate() {
  const [chosen, setChosen] = useState<string[]>([options[0]]);
  const all = chosen.length === options.length ? true : chosen.length > 0 ? "indeterminate" : false;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Checkbox
          id="select-all"
          checked={all}
          onCheckedChange={(checked) => setChosen(checked === true ? options : [])}
        />
        <Label htmlFor="select-all">Select all</Label>
      </div>
      <div className="flex flex-col gap-3 pl-6">
        {options.map((option, index) => (
          <div key={option} className="flex items-center gap-3">
            <Checkbox
              id={`select-${index}`}
              checked={chosen.includes(option)}
              onCheckedChange={(checked) =>
                setChosen((current) =>
                  checked === true ? [...current, option] : current.filter((id) => id !== option),
                )
              }
            />
            <Label htmlFor={`select-${index}`}>{option}</Label>
          </div>
        ))}
      </div>
    </div>
  );
}
```

#### Selectable cards

When each option needs a title and a sentence, wrap a `Field` in a `FieldLabel`. The whole card
becomes the hit area and tints once checked, which suits a short list of rich options.

Demo `examples/catalog/src/demos/checkbox/card-options.tsx`:

```tsx
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@robomous/ui-core";

const OPTIONS = [
  { id: "one", title: "Option 1", hint: "A short sentence about this option." },
  { id: "two", title: "Option 2", hint: "A short sentence about this option." },
  { id: "three", title: "Option 3", hint: "A short sentence about this option." },
];

/** A `Field` inside a `FieldLabel` makes the whole card the hit area; the checked card tints. */
export default function CardOptions() {
  return (
    <FieldGroup className="w-full max-w-sm">
      {OPTIONS.map((item) => (
        <FieldLabel key={item.id} htmlFor={`aug-${item.id}`}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{item.title}</FieldTitle>
              <FieldDescription>{item.hint}</FieldDescription>
            </FieldContent>
            <Checkbox id={`aug-${item.id}`} defaultChecked={item.id !== "one"} />
          </Field>
        </FieldLabel>
      ))}
    </FieldGroup>
  );
}
```

#### In a form

Give each box a `name` and a `value`. Radix adds a hidden native input inside a `<form>`, so
checked boxes post under the same name and `FormData.getAll` returns every one of them.

Demo `examples/catalog/src/demos/checkbox/in-form.tsx`:

```tsx
import { Button, Checkbox, Field, FieldGroup, FieldLabel } from "@robomous/ui-core";
import { useState } from "react";

const OPTIONS = ["Option 1", "Option 2", "Option 3"];

/** Inside a `<form>` each checked box posts its `name` and `value`, as a native checkbox does. */
export default function InForm() {
  const [submitted, setSubmitted] = useState<string[] | null>(null);

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).getAll("options") as string[]);
      }}
    >
      <FieldGroup className="gap-3">
        {OPTIONS.map((name, index) => (
          <Field key={name} orientation="horizontal">
            <Checkbox
              id={`option-${index}`}
              name="options"
              value={name}
              defaultChecked={index === 0}
            />
            <FieldLabel htmlFor={`option-${index}`}>{name}</FieldLabel>
          </Field>
        ))}
      </FieldGroup>
      <div className="flex items-center gap-3">
        <Button type="submit">Submit</Button>
        {submitted && (
          <span className="min-w-0 truncate font-mono text-muted-foreground">
            options = [{submitted.join(", ")}]
          </span>
        )}
      </div>
    </form>
  );
}
```

#### Invalid

`aria-invalid` on the checkbox paints the destructive ring; `data-invalid` on the `Field` colours
its label. The message and `aria-describedby` are yours to write, since the component knows
neither. Tick the box in the demo and the error clears.

Demo `examples/catalog/src/demos/checkbox/invalid.tsx`:

```tsx
import { Checkbox, Field, FieldContent, FieldError, FieldLabel } from "@robomous/ui-core";
import { useState } from "react";

/** `aria-invalid` paints the destructive ring; the message is the call site's, as in any Field. */
export default function Invalid() {
  const [accepted, setAccepted] = useState(false);
  const invalid = !accepted;

  return (
    <Field orientation="horizontal" data-invalid={invalid || undefined} className="max-w-sm">
      <Checkbox
        id="accept-terms"
        checked={accepted}
        onCheckedChange={(checked) => setAccepted(checked === true)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? "accept-terms-error" : undefined}
      />
      <FieldContent>
        <FieldLabel htmlFor="accept-terms">Accept terms and conditions</FieldLabel>
        {invalid && <FieldError id="accept-terms-error">You must accept to continue.</FieldError>}
      </FieldContent>
    </Field>
  );
}
```

#### Disabled

A disabled box drops to half opacity and its label dims with it. Say why the option is locked
nearby, especially for a checked one the reader cannot change.

Demo `examples/catalog/src/demos/checkbox/disabled.tsx`:

```tsx
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@robomous/ui-core";

/** Disabled, checked and unchecked; the label and description dim with the box. */
export default function Disabled() {
  return (
    <FieldGroup className="w-full max-w-sm gap-4">
      <Field orientation="horizontal" data-disabled>
        <Checkbox id="disabled-off" disabled aria-describedby="disabled-off-hint" />
        <FieldContent>
          <FieldLabel htmlFor="disabled-off">Unchecked</FieldLabel>
          <FieldDescription id="disabled-off-hint">
            This option is not available on your plan.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal" data-disabled>
        <Checkbox id="disabled-on" disabled defaultChecked aria-describedby="disabled-on-hint" />
        <FieldContent>
          <FieldLabel htmlFor="disabled-on">Checked</FieldLabel>
          <FieldDescription id="disabled-on-hint">
            Required by your organization. Ask an admin to change it.
          </FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}
```

### Guidelines

**Do**

- Label every checkbox with text the reader can click; the label toggles the box.
- Use a select-all with `checked="indeterminate"` when rows can be partly chosen.
- Phrase the label so that checked means yes: "Include unreviewed frames".
- Explain a locked option in a description, not only by disabling it.

**Don't**

- Don't use a checkbox for a setting that applies instantly; that is a `Switch`.
- Don't pick one of several exclusive options with checkboxes; use a `RadioGroup`.
- Don't write negative labels such as "Don't skip unreviewed frames".
- Don't rely on the destructive ring alone to show an error; add a message.

### Accessibility

A `button` with `role="checkbox"` and `aria-checked` (`true`, `false` or `mixed`), so the state is
announced without the visual tick. The button is 24×24, so it meets the 24px target size (WCAG
2.5.8) around the 16px box drawn inside it, and `type="button"` means it never submits a form on
its own.

Checked (or indeterminate), the box fills with the `selection` blue, which reads at least 3:1
against every surface, and the tick or dash on it 4.5:1; hovering a checked box shifts the fill.
Keyboard focus turns the box's edge blue and lights a 3px glow of it around the box: the system's
soft focus, in blue, below 3:1 against the page by the maintainer's choice (DESIGN, *Surfaces,
borders and focus*). On a checked box the glow is the only change. An invalid box keeps its red
ring (and, unchecked, a red edge), and its glow turns red on focus.

| Key | Action |
| --- | --- |
| Space | Toggles the checkbox. |
| Tab | Moves focus to the next control; a `disabled` checkbox is skipped. |

## Related

- [Switch](switch.md): A setting that applies the moment it is flipped. `role="switch"` with `aria-checked`, not a pressed button, which says something else.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
