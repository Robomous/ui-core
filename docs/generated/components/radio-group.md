# RadioGroup

> One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.

```tsx
import { RadioGroup, RadioGroupItem } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix RadioGroup
- **Source:** `src/components/radio-group.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader picks exactly one of a few options and should see all of them at once.

## When not to use

For more than about six options, use Select. For picking several, use Checkbox.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `RadioGroup` | `radio-group` | — |
| `RadioGroupItem` | `radio-group-item`, `radio-group-circle`, `radio-group-indicator` | The control is a 24px button with the 16px circle drawn inside it, because WCAG 2.5.8 measures the element that takes the press. A negative margin gives the 4px back to the layout, so the circle sits where it always did. `className` lands on the button, so it takes layout (margin, alignment); the circle is drawn from the button's state. |

## API

### RadioGroup

Accepts everything `React.ComponentProps<typeof RadioGroupPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### RadioGroupItem

Accepts everything `React.ComponentProps<typeof RadioGroupPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `RadioGroup`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/RadioGroup`
- **`asChild`:** `RadioGroup`, `RadioGroupItem`

## Guide

Demo `examples/catalog/src/demos/radio-group/overview.tsx`:

```tsx
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Label,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";
import { useState } from "react";

const formats = [
  { value: "coco", label: "COCO", hint: "JSON, one file · 38 MB" },
  { value: "yolo", label: "YOLO", hint: "TXT per image · 41 MB" },
  { value: "voc", label: "Pascal VOC", hint: "XML per image · 112 MB" },
];

/** One choice out of a few, each with its hint; the action below always says what the selection will do. */
export default function Overview() {
  const [format, setFormat] = useState("coco");
  const selected = formats.find((f) => f.value === format);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Export annotations</CardTitle>
        <CardDescription className="tabular-nums">
          pallet-detection · 18,204 frames · 41 batches
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup value={format} onValueChange={setFormat} aria-label="Export format">
          {formats.map((f) => (
            <div key={f.value} className="flex items-center gap-2">
              <RadioGroupItem value={f.value} id={`rg-ov-${f.value}`} />
              <Label htmlFor={`rg-ov-${f.value}`}>{f.label}</Label>
              <span className="ml-auto text-muted-foreground tabular-nums">{f.hint}</span>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>Export as {selected?.label}</Button>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";
import { useState } from "react";

export function ExportFormat() {
  const [format, setFormat] = useState("coco");

  return (
    <RadioGroup value={format} onValueChange={setFormat} aria-label="Export format">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="coco" id="format-coco" />
        <Label htmlFor="format-coco">COCO</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="yolo" id="format-yolo" />
        <Label htmlFor="format-yolo">YOLO</Label>
      </div>
    </RadioGroup>
  );
}
```

> **Note: The item has no text**
>
> `RadioGroupItem` is only the circle. Pair each one with a `Label` through `htmlFor` and `id`, and
> name the group itself with `aria-label` or a `FieldLegend`. The group is a grid with a gap, so
> change its layout through `className`.

### Composition

```text
RadioGroup                 role="radiogroup", one tab stop
└─ RadioGroupItem          value, id, disabled, aria-invalid
```

### Examples

#### Options with descriptions

When an option needs a sentence of explanation, wrap each in a horizontal `Field`, and put the
label and description in a `FieldContent` beside the item. A `FieldSet` and `FieldLegend` name the
whole question, and `aria-describedby` ties each description to its item.

Demo `examples/catalog/src/demos/radio-group/default.tsx`:

```tsx
import {
  Card,
  CardContent,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";

/** When each option needs an explanation, give it a `FieldDescription` and tie it to the item with `aria-describedby`; the `FieldSet` legend names the whole question. */
export default function Default() {
  return (
    <Card className="w-full max-w-sm">
      <CardContent>
        <FieldSet>
          <FieldLegend variant="label">When rb-07 Atlas is low on battery</FieldLegend>
          <RadioGroup defaultValue="dock">
            <Field orientation="horizontal">
              <RadioGroupItem value="dock" id="low-dock" aria-describedby="low-dock-hint" />
              <FieldContent>
                <FieldLabel htmlFor="low-dock">Return to the nearest dock</FieldLabel>
                <FieldDescription id="low-dock-hint">
                  Recommended. The mission resumes after charging.
                </FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="finish" id="low-finish" aria-describedby="low-finish-hint" />
              <FieldContent>
                <FieldLabel htmlFor="low-finish">Finish the current mission</FieldLabel>
                <FieldDescription id="low-finish-hint">
                  Docks only below 5% charge.
                </FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="stop" id="low-stop" aria-describedby="low-stop-hint" />
              <FieldContent>
                <FieldLabel htmlFor="low-stop">Stop in place</FieldLabel>
                <FieldDescription id="low-stop-hint">
                  An operator has to move the robot.
                </FieldDescription>
              </FieldContent>
            </Field>
          </RadioGroup>
        </FieldSet>
      </CardContent>
    </Card>
  );
}
```

#### Selectable cards

A `FieldLabel` wrapped around a whole `Field` turns the option into a card: it takes a border,
a hover state, a focus ring and a tint when it is checked. Use it for a few big, weighty choices,
like where the model runs, not for a long list. A `Badge` in the title can mark the default.

Demo `examples/catalog/src/demos/radio-group/cards.tsx`:

```tsx
import {
  Badge,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";
import { CloudIcon, CpuIcon, WorkflowIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const targets = [
  {
    value: "cloud",
    title: "Cloud GPU",
    description: "Autoscaled, around 40 ms per frame.",
    icon: CloudIcon,
    badge: "Recommended",
  },
  {
    value: "edge",
    title: "Edge device",
    description: "Runs on the robot, no network needed.",
    icon: CpuIcon,
  },
  {
    value: "hybrid",
    title: "Hybrid",
    description: "Edge first, falls back to the cloud.",
    icon: WorkflowIcon,
  },
];

/** A `FieldLabel` that wraps the whole `Field` becomes the card: it takes the border, the hover and the tint of the checked option. */
export default function Cards() {
  const [target, setTarget] = useState("cloud");

  return (
    <FieldSet className="w-full max-w-md">
      <FieldLegend variant="label">Run detector-v3.2 on</FieldLegend>
      <RadioGroup value={target} onValueChange={setTarget}>
        {targets.map((t) => (
          <FieldLabel key={t.value} htmlFor={`rg-card-${t.value}`}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>
                  <t.icon className="size-3.5 text-muted-foreground" aria-hidden />
                  {t.title}
                  {t.badge ? <Badge variant="secondary">{t.badge}</Badge> : null}
                </FieldTitle>
                <FieldDescription>{t.description}</FieldDescription>
              </FieldContent>
              <RadioGroupItem value={t.value} id={`rg-card-${t.value}`} />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
```

#### In a row

The group is a `grid`; add `flex` and a gap through `className` to lay a short list of options out
in a row. Good for a few values on one scale, like a frame rate or a resolution. Keep the value
controlled when the page reacts to it, as the storage estimate does here.

Demo `examples/catalog/src/demos/radio-group/inline.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";
import { useState } from "react";

const rates = [15, 30, 60];
const resolutions = [
  { value: "720p", mb: 0.06 },
  { value: "1080p", mb: 0.15 },
  { value: "4K", mb: 0.5 },
];

/** The group is a grid; `flex` in `className` lays a short list of options out in a row, and the value stays controlled so the page can react to it. */
export default function Inline() {
  const [rate, setRate] = useState("30");
  const [resolution, setResolution] = useState("1080p");
  const mb = resolutions.find((r) => r.value === resolution)?.mb ?? 0;
  const gigabytes = (Number(rate) * 3600 * mb) / 1000;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>cam-b07 capture</CardTitle>
        <CardDescription>Dock A, Monterrey DC-2</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className="font-medium">Capture rate</p>
          <RadioGroup
            value={rate}
            onValueChange={setRate}
            aria-label="Capture rate"
            className="flex gap-6"
          >
            {rates.map((r) => (
              <div key={r} className="flex items-center gap-2">
                <RadioGroupItem value={String(r)} id={`rg-rate-${r}`} />
                <Label htmlFor={`rg-rate-${r}`} className="tabular-nums">
                  {r} fps
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
        <div className="flex flex-col gap-3">
          <p className="font-medium">Resolution</p>
          <RadioGroup
            value={resolution}
            onValueChange={setResolution}
            aria-label="Resolution"
            className="flex gap-6"
          >
            {resolutions.map((r) => (
              <div key={r.value} className="flex items-center gap-2">
                <RadioGroupItem value={r.value} id={`rg-res-${r.value}`} />
                <Label htmlFor={`rg-res-${r.value}`}>{r.value}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
        <p className="rounded-md bg-muted px-3 py-2 text-muted-foreground tabular-nums">
          About {gigabytes.toFixed(1)} GB per camera, per hour.
        </p>
      </CardContent>
    </Card>
  );
}
```

#### Disabled option

A single disabled option inside an otherwise enabled group, here a target the plan doesn't include.
Its `Label` dims with it, because the item carries `peer` for exactly that pairing. Say why it is
unavailable in the label. `disabled` on the `RadioGroup` itself locks every option, as on the
right.

Demo `examples/catalog/src/demos/radio-group/disabled.tsx`:

```tsx
import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";

/** `disabled` on one `RadioGroupItem` removes just that option, here one the plan doesn't include; its `Label` dims with it through `peer`. Put `disabled` on the `RadioGroup` to lock them all. */
export default function Disabled() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <p className="font-medium text-muted-foreground">One option disabled</p>
        <RadioGroup defaultValue="staging" aria-label="Deployment target">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="staging" id="target-staging" />
            <Label htmlFor="target-staging">Staging endpoint</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="production" id="target-production" />
            <Label htmlFor="target-production">Production endpoint</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="edge" id="target-edge" disabled />
            <Label htmlFor="target-edge">Edge device (not on this plan)</Label>
          </div>
        </RadioGroup>
      </div>
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        <p className="font-medium text-muted-foreground">Whole group disabled</p>
        <RadioGroup defaultValue="weekly" disabled aria-label="Backup schedule">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="daily" id="backup-daily" />
            <Label htmlFor="backup-daily">Daily</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="weekly" id="backup-weekly" />
            <Label htmlFor="backup-weekly">Weekly</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="never" id="backup-never" />
            <Label htmlFor="backup-never">Never</Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}
```

#### Invalid

`aria-invalid` on an item rings it in the destructive colour without hiding which option is
selected. Here the selected role is the one the form rejects, and the `FieldError` underneath says
why; the group points at it with `aria-describedby`.

Demo `examples/catalog/src/demos/radio-group/invalid.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";

const roles = ["owner", "admin", "annotator", "viewer"];

/** `aria-invalid` on each item rings it in the destructive colour while the checked state still reads through; the `FieldError` below says why. */
export default function Invalid() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src="/assets/people/tom-becker.svg" alt="" />
          <AvatarFallback>TB</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="font-medium">Tom Becker</span>
          <span className="text-muted-foreground">tom.becker@robomous.ai</span>
        </div>
      </div>
      <FieldSet>
        <FieldLegend variant="label">Role at Monterrey DC-2</FieldLegend>
        <RadioGroup defaultValue="owner" aria-describedby="role-error">
          {roles.map((role) => (
            <Field key={role} orientation="horizontal">
              <RadioGroupItem value={role} id={`role-${role}`} aria-invalid />
              <FieldLabel htmlFor={`role-${role}`} className="capitalize">
                {role}
              </FieldLabel>
            </Field>
          ))}
        </RadioGroup>
        <FieldError id="role-error">An organization can have only one Owner.</FieldError>
      </FieldSet>
      <Button disabled className="self-end">
        Save role
      </Button>
    </div>
  );
}
```

### Guidelines

**Do**

- Preselect the safest or most common option, so the group is never empty.
- Use radios when the reader must pick exactly one and should see all options at once.
- Name the group with a `FieldLegend` or `aria-label`, not only the items.
- Keep the option labels parallel: all verbs, or all nouns.

**Don't**

- Don't use radios for an on/off setting; that is a `Switch`.
- Don't use them for more than about six options; use a `Select`.
- Don't let the reader pick several; that is a set of `Checkbox`es.
- Don't leave an item without a label.

### Accessibility

Radix gives the group `role="radiogroup"` and each item `role="radio"` with `aria-checked`, and
keeps a single tab stop: the checked item, or the first one if none is checked. Selection follows
focus, so arrowing through the options changes the value.

Each item is a 24×24 button with the 16px circle drawn inside it, which meets the 24px target size
(WCAG 2.5.8) without changing how tall a row is.

| Key | Action |
| --- | --- |
| Tab / Shift+Tab | Moves focus into and out of the group, to the checked item. |
| Arrow Down / Arrow Right | Moves focus to the next item and selects it; wraps at the end. |
| Arrow Up / Arrow Left | Moves focus to the previous item and selects it; wraps at the start. |
| Space | Selects the focused item if it is not already checked. |

## Related

- [Checkbox](checkbox.md): A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.
- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
- [Switch](switch.md): A setting that applies the moment it is flipped. `role="switch"` with `aria-checked`, not a pressed button, which says something else.
- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
