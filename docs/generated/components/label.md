# Label

> Names the control it pairs with through `htmlFor`/`id`, and dims when that control is disabled, through `peer-disabled` or a `group`.

```tsx
import { Label } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Label
- **Source:** `src/components/label.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A form control needs a visible name, tied to it with `htmlFor` and `id`.

## When not to use

For a label with a description and an error, or a legend over a group of controls, use Field.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Label` | `label` | — |

## API

### Label

Accepts everything `React.ComponentProps<typeof LabelPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `radix-ui/Label`
- **`asChild`:** `Label`

## Guide

Demo `examples/catalog/src/demos/label/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Label,
} from "@robomous/ui-core";

const team = [
  { name: "Mei Tanaka", initials: "MT", slug: "mei-tanaka" },
  { name: "Daniel Okafor", initials: "DO", slug: "daniel-okafor" },
  { name: "Sofia Brennan", initials: "SB", slug: "sofia-brennan" },
];

/** An invite form where every control is named: a required field, an optional one with its hint, and a checkbox the label wraps. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Invite a teammate</CardTitle>
        <CardDescription>They join Monterrey DC-2 as soon as they accept.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <AvatarGroup>
            {team.map((person) => (
              <Avatar key={person.name} size="sm">
                <AvatarImage src={`/assets/people/${person.slug}.svg`} alt={person.name} />
                <AvatarFallback>{person.initials}</AvatarFallback>
              </Avatar>
            ))}
            <AvatarGroupCount>+9</AvatarGroupCount>
          </AvatarGroup>
          <span className="text-muted-foreground">12 people already on this site</span>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-ov-email">
            Work email
            <span aria-hidden className="text-destructive">
              *
            </span>
          </Label>
          <Input id="lb-ov-email" type="email" placeholder="lucas.moreau@robomous.ai" required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-ov-title">
            Job title
            <span className="font-normal text-muted-foreground">Optional</span>
          </Label>
          <Input id="lb-ov-title" placeholder="Robotics engineer" />
        </div>
        <Label>
          <Checkbox defaultChecked />
          Give access to pallet-detection
        </Label>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Send invite</Button>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import { Input, Label } from "@robomous/ui-core";

export function DatasetName() {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="dataset-name">Dataset name</Label>
      <Input id="dataset-name" placeholder="retail-shelves-q3" />
    </div>
  );
}
```

> **Note: Inside a Field, use FieldLabel**
>
> `FieldLabel` is a `Label` that also reacts to a disabled `Field` and to checked choice cards. Reach
> for the bare `Label` when there is no `Field` around: next to a checkbox, a radio or a lone input.

### Composition

```text
Label
└─ text, plus any inline marker or hint   optional
```

### Examples

#### Paired with a control

`htmlFor` must equal the control's `id`. Clicking the label then focuses the input, and assistive
technology announces the label as its name. A placeholder is not a substitute: it disappears as
soon as the reader types.

Demo `examples/catalog/src/demos/label/default.tsx`:

```tsx
import { Button, Input, Label } from "@robomous/ui-core";

/** `htmlFor` matches the control's `id`: clicking the label focuses the input, and a screen reader announces the name. */
export default function Default() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="lb-robot">Robot ID</Label>
        <div className="flex gap-2">
          <Input id="lb-robot" placeholder="rb-12" autoComplete="off" className="font-mono" />
          <Button variant="outline">Pair robot</Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="lb-site">Site</Label>
        <Input id="lb-site" placeholder="Guadalajara DC-1" />
      </div>
    </div>
  );
}
```

#### Required and optional

A label is a flex row with a gap, so a marker is just another child. Mark the exception: an `*` on
required fields when most are optional, a muted "Optional" when most are required. Hide the
asterisk from screen readers with `aria-hidden`, and let `required` on the control say it instead.
Pick one convention per form and keep it: the two columns below are the two honest options.

Demo `examples/catalog/src/demos/label/required.tsx`:

```tsx
import { Input, Label } from "@robomous/ui-core";

/** The label is a flex row with a gap, so a marker or a hint is one more child. Mark the exception: `*` when most fields are optional, muted text when most are required. */
export default function Required() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-4 rounded-lg border p-4">
        <p className="font-medium text-muted-foreground">Mostly optional: mark required</p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-model">
            Model name
            <span aria-hidden className="text-destructive">
              *
            </span>
          </Label>
          <Input id="lb-req-model" placeholder="detector-v3.2" required className="font-mono" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-note">Release note</Label>
          <Input id="lb-req-note" placeholder="Retrained on Q3 shelves" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-owner">Owner</Label>
          <Input id="lb-req-owner" placeholder="Daniel Okafor" />
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-lg border p-4">
        <p className="font-medium text-muted-foreground">Mostly required: mark optional</p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-site">Site</Label>
          <Input id="lb-req-site" placeholder="Monterrey DC-2" required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-shift">Shift lead</Label>
          <Input id="lb-req-shift" placeholder="María López" required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-contact">
            On-call phone
            <span className="font-normal text-muted-foreground">Optional</span>
          </Label>
          <Input id="lb-req-contact" type="tel" placeholder="+52 81 5550 0142" />
        </div>
      </div>
    </div>
  );
}
```

#### Wrapping the control

A label can contain its control instead of pointing at it. There is no `id` to invent or keep in
step, and the whole block, text and control, is the click target. That is the natural shape for a
checkbox. Override the row layout with `flex-col items-start` when the control should sit below the
text.

Demo `examples/catalog/src/demos/label/wrapping.tsx`:

```tsx
import { Card, CardContent, Checkbox, Input, Label, Separator } from "@robomous/ui-core";

/** A label can also wrap its control: no `id` or `htmlFor` to keep in step, and the whole block is the click target. */
export default function Wrapping() {
  return (
    <Card className="w-full max-w-sm">
      <CardContent className="flex flex-col gap-4">
        <Label className="flex-col items-start gap-2">
          Capture rate (fps)
          <Input type="number" defaultValue={30} min={1} max={120} className="tabular-nums" />
        </Label>
        <Separator />
        <div className="flex flex-col gap-3">
          <Label>
            <Checkbox defaultChecked />
            Alert when a robot goes offline
          </Label>
          <Label>
            <Checkbox defaultChecked />
            Alert when a training run fails
          </Label>
          <Label>
            <Checkbox />
            Weekly fleet summary by email
          </Label>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### Disabled through a sibling

The label carries `peer-disabled` styles, so it dims when a sibling marked `peer` is disabled. CSS
only looks forward, so the control has to come first in the markup; `flex-col-reverse` puts the
label back on top visually. The enabled field above it shows what the label looks like otherwise.

Demo `examples/catalog/src/demos/label/disabled-peer.tsx`:

```tsx
import { Input, Label } from "@robomous/ui-core";

/** The control carries `peer` and comes first in the DOM, so its label dims with it; `flex-col-reverse` puts each label back on top. */
export default function DisabledPeer() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="flex flex-col-reverse gap-2">
        <Input id="lb-hostname" defaultValue="rb-12.mty-dc2" className="peer font-mono" />
        <Label htmlFor="lb-hostname">Hostname</Label>
      </div>
      <div className="flex flex-col-reverse gap-2">
        <Input id="lb-firmware" defaultValue="v2.14.1" disabled className="peer font-mono" />
        <Label htmlFor="lb-firmware">Firmware version</Label>
      </div>
    </div>
  );
}
```

#### Disabled through a group

When the label comes first, put `group` and `data-disabled="true"` on the shared parent. The label
dims from there, and the order of the markup stays the natural one. The group without
`data-disabled` stays at full strength.

Demo `examples/catalog/src/demos/label/disabled-group.tsx`:

```tsx
import { Input, Label } from "@robomous/ui-core";

/** When the label comes first, put `group` and `data-disabled="true"` on a shared parent and the label dims from there. */
export default function DisabledGroup() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="group flex flex-col gap-2">
        <Label htmlFor="lb-name">Display name</Label>
        <Input id="lb-name" defaultValue="Atlas" />
      </div>
      <div className="group flex flex-col gap-2" data-disabled="true">
        <Label htmlFor="lb-serial">Serial number</Label>
        <Input id="lb-serial" defaultValue="RB-07-2209-4417" disabled className="font-mono" />
      </div>
    </div>
  );
}
```

### Guidelines

**Do**

- Give every form control a visible label, and match `htmlFor` to its `id`.
- Keep labels short and in sentence case: "Dataset name", not "Please enter the dataset name".
- Mark only the exception, whether that is required or optional fields.
- Dim the label together with a disabled control so the pair reads as one unit.

**Don't**

- Don't use a placeholder in place of a label.
- Don't put a heading or a paragraph in a `Label`; it names one control.
- Don't repeat an `id` on a page; `htmlFor` would point at the first one.
- Don't make the label look clickable when it has no control to focus.

### Accessibility

Radix renders a native `<label>`, so the browser associates it with its control, and a click on it
activates the control. It also stops a double click on the text from selecting it. A label is not
focusable itself, so it has no keyboard interaction of its own.

## Related

- [Field](field.md): Gives a control its structure (label, description, error and layout) while the accessible wiring stays with the call site that knows the ids.
- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [Checkbox](checkbox.md): A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
