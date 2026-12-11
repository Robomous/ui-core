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
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CollapsibleTrigger

Accepts everything `React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### CollapsibleContent

Accepts everything `React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronDownIcon } from "@robomous/ui-core/icons";

/** One trigger and one region; a chevron turns with `aria-expanded` on the trigger. */
export default function Overview() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col gap-2">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className="group/toggle w-fit">
          Show details
          <ChevronDownIcon
            data-icon="inline-end"
            className="transition-transform group-aria-expanded/toggle:rotate-180"
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="rounded-md border p-3">The content stays out of the page until it opens.</p>
      </CollapsibleContent>
    </Collapsible>
  );
}
```

### Usage

```tsx
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";

export function Details() {
  return (
    <Collapsible>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Toggle details">
          <ChevronsUpDownIcon />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>The content to reveal.</CollapsibleContent>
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

/** The trigger can sit anywhere inside the root, here beside a heading row. */
export default function Default() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">3 items</span>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Toggle items">
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-3 py-2">Item 1</div>
      <CollapsibleContent className="flex flex-col gap-2">
        <div className="rounded-md border px-3 py-2">Item 2</div>
        <div className="rounded-md border px-3 py-2">Item 3</div>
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

/** Controlled with `open`, so any control can drive it: here a Switch reveals the field it enables. */
export default function SwitchDriven() {
  const [enabled, setEnabled] = useState(false);

  return (
    <Collapsible
      open={enabled}
      onOpenChange={setEnabled}
      className="flex w-full max-w-sm flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="collapsible-notifications">Notifications</Label>
        <Switch id="collapsible-notifications" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <CollapsibleContent className="flex flex-col gap-2">
        <Label htmlFor="collapsible-email">Email</Label>
        <Input id="collapsible-email" type="email" placeholder="name@example.com" />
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
import { ChevronRightIcon, FileIcon, FolderIcon } from "@robomous/ui-core/icons";

const folders = [
  { name: "Folder 1", files: ["File 1.txt", "File 2.txt"] },
  { name: "Folder 2", files: ["File 3.txt"] },
  { name: "Folder 3", files: ["File 4.txt"] },
];

/** One Collapsible per folder: each branch keeps its own open state, and `defaultOpen` starts one expanded. */
export default function Tree() {
  return (
    <div className="flex w-full max-w-xs flex-col">
      {folders.map((folder, index) => (
        <Collapsible key={folder.name} defaultOpen={index === 0}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="group/folder w-full justify-start">
              <ChevronRightIcon
                data-icon="inline-start"
                className="transition-transform group-aria-expanded/folder:rotate-90"
              />
              <FolderIcon data-icon="inline-start" />
              {folder.name}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="ml-3 flex flex-col border-l pl-2">
              {folder.files.map((file) => (
                <li key={file} className="flex items-center gap-2 px-2 py-1 text-muted-foreground">
                  <FileIcon className="size-3.5" />
                  {file}
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}
```

#### Disabled

`disabled` on the root stops the trigger and keeps the region closed. The control stays in the
page, so explain beside it what unlocks the section instead of hiding it.

Demo `examples/catalog/src/demos/collapsible/disabled.tsx`:

```tsx
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronsUpDownIcon } from "@robomous/ui-core/icons";

/** `disabled` on the root keeps the region shut and the trigger inert; say why nearby. */
export default function Disabled() {
  return (
    <Collapsible disabled className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">Report</span>
          <span className="text-muted-foreground">Available once the export finishes.</span>
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Toggle report">
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>The report content.</CollapsibleContent>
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
- [ShowMore](show-more.md): A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest. It opens and closes by animating its height, and keeps the control where the reader is.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
