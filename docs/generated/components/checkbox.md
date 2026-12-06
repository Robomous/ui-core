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
| `Checkbox` | `checkbox`, `checkbox-box`, `checkbox-indicator` | `checked="indeterminate"` is `data-state="indeterminate"`, which shadcn's `data-checked` variant does not match, so it is spelled as a bracket here: filled like checked, with a dash instead of the tick, so a partly chosen select-all never reads as fully chosen. The control is a 24px button with the 16px box drawn inside it, because WCAG 2.5.8 measures the element that takes the press. A negative margin gives the 4px back to the layout, so the box sits where it always did. `className` lands on the button, so it takes layout (margin, alignment); the box is drawn from the button's state. |

## API

### Checkbox

Accepts everything `React.ComponentProps<typeof CheckboxPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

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
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@robomous/ui-core";

/** An export dialog's options: each choice waits for the Export button, so each one is a checkbox. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <div className="flex items-center gap-3">
          <img
            src="/assets/frames/dock-2.svg"
            alt=""
            className="size-14 shrink-0 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-foreground/10"
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <CardTitle>Export pallet-detection</CardTitle>
            <p className="text-muted-foreground tabular-nums">18,204 frames · 41 batches</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field orientation="horizontal">
            <Checkbox
              id="export-annotations"
              defaultChecked
              aria-describedby="export-annotations-hint"
            />
            <FieldContent>
              <FieldLabel htmlFor="export-annotations">Include annotations</FieldLabel>
              <FieldDescription id="export-annotations-hint">
                Boxes and polygons, in COCO JSON.
              </FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="export-unreviewed" aria-describedby="export-unreviewed-hint" />
            <FieldContent>
              <FieldLabel htmlFor="export-unreviewed">Include unreviewed frames</FieldLabel>
              <FieldDescription id="export-unreviewed-hint">
                Adds 1,204 frames nobody has signed off yet.
              </FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="export-split" defaultChecked />
            <FieldLabel htmlFor="export-split">Split into train, val and test</FieldLabel>
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Export</Button>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import { Checkbox, Label } from "@robomous/ui-core";

export function UnreviewedOption() {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id="include-unreviewed" />
      <Label htmlFor="include-unreviewed">Include unreviewed frames in the export</Label>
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Email notifications</CardTitle>
        <CardDescription>Sent to maria.lopez@robomous.ai.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          <Field orientation="horizontal">
            <Checkbox id="notify-run" defaultChecked aria-describedby="notify-run-hint" />
            <FieldContent>
              <FieldLabel htmlFor="notify-run">Training run finishes</FieldLabel>
              <FieldDescription id="notify-run-hint">
                One message per run, with final mAP and loss.
              </FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="notify-drift" defaultChecked aria-describedby="notify-drift-hint" />
            <FieldContent>
              <FieldLabel htmlFor="notify-drift">Model drift detected</FieldLabel>
              <FieldDescription id="notify-drift-hint">
                When a deployed model's confidence drops 10% below its baseline.
              </FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="notify-digest" />
            <FieldLabel htmlFor="notify-digest">Weekly digest</FieldLabel>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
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
import { Badge, Checkbox, Label, Separator } from "@robomous/ui-core";
import { useState } from "react";

const robots = [
  { id: "rb-07", name: "Atlas", site: "Monterrey DC-2", battery: 82, online: true },
  { id: "rb-12", name: "Kestrel", site: "Guadalajara DC-1", battery: 64, online: true },
  { id: "rb-19", name: "Orca", site: "Laredo Cross-dock", battery: 11, online: false },
];

/** A select-all reads `aria-checked="mixed"` while only some of its rows are chosen. */
export default function Indeterminate() {
  const [chosen, setChosen] = useState<string[]>(["rb-07"]);
  const all = chosen.length === robots.length ? true : chosen.length > 0 ? "indeterminate" : false;

  return (
    <div className="w-full max-w-sm rounded-xl border">
      <div className="flex items-center gap-3 px-4 py-3">
        <Checkbox
          id="select-all-robots"
          checked={all}
          onCheckedChange={(checked) => setChosen(checked === true ? robots.map((r) => r.id) : [])}
        />
        <Label htmlFor="select-all-robots">All robots</Label>
        <span className="ml-auto text-muted-foreground tabular-nums">
          {chosen.length} of {robots.length} selected
        </span>
      </div>
      <Separator />
      <ul className="flex flex-col gap-1 p-2">
        {robots.map((robot) => (
          <li key={robot.id}>
            <Label
              htmlFor={robot.id}
              className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted"
            >
              <Checkbox
                id={robot.id}
                checked={chosen.includes(robot.id)}
                onCheckedChange={(checked) =>
                  setChosen((current) =>
                    checked === true
                      ? [...current, robot.id]
                      : current.filter((id) => id !== robot.id),
                  )
                }
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-medium">
                  {robot.name} <span className="font-mono text-muted-foreground">{robot.id}</span>
                </span>
                <span className="truncate font-normal text-muted-foreground">{robot.site}</span>
              </span>
              <span className="ml-auto text-muted-foreground tabular-nums">{robot.battery}%</span>
              <Badge variant={robot.online ? "success" : "quiet"}>
                {robot.online ? "Online" : "Offline"}
              </Badge>
            </Label>
          </li>
        ))}
      </ul>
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

const AUGMENTATIONS = [
  {
    id: "flip",
    title: "Horizontal flip",
    hint: "Mirrors frames. Skip it if left and right matter.",
  },
  {
    id: "mosaic",
    title: "Mosaic",
    hint: "Stitches four frames into one. Helps with small objects.",
  },
  {
    id: "glare",
    title: "Glare and exposure",
    hint: "Simulates night shifts and bright dock doors.",
  },
];

/** A `Field` inside a `FieldLabel` makes the whole card the hit area; the checked card tints. */
export default function CardOptions() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium">Augmentations for run-0419</h3>
        <span className="text-muted-foreground">Applied at train time</span>
      </div>
      <FieldGroup>
        {AUGMENTATIONS.map((item) => (
          <FieldLabel key={item.id} htmlFor={`aug-${item.id}`}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{item.title}</FieldTitle>
                <FieldDescription>{item.hint}</FieldDescription>
              </FieldContent>
              <Checkbox id={`aug-${item.id}`} defaultChecked={item.id !== "flip"} />
            </Field>
          </FieldLabel>
        ))}
      </FieldGroup>
    </div>
  );
}
```

#### In a form

Give each box a `name` and a `value`. Radix adds a hidden native input inside a `<form>`, so
checked boxes post under the same name and `FormData.getAll` returns every one of them.

Demo `examples/catalog/src/demos/checkbox/in-form.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
} from "@robomous/ui-core";
import { useState } from "react";

const CLASSES = ["pallet", "forklift", "person", "box", "damaged-box"];

/** Inside a `<form>` each checked box posts its `name` and `value`, as a native checkbox does. */
export default function InForm() {
  const [submitted, setSubmitted] = useState<string[] | null>(null);

  return (
    <Card className="w-full max-w-sm">
      <form
        className="contents"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(new FormData(event.currentTarget).getAll("classes") as string[]);
        }}
      >
        <CardHeader>
          <CardTitle>Classes to detect</CardTitle>
          <CardDescription>detector-v3.2 only reports the ones you tick.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-2 gap-3">
            {CLASSES.map((name) => (
              <Field key={name} orientation="horizontal">
                <Checkbox
                  id={`class-${name}`}
                  name="classes"
                  value={name}
                  defaultChecked={name === "pallet" || name === "forklift"}
                />
                <FieldLabel htmlFor={`class-${name}`}>{name}</FieldLabel>
              </Field>
            ))}
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">Save classes</Button>
          {submitted && (
            <span className="min-w-0 truncate font-mono text-muted-foreground">
              classes = [{submitted.join(", ")}]
            </span>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
```

#### Invalid

`aria-invalid` on the checkbox paints the destructive ring; `data-invalid` on the `Field` colours
its label. The message and `aria-describedby` are yours to write, since the component knows
neither. Tick the box in the demo and the error clears.

Demo `examples/catalog/src/demos/checkbox/invalid.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@robomous/ui-core";
import { useState } from "react";

/** `aria-invalid` paints the destructive ring; the message is the call site's, as in any Field. */
export default function Invalid() {
  const [consent, setConsent] = useState(false);
  const [attempted, setAttempted] = useState(true);
  const invalid = attempted && !consent;

  return (
    <Card className="w-full max-w-sm">
      <form
        className="contents"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setAttempted(true);
        }}
      >
        <CardHeader>
          <CardTitle>Upload 248 images</CardTitle>
          <CardDescription>They will join pallet-detection, batch 42.</CardDescription>
        </CardHeader>
        <CardContent>
          <Field orientation="horizontal" data-invalid={invalid || undefined}>
            <Checkbox
              id="consent"
              checked={consent}
              onCheckedChange={(checked) => setConsent(checked === true)}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? "consent-error" : undefined}
            />
            <FieldContent>
              <FieldLabel htmlFor="consent">I have the rights to upload these images</FieldLabel>
              {invalid && (
                <FieldError id="consent-error">Confirm this before uploading.</FieldError>
              )}
            </FieldContent>
          </Field>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit">Upload</Button>
        </CardFooter>
      </form>
    </Card>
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
    <FieldGroup className="w-full max-w-sm gap-4 rounded-xl border p-5">
      <Field orientation="horizontal" data-disabled>
        <Checkbox id="record-audio" disabled aria-describedby="record-audio-hint" />
        <FieldContent>
          <FieldLabel htmlFor="record-audio">Record audio on this stream</FieldLabel>
          <FieldDescription id="record-audio-hint">
            Not available on cam-b07 (Dock A): it has no microphone.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal" data-disabled>
        <Checkbox
          id="motion-detection"
          disabled
          defaultChecked
          aria-describedby="motion-detection-hint"
        />
        <FieldContent>
          <FieldLabel htmlFor="motion-detection">Motion detection</FieldLabel>
          <FieldDescription id="motion-detection-hint">
            Required by site policy at Monterrey DC-2. Ask an admin to change it.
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

| Key | Action |
| --- | --- |
| Space | Toggles the checkbox. |
| Tab | Moves focus to the next control; a `disabled` checkbox is skipped. |

## Related

- [Switch](switch.md): A setting that applies the moment it is flipped. `role="switch"` with `aria-checked`, not a pressed button, which says something else.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
- [Toggle](toggle.md): A single pressable button whose state lives in `aria-pressed`, not in a changing label. Two variants, three sizes.
