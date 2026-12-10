# Tabs

> Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants } from "@robomous/ui-core";
```

- **Category:** Navigation
- **Built on:** Radix Tabs
- **Source:** `src/components/tabs.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Panels share one region and the reader looks at one at a time, such as the Metrics and Logs sections of a page.

## When not to use

For stacked sections that can be open together, use Accordion. For a set of options rather than panels, use ToggleGroup.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Tabs` | `tabs` | — |
| `TabsList` | `tabs-list` | — |
| `TabsTrigger` | `tabs-trigger` | — |
| `TabsContent` | `tabs-content` | — |

Also exported: `tabsListVariants`.

## API

### Tabs

Accepts everything `React.ComponentProps<typeof TabsPrimitive.Root>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | How the list and its panels are laid out. Radix also announces it as `aria-orientation` on the list and uses it to pick the keys: ArrowLeft and ArrowRight when horizontal, ArrowUp and ArrowDown when vertical. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TabsList

Accepts everything `React.ComponentProps<typeof TabsPrimitive.List>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"default" \| "line"` | `"default"` | `default` sets the triggers on a muted track; `line` removes the track and underlines the active trigger. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TabsTrigger

Accepts everything `React.ComponentProps<typeof TabsPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TabsContent

Accepts everything `React.ComponentProps<typeof TabsPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `TabsList` `variant`: `default` (default), `line`

## State

- `Tabs`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Tabs`
- **`asChild`:** `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`

## Guide

Demo `examples/catalog/src/demos/tabs/overview.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** One row of triggers switches between panels that share the region below it. */
export default function Overview() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-md">
      <TabsList aria-label="Settings sections">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="pt-2 text-muted-foreground">
        Content for the account panel.
      </TabsContent>
      <TabsContent value="security" className="pt-2 text-muted-foreground">
        Content for the security panel.
      </TabsContent>
      <TabsContent value="billing" className="pt-2 text-muted-foreground">
        Content for the billing panel.
      </TabsContent>
    </Tabs>
  );
}
```

### Usage

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

export function Sections() {
  return (
    <Tabs defaultValue="account">
      <TabsList aria-label="Sections">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>
      <TabsContent value="account">Content for the account panel.</TabsContent>
      <TabsContent value="security">Content for the security panel.</TabsContent>
    </Tabs>
  );
}
```

> **Note: Name the list, match the values**
>
> `TabsList` has no visible label, so give it an `aria-label` describing what it switches between.
> Each `TabsTrigger` is paired with its panel by `value`, so a trigger whose value has no matching
> `TabsContent` selects an empty region.

### Composition

```text
Tabs
├─ TabsList
│  └─ TabsTrigger
└─ TabsContent
```

### Examples

#### Variants

`default` raises the active trigger on a muted track: it reads as a segmented control and suits
a short set in a card or a toolbar. `line` clears the track and underlines the active trigger,
which is the quieter choice for the main sections of a page.

Demo `examples/catalog/src/demos/tabs/variants.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `default` raises the active trigger on a muted track; `line` clears the track and underlines it instead. */
export default function Variants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <Tabs defaultValue="account">
        <TabsList aria-label="Default variant">
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>
        <TabsContent value="account" className="pt-2 text-muted-foreground">
          Content for the account panel.
        </TabsContent>
        <TabsContent value="security" className="pt-2 text-muted-foreground">
          Content for the security panel.
        </TabsContent>
        <TabsContent value="billing" className="pt-2 text-muted-foreground">
          Content for the billing panel.
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="account">
        <TabsList variant="line" aria-label="Line variant" className="w-full">
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>
        <TabsContent value="account" className="pt-2 text-muted-foreground">
          Content for the account panel.
        </TabsContent>
        <TabsContent value="security" className="pt-2 text-muted-foreground">
          Content for the security panel.
        </TabsContent>
        <TabsContent value="billing" className="pt-2 text-muted-foreground">
          Content for the billing panel.
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

#### With icons

An icon with `data-icon="inline-start"` leads the label and the trigger trims its padding on that
side. Use it when the sections are kinds of view and a glyph speeds up scanning; keep the words,
since the icons alone are rarely enough.

Demo `examples/catalog/src/demos/tabs/with-icons.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";
import { ImageIcon, ListIcon, VideoIcon } from "@robomous/ui-core/icons";

/** An icon with `data-icon="inline-start"` leads a label and trims the padding on its side. */
export default function WithIcons() {
  return (
    <Tabs defaultValue="images" className="w-full max-w-md">
      <TabsList aria-label="View">
        <TabsTrigger value="images">
          <ImageIcon data-icon="inline-start" />
          Images
        </TabsTrigger>
        <TabsTrigger value="videos">
          <VideoIcon data-icon="inline-start" />
          Videos
        </TabsTrigger>
        <TabsTrigger value="list">
          <ListIcon data-icon="inline-start" />
          List
        </TabsTrigger>
      </TabsList>
      <TabsContent value="images" className="pt-2 text-muted-foreground">
        Content for the images panel.
      </TabsContent>
      <TabsContent value="videos" className="pt-2 text-muted-foreground">
        Content for the videos panel.
      </TabsContent>
      <TabsContent value="list" className="pt-2 text-muted-foreground">
        Content for the list panel.
      </TabsContent>
    </Tabs>
  );
}
```

#### Vertical

`orientation="vertical"` places `TabsList` beside its panels. The triggers fill the list's width
and left-align their labels, and the `line` underline moves to the trailing edge. The list is
announced as vertical and answers to ArrowUp and ArrowDown instead of ArrowLeft and ArrowRight. It
suits a settings page with a few sections and a lot of room.

Demo `examples/catalog/src/demos/tabs/vertical.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `orientation="vertical"` puts the list beside its panels; triggers fill the list's width and align left. */
export default function Vertical() {
  return (
    <Tabs defaultValue="account" orientation="vertical" className="w-full max-w-md gap-6">
      <TabsList aria-label="Sections" className="w-32 shrink-0">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="text-muted-foreground">
        Content for the account panel.
      </TabsContent>
      <TabsContent value="security" className="text-muted-foreground">
        Content for the security panel.
      </TabsContent>
      <TabsContent value="billing" className="text-muted-foreground">
        Content for the billing panel.
      </TabsContent>
    </Tabs>
  );
}
```

#### Controlled

Pass `value` and `onValueChange` when something outside the list has to move the selection, such as
a Next button. The tabs stay clickable, so a reader can still jump back.

Demo `examples/catalog/src/demos/tabs/controlled.tsx`:

```tsx
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";
import { ArrowRightIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** `value` and `onValueChange` let something outside the list, here a button, move the selection. */
export default function Controlled() {
  const [value, setValue] = useState("tab-1");

  return (
    <Tabs value={value} onValueChange={setValue} className="w-full max-w-md">
      <TabsList aria-label="Steps">
        <TabsTrigger value="tab-1">Tab 1</TabsTrigger>
        <TabsTrigger value="tab-2">Tab 2</TabsTrigger>
        <TabsTrigger value="tab-3">Tab 3</TabsTrigger>
      </TabsList>
      <TabsContent value="tab-1" className="flex flex-col items-start gap-3 pt-2">
        <p className="text-muted-foreground">Content for tab 1.</p>
        <Button size="sm" onClick={() => setValue("tab-2")}>
          Next
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </TabsContent>
      <TabsContent value="tab-2" className="flex flex-col items-start gap-3 pt-2">
        <p className="text-muted-foreground">Content for tab 2.</p>
        <Button size="sm" onClick={() => setValue("tab-3")}>
          Next
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </TabsContent>
      <TabsContent value="tab-3" className="pt-2 text-muted-foreground">
        Content for tab 3.
      </TabsContent>
    </Tabs>
  );
}
```

#### Manual activation

By default a trigger activates the moment it receives focus, so arrowing across the row shows
every panel in turn. When a panel is costly to render or load, set `activationMode="manual"`: the
arrow keys then only move focus, and Enter or Space opens the panel.

Demo `examples/catalog/src/demos/tabs/manual.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `activationMode="manual"` makes the arrow keys only move focus; Enter or Space opens the panel. */
export default function Manual() {
  return (
    <Tabs defaultValue="account" activationMode="manual" className="w-full max-w-md">
      <TabsList aria-label="Manual activation">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="pt-2 text-muted-foreground">
        Content for the account panel.
      </TabsContent>
      <TabsContent value="security" className="pt-2 text-muted-foreground">
        Content for the security panel.
      </TabsContent>
      <TabsContent value="billing" className="pt-2 text-muted-foreground">
        Content for the billing panel.
      </TabsContent>
    </Tabs>
  );
}
```

#### Disabled

A `disabled` trigger stays in the row, dimmed and unselectable, so the set of sections doesn't
shift under the reader. Use it for a section that exists but is not available yet.

Demo `examples/catalog/src/demos/tabs/disabled.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `disabled` on a single `TabsTrigger` dims it and blocks selection without removing it from the row. */
export default function Disabled() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-md">
      <TabsList aria-label="Disabled trigger">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          Billing
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="pt-2 text-muted-foreground">
        Content for the account panel.
      </TabsContent>
      <TabsContent value="security" className="pt-2 text-muted-foreground">
        Content for the security panel.
      </TabsContent>
    </Tabs>
  );
}
```

### Guidelines

**Do**

- Keep labels short nouns that name the section, such as Metrics or Logs.
- Show three to six tabs in a row, and keep their order stable.
- Use `variant="line"` for a page's main sections and `default` for a compact switch inside a card.
- Give `TabsList` an `aria-label`.

**Don't**

- Don't use tabs for steps that must happen in order; show progress instead.
- Don't put actions in a tab label; a tab shows content, it does not run anything.
- Don't nest tabs inside tabs.
- Don't hide content a reader needs to compare; panels show one at a time.

### Accessibility

Radix Tabs gives the list `role="tablist"`, each trigger `role="tab"` with `aria-selected`, and each
panel `role="tabpanel"` linked back to its trigger. `orientation` reaches the list as
`aria-orientation`, so a vertical list is announced as one. The list is one tab stop with roving
focus, and the active panel is the next stop after it.

| Key | Action |
| --- | --- |
| Tab | Moves focus into the list on the active trigger, then on to its panel. |
| ArrowLeft / ArrowRight | Moves focus between triggers in a horizontal list, and selects them unless activation is manual. |
| ArrowUp / ArrowDown | Does the same in a vertical list. Each pair is ignored in the other orientation. |
| Home / End | Moves focus to the first or last trigger. |
| Enter / Space | Selects the focused trigger when activation is manual. |

## Related

- [ToggleGroup](toggle-group.md): A set of Toggles that share one selection model. `type="single"` behaves like radios you can clear, `type="multiple"` like independent pressed buttons.
- [Accordion](accordion.md): A stack of headings that each disclose a region. The arrows, Home and End move between them; `type` decides whether one or many stay open.
- [Sidebar](sidebar.md): The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.
- [Breadcrumb](breadcrumb.md): A trail of links ending in the page you're on. The last crumb is a `BreadcrumbPage`, not a link, and the separators between crumbs are decorative.
