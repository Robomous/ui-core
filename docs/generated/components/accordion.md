# Accordion

> A stack of headings that each disclose a region. The arrows, Home and End move between them; `type` decides whether one or many stay open.

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** Radix Accordion
- **Source:** `src/components/accordion.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

A page has several sections the reader opens one at a time, such as an FAQ or a list of settings, and showing them all at once would run too long.

## When not to use

For one optional region, use Collapsible. For panels that share one area and show one at a time, use Tabs.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Accordion` | `accordion` | — |
| `AccordionItem` | `accordion-item` | — |
| `AccordionTrigger` | `accordion-header`, `accordion-trigger`, `accordion-trigger-icon` | The button that opens and closes its item, inside a heading (`<h3>` unless `headingLevel` says otherwise). The heading carries `data-slot="accordion-header"`. |
| `AccordionContent` | `accordion-content` | — |

## API

### Accordion

Accepts everything `React.ComponentProps<typeof AccordionPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AccordionItem

Accepts everything `React.ComponentProps<typeof AccordionPrimitive.Item>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AccordionTrigger

Accepts everything `React.ComponentProps<typeof AccordionPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of the heading that wraps the button, 1 to 6. Pick the one that follows the heading above the accordion, so the page outline has no gap: under an `<h2>` section, use 3 (the default); under an `<h3>`, use 4. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### AccordionContent

Accepts everything `React.ComponentProps<typeof AccordionPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
  Label,
  Switch,
} from "@robomous/ui-core";

/** Sections are headings, one is open, and the open one can hold real controls. */
export default function Overview() {
  return (
    <Accordion type="single" collapsible defaultValue="item-3" className="w-full max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>Section 1</AccordionTrigger>
        <AccordionContent>Content for the first section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Section 2</AccordionTrigger>
        <AccordionContent>Content for the second section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Section 3</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="accordion-option-1">Option 1</Label>
              <Switch id="accordion-option-1" size="sm" defaultChecked />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="accordion-option-2">Option 2</Label>
              <Switch id="accordion-option-2" size="sm" />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

### Usage

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@robomous/ui-core";

export function Details() {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="item-1">
        <AccordionTrigger>Section 1</AccordionTrigger>
        <AccordionContent>Content for the first section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Section 2</AccordionTrigger>
        <AccordionContent>Content for the second section.</AccordionContent>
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@robomous/ui-core";

/** `type="single" collapsible`: one region open at a time, and the open one closes again. */
export default function Default() {
  return (
    <Accordion type="single" collapsible defaultValue="item-2" className="w-full max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>Section 1</AccordionTrigger>
        <AccordionContent>Content for the first section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Section 2</AccordionTrigger>
        <AccordionContent>Content for the second section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Section 3</AccordionTrigger>
        <AccordionContent>Content for the third section.</AccordionContent>
      </AccordionItem>
    </Accordion>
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
  Checkbox,
  Label,
} from "@robomous/ui-core";

const options = ["Option 1", "Option 2", "Option 3"];

/** `type="multiple"`: every region opens independently, and a disabled item stays shut. */
export default function Multiple() {
  return (
    <Accordion type="multiple" defaultValue={["item-1", "item-2"]} className="w-full max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>Section 1</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-2">
          {options.map((option, index) => (
            <div key={option} className="flex items-center gap-2">
              <Checkbox id={`accordion-one-${index}`} defaultChecked={index === 0} />
              <Label htmlFor={`accordion-one-${index}`}>{option}</Label>
            </div>
          ))}
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Section 2</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-2">
          {options.map((option, index) => (
            <div key={option} className="flex items-center gap-2">
              <Checkbox id={`accordion-two-${index}`} />
              <Label htmlFor={`accordion-two-${index}`}>{option}</Label>
            </div>
          ))}
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3" disabled>
        <AccordionTrigger>Section 3 (disabled)</AccordionTrigger>
        <AccordionContent>Content for the third section.</AccordionContent>
      </AccordionItem>
    </Accordion>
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

const values = ["item-1", "item-2", "item-3"];

/** Controlled with `value` and `onValueChange`, so buttons outside the accordion can open or close every section. */
export default function Controlled() {
  const [open, setOpen] = useState<string[]>(["item-1"]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={open.length === values.length}
          onClick={() => setOpen(values)}
        >
          Expand all
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={open.length === 0}
          onClick={() => setOpen([])}
        >
          Collapse all
        </Button>
      </div>
      <Accordion type="multiple" value={open} onValueChange={setOpen}>
        {values.map((value, index) => (
          <AccordionItem key={value} value={value}>
            <AccordionTrigger>Section {index + 1}</AccordionTrigger>
            <AccordionContent>Content for section {index + 1}.</AccordionContent>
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

/** Wrap the label and a Badge in one element so the chevron stays at the edge. */
export default function WithStatus() {
  return (
    <Accordion type="single" collapsible defaultValue="item-2" className="w-full max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>
          <span className="flex flex-1 items-center gap-2">
            Section 1<Badge variant="success">Passed</Badge>
          </span>
        </AccordionTrigger>
        <AccordionContent>Content for the first section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>
          <span className="flex flex-1 items-center gap-2">
            Section 2<Badge variant="warning">Warning</Badge>
          </span>
        </AccordionTrigger>
        <AccordionContent>Content for the second section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>
          <span className="flex flex-1 items-center gap-2">
            Section 3<Badge variant="destructive">Failed</Badge>
          </span>
        </AccordionTrigger>
        <AccordionContent>Content for the third section.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

#### Heading level

Each trigger sits in an `<h3>` (with `data-slot="accordion-header"`), which is right under an
`<h2>` section. Under another heading, pass `headingLevel` (1 to 6) to `AccordionTrigger` so the
outline has no gap: under an `<h3>`, use `4`. Set it on every trigger of the accordion, so they
stay at one level.

Demo `examples/catalog/src/demos/accordion/heading-level.tsx`:

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@robomous/ui-core";

/**
 * `headingLevel` follows the heading above the accordion. Under this `<h3>` the triggers are
 * `<h4>`, so the outline has no gap and none repeats a level.
 */
export default function HeadingLevel() {
  return (
    <section className="flex w-full max-w-md flex-col gap-2">
      <h3 className="text-sm font-medium">Project settings</h3>
      <Accordion type="single" collapsible>
        <AccordionItem value="general">
          <AccordionTrigger headingLevel={4}>General</AccordionTrigger>
          <AccordionContent>Project name and description.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="export">
          <AccordionTrigger headingLevel={4}>Export</AccordionTrigger>
          <AccordionContent>Formats and splits.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
```

### Guidelines

**Do**

- Use short, noun-like trigger labels a reader can scan: "Firmware", not "Learn about firmware".
- Pick `single` when sections compete for space and `multiple` when they get compared.
- Open the one section most readers need with `defaultValue`.
- Keep triggers as plain headings, and let one wrapper element carry any badge.
- Set `headingLevel` to follow the heading above the accordion; the default is 3.

**Don't**

- Don't hide content everyone needs to complete a task; show it.
- Don't nest accordions inside accordions.
- Don't put interactive controls inside a trigger; it is already a button.
- Don't use it for a single disclosure; that is `Collapsible`.

### Accessibility

Each trigger is a `button` inside a heading (`h3` unless `headingLevel` says otherwise), with `aria-expanded` and `aria-controls`; each content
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

- [Collapsible](collapsible.md): One trigger and one region that opens and closes without moving what follows in one frame, for a disclosure that is not a stack of headings.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [ShowMore](show-more.md): A long region shown in part, faded at its fold, with one control on a hairline to reveal the rest. It opens and closes by animating its height, and keeps the control where the reader is.
- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
