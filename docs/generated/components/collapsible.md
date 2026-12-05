# Collapsible

> One trigger, one region, no styling. The primitive the Accordion is built from, for a disclosure that is not a stack of headings.

```tsx
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** Radix Collapsible
- **Source:** `src/components/collapsible.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

One optional region, such as advanced settings or a long stack trace, can stay closed until the reader asks for it.

## When not to use

For a stack of headings that each open a region, use Accordion. For a long region shown in part and faded at its fold, use ShowMore.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Collapsible` | `collapsible` | — |
| `CollapsibleTrigger` | `collapsible-trigger` | — |
| `CollapsibleContent` | `collapsible-content` | — |

## API

### Collapsible

Accepts everything `React.ComponentProps<typeof CollapsiblePrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CollapsibleTrigger

Accepts everything `React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### CollapsibleContent

Accepts everything `React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

## Variants

None.

## State

- `Collapsible`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Collapsible`
- **`asChild`:** `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`

## Guide

Demo `examples/catalog/src/demos/collapsible/overview.tsx`:

```tsx
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@robomous/ui-core";
import { ChevronDownIcon } from "@robomous/ui-core/icons";

const variables = [
  ["MODEL_URI", "s3://models/detector-v3.2"],
  ["CONFIDENCE", "0.45"],
  ["MAX_BATCH", "8"],
  ["CAMERAS", "cam-b07,cam-02,cam-11"],
  ["LOG_LEVEL", "info"],
];

/** A deployment card with its secondary detail folded away: the summary stays, the environment opens on request. */
export default function Overview() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>warehouse-detector</CardTitle>
        <CardDescription>detector-v3.2 on 2 replicas · Monterrey DC-2</CardDescription>
        <CardAction>
          <Badge variant="success">healthy</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Collapsible className="flex flex-col gap-2">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="group/env -ml-2 w-fit">
              Environment variables
              <ChevronDownIcon
                data-icon="inline-end"
                className="transition-transform group-aria-expanded/env:rotate-180"
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <dl className="flex flex-col gap-1.5 rounded-md border p-3 font-mono">
              {variables.map(([name, value]) => (
                <div key={name} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{name}</dt>
                  <dd className="truncate">{value}</dd>
                </div>
              ))}
            </dl>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
```

### Usage

```tsx
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";

export function Hyperparameters() {
  return (
    <Collapsible>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Toggle hyperparameters">
          <ChevronsUpDownIcon />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>batch_size: 32</CollapsibleContent>
    </Collapsible>
  );
}
```

> **Note: It brings no styling at all**
>
> `Collapsible` adds no classes, no chevron and no animation. Give the trigger a real control
> through `asChild`, and give an icon-only trigger an `aria-label`. For a stack of headings that
> already looks finished, use `Accordion`.

### Composition

```text
Collapsible
├─ CollapsibleTrigger
└─ CollapsibleContent
```

### Examples

#### Peek, then expand

Show what matters first and fold away the rest. The trigger can sit anywhere inside the root, not
just beside the content, so a heading row with an icon button is enough. The content leaves the DOM
while closed.

Demo `examples/catalog/src/demos/collapsible/default.tsx`:

```tsx
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";

const visible = [["learning_rate", "3e-4"]];
const folded = [
  ["batch_size", "32"],
  ["epochs", "120"],
  ["weight_decay", "0.01"],
  ["warmup_epochs", "3"],
];

/** Unstyled on purpose: the trigger is whatever button it wraps through `asChild`. */
export default function Default() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">Hyperparameters · run-0419</span>
          <span className="text-muted-foreground tabular-nums">
            {visible.length + folded.length} settings · 1 shown
          </span>
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Toggle hyperparameters">
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <dl className="flex flex-col gap-2 font-mono text-xs">
        {visible.map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 rounded-md border px-3 py-2">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <CollapsibleContent>
        <dl className="flex flex-col gap-2 font-mono text-xs">
          {folded.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-4 rounded-md border px-3 py-2">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  );
}
```

#### Driven by another control

`open` and `onOpenChange` make it controlled, and then no `CollapsibleTrigger` is needed: a
`Switch` can own the state and the region it enables appears with it. Use this for optional
settings that only make sense once switched on.

Demo `examples/catalog/src/demos/collapsible/switch-driven.tsx`:

```tsx
import { Collapsible, CollapsibleContent, Input, Label, Switch } from "@robomous/ui-core";
import { useState } from "react";

/** Controlled with `open`, so any control can drive it: here a Switch reveals the fields it enables. */
export default function SwitchDriven() {
  const [scheduled, setScheduled] = useState(false);

  return (
    <Collapsible
      open={scheduled}
      onOpenChange={setScheduled}
      className="flex w-full max-w-sm flex-col gap-4 rounded-lg border p-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <Label htmlFor="retrain">Scheduled retraining</Label>
          <span className="text-muted-foreground">
            Retrain detector-v3.2 on new annotations from pallet-detection.
          </span>
        </div>
        <Switch id="retrain" checked={scheduled} onCheckedChange={setScheduled} />
      </div>
      <CollapsibleContent className="flex flex-col gap-2">
        <Label htmlFor="cron">Cron expression</Label>
        <Input id="cron" defaultValue="0 3 * * 0" className="font-mono" />
        <span className="text-muted-foreground">Every Sunday at 03:00 UTC.</span>
      </CollapsibleContent>
    </Collapsible>
  );
}
```

#### Nested, as a tree

Every `Collapsible` keeps its own state, so nesting them gives a file tree with no extra wiring.
Style the open state with `aria-expanded` on the trigger, here to turn the chevron, and with
`defaultOpen` to start a branch expanded.

Demo `examples/catalog/src/demos/collapsible/tree.tsx`:

```tsx
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronRightIcon, FileJsonIcon, FolderIcon, ImageIcon } from "@robomous/ui-core/icons";

const splits = [
  { name: "train", files: ["frame-0001.jpg", "frame-0002.jpg", "labels.json"] },
  { name: "val", files: ["frame-0901.jpg", "labels.json"] },
  { name: "test", files: ["frame-1001.jpg", "labels.json"] },
];

/** One Collapsible per folder: each branch keeps its own open state, so nesting needs no extra wiring. */
export default function Tree() {
  return (
    <div className="flex w-full max-w-xs flex-col rounded-lg border p-2 font-mono">
      <span className="px-2 py-1 font-medium">pallet-detection</span>
      <div className="ml-3 flex flex-col border-l pl-2">
        {splits.map((split, index) => (
          <Collapsible key={split.name} defaultOpen={index === 0}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="group/folder w-full justify-start font-mono"
              >
                <ChevronRightIcon
                  data-icon="inline-start"
                  className="transition-transform group-aria-expanded/folder:rotate-90"
                />
                <FolderIcon data-icon="inline-start" />
                {split.name}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className="ml-3 flex flex-col border-l pl-2">
                {split.files.map((file) => {
                  const Icon = file.endsWith(".json") ? FileJsonIcon : ImageIcon;
                  return (
                    <li
                      key={file}
                      className="flex items-center gap-2 px-2 py-1 text-muted-foreground"
                    >
                      <Icon className="size-3.5" />
                      {file}
                    </li>
                  );
                })}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </div>
  );
}
```

#### Disabled

`disabled` on the root stops the trigger and keeps the region closed. The control stays in the
page, so explain beside it what unlocks the section instead of hiding it.

Demo `examples/catalog/src/demos/collapsible/disabled.tsx`:

```tsx
import {
  Badge,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";

/** `disabled` on the root keeps the region shut and the trigger inert; say why nearby. */
export default function Disabled() {
  return (
    <Collapsible disabled className="flex w-full max-w-sm flex-col gap-2 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="flex items-center gap-2 text-sm font-medium">
            Evaluation report
            <Badge variant="info">running</Badge>
          </span>
          <span className="text-muted-foreground">
            Available once run-0419 finishes, about 2h from now.
          </span>
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Toggle evaluation report">
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        Per-class precision and recall for pallet, forklift, person, box and damaged-box.
      </CollapsibleContent>
    </Collapsible>
  );
}
```

### Guidelines

**Do**

- Use it for one optional region, such as advanced settings or a long stack trace.
- Make the trigger a real `Button` through `asChild` and label it when it holds only an icon.
- Show a visible cue for state: rotate a chevron with `aria-expanded` on the trigger.
- Keep the trigger next to the content it controls so the relationship is obvious.

**Don't**

- Don't hide content a reader needs to finish the task.
- Don't stack several collapsibles that behave like headings; that is `Accordion`.
- Don't rely on a trigger with no label or icon change to signal it opens something.
- Don't style by guessing; the open state is `data-state` on the root, trigger and content.

### Accessibility

The trigger is a `button` that sets `aria-expanded` and `aria-controls` for the content it opens,
and the content is removed from the DOM while closed, so assistive tech never reads hidden text.

| Key | Action |
| --- | --- |
| Enter / Space | Opens or closes the region. |
| Tab | Moves focus to the trigger and on to whatever the open region holds. |

## Related

- [Accordion](accordion.md): A stack of headings that each disclose a region. The arrows, Home and End move between them; `type` decides whether one or many stay open.
- [ShowMore](show-more.md): A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
