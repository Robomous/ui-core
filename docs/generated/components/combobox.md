# Combobox

> A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.

```tsx
import {
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  Combobox,
  useComboboxAnchor,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Base UI Combobox
- **Source:** `src/components/combobox.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader picks from a list long enough that typing beats scrolling, and can pick several values with chips.

## When not to use

For five options or fewer, use Select. For running commands, use Command.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `ComboboxInput` | `input-group-button` | — |
| `ComboboxContent` | `combobox-content` | — |
| `ComboboxList` | `combobox-list` | — |
| `ComboboxItem` | `combobox-item` | — |
| `ComboboxGroup` | `combobox-group` | — |
| `ComboboxLabel` | `combobox-label` | — |
| `ComboboxCollection` | `combobox-collection` | — |
| `ComboboxEmpty` | `combobox-empty` | — |
| `ComboboxSeparator` | `combobox-separator` | — |
| `ComboboxChips` | `combobox-chips` | — |
| `ComboboxChip` | `combobox-chip`, `combobox-chip-remove` | — |
| `ComboboxChipsInput` | `combobox-chip-input` | — |
| `ComboboxTrigger` | `combobox-trigger` | — |
| `ComboboxValue` | `combobox-value` | — |

Also exported: `Combobox`, `useComboboxAnchor`.

## API

### ComboboxInput

Accepts everything `ComboboxPrimitive.Input.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showTrigger` | `boolean` | `true` | — |
| `showClear` | `boolean` | `false` | — |
| `disabled` | `boolean` | `false` | Whether the component should ignore user interaction. |
| `className` | `string` | — | — |

### ComboboxContent

Accepts everything `ComboboxPrimitive.Popup.Props` & `Pick< ComboboxPrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset" | "anchor" >` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `import("@base-ui/react/internals/useAnchorPositioning").Side` | `"bottom"` | — |
| `sideOffset` | `number \| import("@base-ui/react/internals/useAnchorPositioning").OffsetFunction` | `6` | — |
| `align` | `import("@base-ui/react/internals/useAnchorPositioning").Align` | `"start"` | — |
| `alignOffset` | `number \| import("@base-ui/react/internals/useAnchorPositioning").OffsetFunction` | `0` | — |
| `className` | `string` | — | — |

### ComboboxList

Accepts everything `ComboboxPrimitive.List.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxItem

Accepts everything `ComboboxPrimitive.Item.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxGroup

Accepts everything `ComboboxPrimitive.Group.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxLabel

Accepts everything `ComboboxPrimitive.GroupLabel.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxCollection

Accepts everything `ComboboxPrimitive.Collection.Props` does, plus:

No props of its own.

### ComboboxEmpty

Accepts everything `ComboboxPrimitive.Empty.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxSeparator

Accepts everything `ComboboxPrimitive.Separator.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxChips

Accepts everything `React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips>` & `ComboboxPrimitive.Chips.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxChip

Accepts everything `ComboboxPrimitive.Chip.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showRemove` | `boolean` | `true` | — |
| `className` | `string` | — | — |

### ComboboxChipsInput

Accepts everything `ComboboxPrimitive.Input.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxTrigger

Accepts everything `ComboboxPrimitive.Trigger.Props` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### ComboboxValue

Accepts everything `ComboboxPrimitive.Value.Props` does, plus:

No props of its own.

## Variants

None.

## State

No part takes a controlled/uncontrolled prop pair.

## Composition

- **Behaviour from:** `@base-ui/react`
- **Composes:** `Button`, `InputGroup`

## Guide

Demo `examples/catalog/src/demos/combobox/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldDescription,
  FieldLabel,
} from "@robomous/ui-core";

interface Person {
  value: string;
  label: string;
  role: string;
  initials: string;
  photo: string;
}

const person = (slug: string) => `/assets/people/${slug}.svg`;

const PEOPLE: Person[] = [
  {
    value: "hannah",
    label: "Hannah Kim",
    role: "Ops lead",
    initials: "HK",
    photo: person("hannah-kim"),
  },
  {
    value: "daniel",
    label: "Daniel Okafor",
    role: "ML engineer",
    initials: "DO",
    photo: person("daniel-okafor"),
  },
  {
    value: "sofia",
    label: "Sofia Brennan",
    role: "Annotation lead",
    initials: "SB",
    photo: person("sofia-brennan"),
  },
  {
    value: "lucas",
    label: "Lucas Moreau",
    role: "Robotics engineer",
    initials: "LM",
    photo: person("lucas-moreau"),
  },
  {
    value: "mei",
    label: "Mei Tanaka",
    role: "Data scientist",
    initials: "MT",
    photo: person("mei-tanaka"),
  },
];

/** Type to narrow a list too long to scan. Items are objects, so each row can carry an avatar and a role. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Assign a batch</CardTitle>
        <CardDescription>Batch 42 of pallet-detection, 248 frames to annotate.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="assignee">Assignee</FieldLabel>
          <Combobox items={PEOPLE}>
            <ComboboxInput
              id="assignee"
              placeholder="Search by name"
              aria-describedby="assignee-hint"
            />
            <ComboboxContent>
              <ComboboxEmpty>No teammate matches that search.</ComboboxEmpty>
              <ComboboxList>
                {(item: Person) => (
                  <ComboboxItem key={item.value} value={item}>
                    <Avatar size="sm">
                      <AvatarImage src={item.photo} alt="" />
                      <AvatarFallback>{item.initials}</AvatarFallback>
                    </Avatar>
                    {item.label}
                    <span className="ml-auto pr-5 text-muted-foreground">{item.role}</span>
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FieldDescription id="assignee-hint">
            They are notified by email and Slack.
          </FieldDescription>
        </Field>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Assign</Button>
      </CardFooter>
    </Card>
  );
}
```

### Usage

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@robomous/ui-core";

const CLASSES = ["vehicle", "pedestrian", "cyclist", "traffic-sign", "traffic-light"];

export function ClassFilter() {
  return (
    <Combobox items={CLASSES}>
      <ComboboxInput placeholder="Filter by class" aria-label="Class" />
      <ComboboxContent>
        <ComboboxEmpty>No matching classes</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
```

> **Note: The list is a function**
>
> Pass the data to `items` on `Combobox`, and give `ComboboxList` a function child, called once per
> item after filtering. There is no separate render prop, and `ComboboxEmpty` shows itself once that
> list has nothing left to call it with.

### Composition

```text
Combobox
├─ ComboboxInput
├─ ComboboxChips
│  ├─ ComboboxChip
│  └─ ComboboxChipsInput
└─ ComboboxContent
   └─ ComboboxList
      ├─ ComboboxGroup
      │  ├─ ComboboxLabel
      │  └─ ComboboxCollection
      │     └─ ComboboxItem
      ├─ ComboboxItem
      ├─ ComboboxSeparator
      └─ ComboboxEmpty
```

### Examples

#### Filter as you type

The plain form: strings in, one string out. The reader types, the list narrows, and Enter or a click
fills the input. Use it for a list long enough that scanning is slower than typing.

Demo `examples/catalog/src/demos/combobox/single-select.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const MODELS = [
  "detector-v3.2",
  "detector-v3.1",
  "detector-v2.9",
  "segmenter-v1.4",
  "tracker-v0.8",
];

/** Filters as you type; `ComboboxList` takes a function child, one call per matching item. */
export default function SingleSelect() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Set a base model</CardTitle>
        <CardDescription>run-0419 fine-tunes from these weights.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="base-model">Base model</FieldLabel>
          <Combobox items={MODELS}>
            <ComboboxInput id="base-model" placeholder="Filter by name" />
            <ComboboxContent>
              <ComboboxEmpty>No matching models</ComboboxEmpty>
              <ComboboxList>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
      </CardContent>
    </Card>
  );
}
```

#### Clearable

`showClear` on `ComboboxInput` swaps the trigger chevron for a clear button once a value is picked,
so emptying the field does not need the keyboard. Use it where "none" is a valid answer.

Demo `examples/catalog/src/demos/combobox/clearable.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const ROBOTS = ["rb-07 Atlas", "rb-12 Kestrel", "rb-19 Orca"];

/** `showClear` swaps the trigger chevron for a clear button once a value is picked. */
export default function Clearable() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Assign inspection</CardTitle>
        <CardDescription>
          Aisle 14 sweep, Monterrey DC-2. Leave it empty to let the fleet pick.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="assign-robot">Assign to robot</FieldLabel>
          <Combobox items={ROBOTS} defaultValue="rb-07 Atlas">
            <ComboboxInput id="assign-robot" showClear placeholder="Pick a robot" />
            <ComboboxContent>
              <ComboboxEmpty>No matching robots</ComboboxEmpty>
              <ComboboxList>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
      </CardContent>
    </Card>
  );
}
```

#### Groups

For categorised data, make each item of `items` a group, `{ value, items }`, and render
`ComboboxGroup` with a `ComboboxLabel` and a `ComboboxCollection` for the group's own items. A group
whose items are all filtered out disappears with its label.

Demo `examples/catalog/src/demos/combobox/grouped.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const CLASSES = [
  { value: "Equipment", items: ["forklift", "pallet-jack", "amr"] },
  { value: "People", items: ["person", "hard-hat"] },
  { value: "Cargo", items: ["pallet", "box", "damaged-box"] },
];

/** Groups are objects with an `items` array; filtering hides a group once none of its items match. */
export default function Grouped() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Add a label class</CardTitle>
        <CardDescription>Classes are grouped by what they represent.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="grouped-class">Label class</FieldLabel>
          <Combobox items={CLASSES}>
            <ComboboxInput id="grouped-class" placeholder="Search classes" />
            <ComboboxContent>
              <ComboboxEmpty>No matching classes</ComboboxEmpty>
              <ComboboxList>
                {(group: (typeof CLASSES)[number]) => (
                  <ComboboxGroup key={group.value} items={group.items}>
                    <ComboboxLabel>{group.value}</ComboboxLabel>
                    <ComboboxCollection>
                      {(item: string) => (
                        <ComboboxItem key={item} value={item}>
                          {item}
                        </ComboboxItem>
                      )}
                    </ComboboxCollection>
                  </ComboboxGroup>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
      </CardContent>
    </Card>
  );
}
```

#### Multi-select

Setting `multiple` collects values into an array. There is no input left to anchor the popup to, so
a multi-select swaps `ComboboxInput` for `ComboboxChips`, and `useComboboxAnchor` gives
`ComboboxContent` an element to position against instead.

Demo `examples/catalog/src/demos/combobox/multi-select.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
  useComboboxAnchor,
} from "@robomous/ui-core";
import { useState } from "react";

interface Person {
  value: string;
  label: string;
  initials: string;
  photo: string;
}

const portrait = (slug: string) => `/assets/people/${slug}.svg`;

const REVIEWERS: Person[] = [
  {
    value: "hannah",
    label: "Hannah Kim",
    initials: "HK",
    photo: portrait("hannah-kim"),
  },
  {
    value: "sofia",
    label: "Sofia Brennan",
    initials: "SB",
    photo: portrait("sofia-brennan"),
  },
  {
    value: "jonas",
    label: "Jonas Weber",
    initials: "JW",
    photo: portrait("jonas-weber"),
  },
  {
    value: "mei",
    label: "Mei Tanaka",
    initials: "MT",
    photo: portrait("mei-tanaka"),
  },
  {
    value: "mateo",
    label: "Mateo Ruiz",
    initials: "MR",
    photo: portrait("mateo-ruiz"),
  },
];

function PersonAvatar({ person }: { person: Person }) {
  return (
    <Avatar size="sm" className="size-4">
      <AvatarImage src={person.photo} alt="" />
      <AvatarFallback className="text-[0.5rem]">{person.initials}</AvatarFallback>
    </Avatar>
  );
}

/** `multiple` collects values into an array; `ComboboxChips` anchors the popup instead of an input. */
export default function MultiSelect() {
  const anchor = useComboboxAnchor();
  const [value, setValue] = useState<Person[]>([REVIEWERS[0], REVIEWERS[2]]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Review request</CardTitle>
        <CardDescription>Reviewers get an email with the first batch of frames.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="reviewers">Reviewers</FieldLabel>
          <Combobox items={REVIEWERS} multiple value={value} onValueChange={setValue}>
            <ComboboxChips ref={anchor}>
              {value.map((person) => (
                <ComboboxChip key={person.value}>
                  <PersonAvatar person={person} />
                  {person.label}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput id="reviewers" placeholder="Add a reviewer" />
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
              <ComboboxEmpty>No matching members</ComboboxEmpty>
              <ComboboxList>
                {(person: Person) => (
                  <ComboboxItem key={person.value} value={person}>
                    <PersonAvatar person={person} />
                    {person.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
      </CardContent>
    </Card>
  );
}
```

#### Controlled

`value` and `onValueChange` hand the selection to your state. It is `null` when nothing is chosen,
so type the state as `string | null`. Here it filters the list beside the field, which is the usual
reason to control it.

Demo `examples/catalog/src/demos/combobox/controlled.tsx`:

```tsx
import {
  Badge,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@robomous/ui-core";
import { useState } from "react";

const SITES = ["Monterrey DC-2", "Guadalajara DC-1", "Laredo Cross-dock", "Querétaro Hub"];

const ROBOTS = [
  { id: "rb-04", name: "Nova", site: "Monterrey DC-2", state: "docked", battery: 100 },
  { id: "rb-07", name: "Atlas", site: "Monterrey DC-2", state: "on mission", battery: 82 },
  { id: "rb-12", name: "Kestrel", site: "Guadalajara DC-1", state: "on mission", battery: 64 },
  { id: "rb-15", name: "Vega", site: "Querétaro Hub", state: "charging", battery: 38 },
  { id: "rb-19", name: "Orca", site: "Laredo Cross-dock", state: "docked", battery: 91 },
];

/** With `value` and `onValueChange` the selection lives in your state, and the list beside it follows. */
export default function Controlled() {
  const [site, setSite] = useState<string | null>("Monterrey DC-2");
  const shown = site ? ROBOTS.filter((robot) => robot.site === site) : ROBOTS;

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Combobox items={SITES} value={site} onValueChange={setSite}>
        <ComboboxInput showClear placeholder="All sites" aria-label="Site" />
        <ComboboxContent>
          <ComboboxEmpty>No matching sites</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <p className="text-muted-foreground tabular-nums">
        {shown.length} {shown.length === 1 ? "robot" : "robots"}
        {site ? ` at ${site}` : " across all sites"}
      </p>
      <ul className="flex flex-col divide-y rounded-lg border">
        {shown.map((robot) => (
          <li key={robot.id} className="flex items-center gap-3 px-3 py-2">
            <span className="font-mono text-muted-foreground">{robot.id}</span>
            <span className="font-medium">{robot.name}</span>
            <span className="ml-auto text-muted-foreground tabular-nums">{robot.battery}%</span>
            <Badge variant={robot.state === "on mission" ? "info" : "quiet"} className="w-20">
              {robot.state}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

#### Disabled

Disabled locks both the input and its trigger. Say why nearby, here because a training run holds
the node.

Demo `examples/catalog/src/demos/combobox/disabled.tsx`:

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

const NODES = ["gpu-a100-01", "gpu-a100-02"];

/** Locked while a training run holds the node. */
export default function Disabled() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>run-0419 in progress</CardTitle>
        <CardDescription>gpu-a100-01 is held until epoch 60 finishes.</CardDescription>
      </CardHeader>
      <CardContent>
        <Field data-disabled>
          <FieldLabel htmlFor="gpu-node">GPU node</FieldLabel>
          <Combobox items={NODES} defaultValue="gpu-a100-01" disabled>
            <ComboboxInput id="gpu-node" disabled placeholder="Pick a node" />
            <ComboboxContent>
              <ComboboxEmpty>No matching nodes</ComboboxEmpty>
              <ComboboxList>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
      </CardContent>
    </Card>
  );
}
```

### Guidelines

**Do**

- Use a combobox when the list is long enough that typing beats scrolling.
- Write a specific `ComboboxEmpty` message that names what was searched.
- Pass objects with `value` and `label` when an item carries more than a string.
- Give the input an `aria-label` or a `FieldLabel` pointing at its `id`.

**Don't**

- Don't use a combobox for five options or fewer; a `Select` is simpler.
- Don't use it to run commands; that is a `Command`.
- Don't use `ComboboxInput` with `multiple`; use `ComboboxChips`.
- Don't let the reader type a value that is not in the list and expect it to stick.

### Accessibility

The input is a `combobox` with `aria-expanded` and `aria-controls`, and the popup is a `listbox` of
`option`s. Focus stays in the input while the highlighted option is announced through
`aria-activedescendant`.

| Key | Action |
| --- | --- |
| Arrow Down | Opens the list, then moves the highlight down. |
| Arrow Up | Moves the highlight up. |
| Enter | Chooses the highlighted item. |
| Escape | Closes the list. |
| Backspace | In a multi-select with an empty input, removes the last chip. |

## Related

- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
- [InputGroup](input-group.md): Wraps a control with addons on any of its four edges (icons, text or buttons) in a single bordered box with one focus ring.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
