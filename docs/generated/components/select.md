# Select

> A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.

```tsx
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Select
- **Source:** `src/components/select.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader picks one value from four or more options in a form, or where space is tight.

## When not to use

For two or three options to compare, use RadioGroup. For a long list the reader searches by typing, use Combobox.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Select` | `select` | — |
| `SelectContent` | `select-content` | — |
| `SelectGroup` | `select-group` | — |
| `SelectItem` | `select-item` | — |
| `SelectLabel` | `select-label` | — |
| `SelectScrollDownButton` | `select-scroll-down-button` | — |
| `SelectScrollUpButton` | `select-scroll-up-button` | — |
| `SelectSeparator` | `select-separator` | — |
| `SelectTrigger` | `select-trigger` | — |
| `SelectValue` | `select-value` | — |

## API

### Select

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Root>` does, plus:

No props of its own.

### SelectContent

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `"item-aligned" \| "popper"` | `"item-aligned"` | — |
| `align` | `"center" \| "start" \| "end"` | `"center"` | — |
| `className` | `string` | — | — |

### SelectGroup

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Group>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SelectItem

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SelectLabel

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Label>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SelectScrollDownButton

Accepts everything `React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SelectScrollUpButton

Accepts everything `React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SelectSeparator

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SelectTrigger

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default"` | `"default"` | — |
| `multiline` | `boolean` | `false` | Let the closed trigger wrap and grow to its value instead of clamping it to one line. The trigger is `whitespace-nowrap` by default — lifting that is part of the prop's job, because `line-clamp-none` alone leaves a long value on one line, overflowing the box. |
| `className` | `string` | — | — |

### SelectValue

Accepts everything `React.ComponentProps<typeof SelectPrimitive.Value>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `Select`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.
- `Select`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Select`
- **`asChild`:** `SelectContent`, `SelectGroup`, `SelectItem`, `SelectLabel`, `SelectScrollDownButton`, `SelectScrollUpButton`, `SelectSeparator`, `SelectTrigger`, `SelectValue`

## Guide

Demo `examples/catalog/src/demos/select/overview.tsx`:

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
  FieldGroup,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";

/** A form where each field is one choice from a known list: the trigger shows the pick, or a placeholder. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>New training run</CardTitle>
        <CardDescription>Fine-tune a detector on a dataset version.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="run-base">Base model</FieldLabel>
            <Select defaultValue="v3.2">
              <SelectTrigger id="run-base" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="v3.2">detector-v3.2 (production, mAP 0.71)</SelectItem>
                <SelectItem value="v3.1">detector-v3.1 (previous, mAP 0.66)</SelectItem>
                <SelectItem value="seg-1.4">segmenter-v1.4</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="run-dataset">Dataset</FieldLabel>
            <Select>
              <SelectTrigger id="run-dataset" className="w-full">
                <SelectValue placeholder="Choose a dataset" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pallets">pallet-detection (18,204 frames)</SelectItem>
                <SelectItem value="forklift">forklift-night (8,730 frames)</SelectItem>
                <SelectItem value="shelves">shelf-inspection-2026</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="run-gpu">GPU</FieldLabel>
            <Select defaultValue="a10g">
              <SelectTrigger id="run-gpu" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a10g">A10G, 24 GB</SelectItem>
                <SelectItem value="a100">A100, 80 GB</SelectItem>
                <SelectItem value="h100">H100, 80 GB</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>Start run</Button>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

export function ModelVersion() {
  return (
    <Select defaultValue="v3.2">
      <SelectTrigger aria-label="Model version">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="v3.2">detector-v3.2 (production)</SelectItem>
        <SelectItem value="v3.1">detector-v3.1 (previous)</SelectItem>
      </SelectContent>
    </Select>
  );
}
```

> **Note: Give the trigger a name**
>
> `SelectTrigger` shows the chosen value but not a label. Name it with `aria-label`, or put it in a
> `Field` and point a `FieldLabel` at it with `htmlFor` and the trigger's `id`.

### Composition

```text
Select
├─ SelectTrigger
│  └─ SelectValue
└─ SelectContent
   ├─ SelectScrollUpButton
   ├─ SelectGroup
   │  ├─ SelectLabel
   │  └─ SelectItem
   ├─ SelectSeparator
   └─ SelectScrollDownButton
```

### Examples

#### Controlled

Use `value` and `onValueChange` when something else follows the choice. Here the hint under the
field updates with the format. Mark an option you cannot offer yet with `disabled` on its
`SelectItem`; it stays visible but cannot be chosen.

Demo `examples/catalog/src/demos/select/controlled.tsx`:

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
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";
import { useState } from "react";

const FORMATS = {
  coco: { label: "COCO JSON", file: "annotations.json" },
  yolo: { label: "YOLO TXT", file: "labels/*.txt" },
  voc: { label: "Pascal VOC XML", file: "Annotations/*.xml" },
};

/** Control it with `value` and `onValueChange` when the rest of the screen depends on the choice. */
export default function Controlled() {
  const [format, setFormat] = useState<keyof typeof FORMATS>("coco");

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Export annotations</CardTitle>
        <CardDescription>pallet-detection, 18,204 frames.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="export-format">Export format</FieldLabel>
          <Select value={format} onValueChange={(next) => setFormat(next as keyof typeof FORMATS)}>
            <SelectTrigger
              id="export-format"
              className="w-full"
              aria-describedby="export-format-hint"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(FORMATS).map(([value, { label }]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
              <SelectItem value="tfrecord" disabled>
                TFRecord (coming soon)
              </SelectItem>
            </SelectContent>
          </Select>
          <FieldDescription id="export-format-hint">
            Writes <span className="font-mono">{FORMATS[format].file}</span> into the archive.
          </FieldDescription>
        </Field>
      </CardContent>
      <CardFooter className="justify-end">
        <Button>Export</Button>
      </CardFooter>
    </Card>
  );
}
```

#### Groups

`SelectGroup` and `SelectLabel` split a long list into named sections, with `SelectSeparator`
between them. Reach for groups once a list passes about seven items and has a natural category.

Demo `examples/catalog/src/demos/select/groups.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldDescription,
  FieldLabel,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";

/** `SelectGroup` and `SelectLabel` split a long list of sites into named sections. */
export default function Groups() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Deploy detector-v3.2</CardTitle>
        <CardDescription>Roll the model out to every robot at one site.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="site">Site</FieldLabel>
          <Select defaultValue="mty-2">
            <SelectTrigger id="site" className="w-full" aria-describedby="site-hint">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Mexico</SelectLabel>
                <SelectItem value="mty-2">Monterrey DC-2</SelectItem>
                <SelectItem value="gdl-1">Guadalajara DC-1</SelectItem>
                <SelectItem value="qro">Querétaro Hub</SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>United States</SelectLabel>
                <SelectItem value="ldo">Laredo Cross-dock</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription id="site-hint">Sites are grouped by country.</FieldDescription>
        </Field>
      </CardContent>
    </Card>
  );
}
```

#### With icons

An icon placed inside a `SelectItem` is part of its text, so the closed trigger repeats it. Use
icons when the options differ in kind, such as sensors or file types, and skip them when they
would be the same on every row.

Demo `examples/catalog/src/demos/select/with-icons.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";
import { CameraIcon, RadarIcon, ScanLineIcon } from "@robomous/ui-core/icons";

/** An icon inside a `SelectItem` is part of its text, so the closed trigger shows it too. */
export default function WithIcons() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Calibration</CardTitle>
        <CardDescription>Pick the sensor to calibrate on rb-07 Atlas.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="sensor">Sensor</FieldLabel>
          <Select defaultValue="rgb">
            <SelectTrigger id="sensor" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rgb">
                <CameraIcon />
                RGB camera, 1080p
              </SelectItem>
              <SelectItem value="lidar">
                <ScanLineIcon />
                Lidar, 32 beams
              </SelectItem>
              <SelectItem value="radar">
                <RadarIcon />
                Radar, 77 GHz
              </SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </CardContent>
    </Card>
  );
}
```

#### Sizes

Two trigger heights: `default` for a form, `sm` for a dense toolbar or table header. Both keep the
same radius scale as the rest of the field controls.

Demo `examples/catalog/src/demos/select/sizes.tsx`:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

const RANGES = [
  { value: "1h", label: "Last hour" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
];

/** `default` for a form field, `sm` for a toolbar or table header where rows are tight. */
export default function Sizes() {
  return (
    <div className="grid w-full max-w-sm grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-5">
      <code className="text-muted-foreground">default</code>
      <Select defaultValue="24h">
        <SelectTrigger className="w-full" aria-label="Alert window, default size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {RANGES.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <code className="text-muted-foreground">sm</code>
      <Select defaultValue="24h">
        <SelectTrigger size="sm" className="w-full" aria-label="Alert window, small size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {RANGES.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
```

#### Multiline

The trigger is `whitespace-nowrap` by default, so a long value clips. `multiline` lets the closed
trigger wrap and grow to its value instead; the demo sets the two side by side. `line-clamp-none` on its own would leave the value on
one line, overflowing the box, so the prop does both jobs together.

Demo `examples/catalog/src/demos/select/multiline.tsx`:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

const LONG =
  "run-0419, epoch 42, finetuned on Monterrey DC-2 night frames with glare augmentation, mAP 0.71";

/** `multiline` lets a long value wrap instead of clamping to one line and overflowing the box. */
export default function Multiline() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-muted-foreground">Default: clamped to one line</span>
        <Select defaultValue="e42">
          <SelectTrigger className="w-full" aria-label="Checkpoint, clamped">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="e42">{LONG}</SelectItem>
            <SelectItem value="e30">run-0412, epoch 30, base weights, mAP 0.64</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">multiline</code>
        <Select defaultValue="e42">
          <SelectTrigger multiline className="w-full" aria-label="Checkpoint, multiline">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="e42">{LONG}</SelectItem>
            <SelectItem value="e30">run-0412, epoch 30, base weights, mAP 0.64</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
```

#### Position

`SelectContent` defaults to `position="item-aligned"`, which lays the list over the trigger so the
selected option sits where the value was, as a native select does. `position="popper"` opens below
the trigger like a menu and matches its width. Use it in toolbars, where covering the trigger
would hide the context.

Demo `examples/catalog/src/demos/select/position.tsx`:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

const CAMERAS = [
  { value: "b07", label: "cam-b07 · Dock A" },
  { value: "02", label: "cam-02 · Aisle 14" },
  { value: "11", label: "cam-11 · Loading bay" },
];

/** `item-aligned` (the default) lays the list over the trigger; `popper` opens it below, like a menu. */
export default function Position() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-6">
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">item-aligned</code>
        <Select defaultValue="02">
          <SelectTrigger className="w-full" aria-label="Camera, aligned to the selected item">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CAMERAS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">popper</code>
        <Select defaultValue="02">
          <SelectTrigger className="w-full" aria-label="Camera, opening below the trigger">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            {CAMERAS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
```

#### Disabled

Disabled keeps the arrow cursor and drops to half opacity: nothing will respond to a press. Say
nearby why the choice is locked.

Demo `examples/catalog/src/demos/select/disabled.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldDescription,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";

/** Locked while an export is running; the trigger keeps the arrow cursor. */
export default function Disabled() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Export in progress</CardTitle>
        <CardDescription>7,640 of 18,204 frames written.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field data-disabled>
          <FieldLabel htmlFor="dataset-format">Dataset format</FieldLabel>
          <Select defaultValue="coco" disabled>
            <SelectTrigger id="dataset-format" className="w-full" aria-describedby="format-hint">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="coco">COCO JSON</SelectItem>
              <SelectItem value="yolo">YOLO TXT</SelectItem>
            </SelectContent>
          </Select>
          <FieldDescription id="format-hint">
            The format is fixed until this export finishes.
          </FieldDescription>
        </Field>
      </CardContent>
    </Card>
  );
}
```

### Guidelines

**Do**

- Use a select for four or more options, or when space is tight.
- Preselect the common choice with `defaultValue`, or give `SelectValue` a placeholder.
- Group long lists with `SelectGroup` and `SelectLabel`.
- Make the trigger full width inside a form so its edge lines up with the inputs around it.

**Don't**

- Don't use a select for two or three options the reader should compare; use a `RadioGroup`.
- Don't hide an action in a select; commands belong in a `DropdownMenu`.
- Don't put long lists with search needs in a select; use a `Combobox`.
- Don't leave the trigger without a label or an `aria-label`.

### Accessibility

Radix renders the trigger as a `button` with `role="combobox"` and `aria-expanded`, and the open list
as a `listbox` of `option`s, so a screen reader announces the value and the position in the list.
Inside a `<form>`, pass `name` and Radix adds a hidden native `<select>` so the value posts.

| Key | Action |
| --- | --- |
| Space / Enter / Arrow Down | Opens the list from the trigger. |
| Arrow Up / Arrow Down | Moves the highlight between options. |
| Enter / Space | Chooses the highlighted option and closes. |
| Escape | Closes the list without changing the value. |
| Type a letter | Jumps to the option that starts with it. |

## Related

- [Combobox](combobox.md): A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.
- [RadioGroup](radio-group.md): One tab stop for the whole group. The arrow keys move the selection, not just focus, and `aria-invalid` styles the invalid state.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
