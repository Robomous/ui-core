# Accordion

> A stack of headings that each disclose a region. The arrows, Home and End move between them; `type` decides whether one or many stay open.

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** Radix Accordion
- **Source:** `src/components/accordion.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A page has several sections the reader opens one at a time, such as an FAQ or a list of settings, and showing them all at once would run too long.

## When not to use

For one optional region, use Collapsible. For panels that share one area and show one at a time, use Tabs.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Accordion` | `accordion` | — |
| `AccordionItem` | `accordion-item` | — |
| `AccordionTrigger` | `accordion-trigger`, `accordion-trigger-icon` | — |
| `AccordionContent` | `accordion-content` | — |

## API

### Accordion

Accepts everything `React.ComponentProps<typeof AccordionPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AccordionItem

Accepts everything `React.ComponentProps<typeof AccordionPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AccordionTrigger

Accepts everything `React.ComponentProps<typeof AccordionPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### AccordionContent

Accepts everything `React.ComponentProps<typeof AccordionPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `Accordion`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Accordion`
- **`asChild`:** `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`

## Guide

Demo `examples/catalog/src/demos/accordion/overview.tsx`:

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Label,
  Switch,
} from "@robomous/ui-core";

/** A run configuration: sections are headings, one is open, and the open one can hold real controls. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">Run configuration</span>
          <span className="text-muted-foreground">run-0419 · pallet-detection</span>
        </div>
        <Badge variant="quiet">detector-v3.2</Badge>
      </div>
      <Accordion type="single" collapsible defaultValue="augmentation">
        <AccordionItem value="data">
          <AccordionTrigger>Data</AccordionTrigger>
          <AccordionContent>
            <dl className="flex flex-col gap-2">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Dataset</dt>
                <dd className="font-mono">pallet-detection</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Split</dt>
                <dd className="tabular-nums">80 / 10 / 10</dd>
              </div>
            </dl>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="optimizer">
          <AccordionTrigger>Optimizer</AccordionTrigger>
          <AccordionContent>
            <dl className="flex flex-col gap-2">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Algorithm</dt>
                <dd className="font-mono">AdamW</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Learning rate</dt>
                <dd className="font-mono tabular-nums">3e-4</dd>
              </div>
            </dl>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="augmentation">
          <AccordionTrigger>Augmentation</AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="aug-flip">Horizontal flip</Label>
                <Switch id="aug-flip" size="sm" defaultChecked />
              </div>
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="aug-mosaic">Mosaic</Label>
                <Switch id="aug-mosaic" size="sm" defaultChecked />
              </div>
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="aug-blur">Motion blur</Label>
                <Switch id="aug-blur" size="sm" />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
```

### Usage

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@robomous/ui-core";

export function RobotDetails() {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="battery">
        <AccordionTrigger>Battery</AccordionTrigger>
        <AccordionContent>82% charged, about five hours of runtime.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="firmware">
        <AccordionTrigger>Firmware</AccordionTrigger>
        <AccordionContent>Running fw-2.8.1.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

> **Note: type is required, and single won't close by default**
>
> `Accordion` needs `type="single"` or `type="multiple"`. A `single` accordion keeps one item
> open at all times unless you also pass `collapsible`, which lets the open one close again.

### Composition

```text
Accordion
└─ AccordionItem   value
   ├─ AccordionTrigger
   └─ AccordionContent
```

### Examples

#### Single

`type="single" collapsible` opens one region at a time: opening another closes the first, and
pressing the open heading closes it. Use it when the sections compete for the same space and
reading one rarely needs another beside it.

Demo `examples/catalog/src/demos/accordion/default.tsx`:

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  Badge,
} from "@robomous/ui-core";
import { BotIcon } from "@robomous/ui-core/icons";

/** `type="single" collapsible`: one region open at a time, and the open one closes again. */
export default function Default() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <AvatarFallback>
            <BotIcon className="size-4" />
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium">Atlas · rb-07</span>
          <span className="text-muted-foreground">AMR · Monterrey DC-2</span>
        </div>
        <Badge variant="success">online</Badge>
      </div>
      <Accordion type="single" collapsible defaultValue="firmware">
        <AccordionItem value="battery">
          <AccordionTrigger>Battery</AccordionTrigger>
          <AccordionContent>
            <p>
              82% charged, about five hours of runtime. Atlas returns to its dock at 20%, and a full
              charge takes 70 minutes.
            </p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="firmware">
          <AccordionTrigger>Firmware</AccordionTrigger>
          <AccordionContent>
            <p>
              Running <span className="font-mono">fw-2.8.1</span>. An update to{" "}
              <span className="font-mono">fw-2.9.0</span> is queued for the next maintenance window.
            </p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="maintenance">
          <AccordionTrigger>Maintenance</AccordionTrigger>
          <AccordionContent>
            <p>Next service on Nov 12. Wheel encoders were last calibrated on Oct 2.</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
```

#### Multiple

`type="multiple"` lets every region open on its own, which suits filters or settings that a reader
compares side by side. `disabled` on an item keeps it shut and out of the arrow-key order; say
nearby why it is unavailable.

Demo `examples/catalog/src/demos/accordion/multiple.tsx`:

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Checkbox,
  Label,
} from "@robomous/ui-core";

const statuses = [
  ["Unlabeled", "2,310"],
  ["In annotation", "864"],
  ["In review", "412"],
  ["Approved", "14,618"],
];
const assignees = [
  ["Sofia Brennan", "sofia-brennan", "412"],
  ["Jonas Weber", "jonas-weber", "288"],
  ["Mei Tanaka", "mei-tanaka", "164"],
];

/** `type="multiple"`: every region opens independently, and a disabled item stays shut. */
export default function Multiple() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">Filter frames · pallet-detection</span>
        <Button variant="ghost" size="xs">
          Reset
        </Button>
      </div>
      <Accordion type="multiple" defaultValue={["status", "assignee"]}>
        <AccordionItem value="status">
          <AccordionTrigger>Status</AccordionTrigger>
          <AccordionContent className="flex flex-col gap-2">
            {statuses.map(([status, count], index) => (
              <div key={status} className="flex items-center gap-2">
                <Checkbox id={`status-${index}`} defaultChecked={index < 2} />
                <Label htmlFor={`status-${index}`} className="flex-1">
                  {status}
                </Label>
                <span className="text-muted-foreground tabular-nums">{count}</span>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="assignee">
          <AccordionTrigger>Assignee</AccordionTrigger>
          <AccordionContent className="flex flex-col gap-2">
            {assignees.map(([name, slug, count], index) => (
              <div key={name} className="flex items-center gap-2">
                <Checkbox id={`assignee-${index}`} />
                <Avatar size="sm">
                  <AvatarImage src={`/assets/people/${slug}.svg`} alt="" />
                  <AvatarFallback>
                    {name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <Label htmlFor={`assignee-${index}`} className="flex-1">
                  {name}
                </Label>
                <span className="text-muted-foreground tabular-nums">{count}</span>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="model" disabled>
          <AccordionTrigger>Model predictions</AccordionTrigger>
          <AccordionContent>Available once a model has been trained.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
```

#### Controlled

Pass `value` and `onValueChange` to own the open state: an array for `multiple`, a string for
`single`. That is how an "Expand all" button, or a deep link to a section, reaches into the
accordion.

Demo `examples/catalog/src/demos/accordion/controlled.tsx`:

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
} from "@robomous/ui-core";
import { useState } from "react";

const sections = [
  ["labels", "Labels", "Pallet, forklift, person, box and damaged-box: 5 classes, 58,213 boxes."],
  ["splits", "Splits", "14,563 train, 1,820 validation and 1,821 test frames across 41 batches."],
  ["sources", "Sources", "Three cameras on Monterrey DC-2, last synced 14 minutes ago."],
];

/** Controlled with `value` and `onValueChange`, so buttons outside the accordion can open or close every section. */
export default function Controlled() {
  const [open, setOpen] = useState<string[]>(["labels"]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">pallet-detection</span>
          <span className="text-muted-foreground tabular-nums">
            {open.length} of {sections.length} sections open
          </span>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="xs"
            disabled={open.length === sections.length}
            onClick={() => setOpen(sections.map(([value]) => value))}
          >
            Expand all
          </Button>
          <Button
            variant="ghost"
            size="xs"
            disabled={open.length === 0}
            onClick={() => setOpen([])}
          >
            Collapse all
          </Button>
        </div>
      </div>
      <Accordion type="multiple" value={open} onValueChange={setOpen}>
        {sections.map(([value, title, body]) => (
          <AccordionItem key={value} value={value}>
            <AccordionTrigger>{title}</AccordionTrigger>
            <AccordionContent>{body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
```

#### With status

A trigger is not limited to text. Wrap the label and a `Badge` in a single element with `flex-1`
so the chevron stays at the edge, and a reader can scan states without opening anything. Open the
sections that need attention by default.

Demo `examples/catalog/src/demos/accordion/with-status.tsx`:

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
} from "@robomous/ui-core";

const checks = [
  {
    value: "latency",
    title: "Latency",
    status: "pass",
    detail: "p95 is 38 ms on the Jetson Orin, under the 50 ms budget.",
  },
  {
    value: "accuracy",
    title: "Accuracy",
    status: "pass",
    detail: "mAP 0.71 on the held-out set, 2.3% above the model in production.",
  },
  {
    value: "memory",
    title: "Memory",
    status: "warn",
    detail: "Peak use is 3.4 GB of 4 GB. Consider the INT8 build before shipping to Nano devices.",
  },
] as const;

/** Triggers can carry more than a title: wrap the label and a Badge in one element so the chevron stays at the edge. */
export default function WithStatus() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">Pre-deploy checks · detector-v3.2</span>
        <span className="text-muted-foreground tabular-nums">2 of 3 passed</span>
      </div>
      <Accordion type="single" collapsible defaultValue="memory">
        {checks.map((check) => (
          <AccordionItem key={check.value} value={check.value}>
            <AccordionTrigger>
              <span className="flex flex-1 items-center gap-2">
                {check.title}
                <Badge variant={check.status === "pass" ? "success" : "warning"}>
                  {check.status === "pass" ? "passed" : "warning"}
                </Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <p>{check.detail}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
```

### Guidelines

**Do**

- Use short, noun-like trigger labels a reader can scan: "Firmware", not "Learn about firmware".
- Pick `single` when sections compete for space and `multiple` when they get compared.
- Open the one section most readers need with `defaultValue`.
- Keep triggers as plain headings, and let one wrapper element carry any badge.

**Don't**

- Don't hide content everyone needs to complete a task; show it.
- Don't nest accordions inside accordions.
- Don't put interactive controls inside a trigger; it is already a button.
- Don't use it for a single disclosure; that is `Collapsible`.

### Accessibility

Each trigger is a `button` inside an `h3`, with `aria-expanded` and `aria-controls`; each content
is a `region` labelled by its trigger. Items with `disabled` are skipped by arrow-key movement. The
height animation plays both ways: the Motion rule removes exit animations only from floating
surfaces, and a region in the page's flow has no dismissable layer to swallow the next press.

| Key | Action |
| --- | --- |
| Enter / Space | Opens or closes the focused section. |
| Tab / Shift+Tab | Moves focus to the next or previous trigger. |
| Arrow Down / Arrow Up | Moves focus to the next or previous trigger. |
| Home / End | Moves focus to the first or last trigger. |

## Related

- [Collapsible](collapsible.md): One trigger, one region, no styling. The primitive the Accordion is built from, for a disclosure that is not a stack of headings.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [ShowMore](show-more.md): A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest.
- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
