# HoverCard

> A preview that appears when the pointer rests on its trigger. It is a pointer enhancement, so it must never be the only route to what it shows.

```tsx
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@robomous/ui-core";
```

- **Category:** Overlays
- **Built on:** Radix HoverCard
- **Source:** `src/components/hover-card.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A reader with a mouse hovers a link or a name and gets a glanceable preview, such as a person's name, role and two numbers, that is not needed to finish anything.

## When not to use

For a short label that also opens on focus, use Tooltip. For content with controls, or anything touch readers need, use Popover.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `HoverCard` | — | The root: holds the open state of a hover card. Renders no element; `hover-card` is not in the page. |
| `HoverCardTrigger` | `hover-card-trigger` | — |
| `HoverCardContent` | `hover-card-portal`, `hover-card-content` | — |

## API

### HoverCard

Accepts everything `React.ComponentProps<typeof HoverCardPrimitive.Root>` does, plus:

No props of its own.

### HoverCardTrigger

Accepts everything `React.ComponentProps<typeof HoverCardPrimitive.Trigger>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### HoverCardContent

Accepts everything `React.ComponentProps<typeof HoverCardPrimitive.Content>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `"start" \| "center" \| "end"` | `"center"` | How the surface lines up with its trigger along the edge it opens from. |
| `sideOffset` | `number` | `4` | The gap, in px, between the trigger and the surface. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `HoverCard`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/HoverCard`
- **`asChild`:** `HoverCardTrigger`, `HoverCardContent`

## Guide

Demo `examples/catalog/src/demos/hover-card/overview.tsx`:

```tsx
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

/** The trigger is a real, focusable control; hovering or focusing it opens the card after a short delay. */
export default function Overview() {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="link">Alex Morgan</Button>
      </HoverCardTrigger>
      <HoverCardContent>
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">Alex Morgan</span>
          <span className="text-muted-foreground">Admin</span>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
```

### Usage

```tsx
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

export function Profile() {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="link">@alex.morgan</Button>
      </HoverCardTrigger>
      <HoverCardContent>Admin since 2024.</HoverCardContent>
    </HoverCard>
  );
}
```

> **Warning: The trigger has to work on its own**
>
> Touch screens never open a hover card, and screen readers do not announce its content. Make
> the trigger a link or button that is useful alone, and treat the card as extra context.

### Composition

```text
HoverCard                    openDelay 700ms, closeDelay 300ms by default
├─ HoverCardTrigger
└─ HoverCardContent          w-72 by default; portals itself
```

### Examples

#### A link in a sentence

Any focusable control can open a card, and the content is free-form. Here a link inside a
sentence previews its destination, without a trip to the page. The same pattern works for a
person's name, as in the hero above.

Demo `examples/catalog/src/demos/hover-card/status.tsx`:

```tsx
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

/** Any focusable control can open a card, including a link inside a sentence. */
export default function Status() {
  return (
    <p className="text-sm">
      Read the{" "}
      <HoverCard>
        <HoverCardTrigger asChild>
          <Button variant="link" className="h-auto p-0 text-sm">
            release notes
          </Button>
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">Release notes</span>
            <span className="text-muted-foreground">What changed in the latest version.</span>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      before you update.
    </p>
  );
}
```

#### A preview beside a list

`side` and `align` place the card against the trigger. For a list, `side="right"` with
`align="start"` keeps the preview off the neighbouring rows, so moving down the list never
crosses it.

Demo `examples/catalog/src/demos/hover-card/frame.tsx`:

```tsx
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

const items = ["Item 1", "Item 2", "Item 3"];

/** `side="right"` with `align="start"` keeps the card clear of the list, so the next row stays reachable. */
export default function Frame() {
  return (
    <ul className="flex w-40 flex-col gap-0.5">
      {items.map((item) => (
        <li key={item}>
          <HoverCard>
            <HoverCardTrigger asChild>
              <Button variant="ghost" className="w-full justify-start">
                {item}
              </Button>
            </HoverCardTrigger>
            <HoverCardContent side="right" align="start" className="w-56">
              <span className="font-medium">{item}</span>
            </HoverCardContent>
          </HoverCard>
        </li>
      ))}
    </ul>
  );
}
```

#### Alignment

`align` is `start`, `center` (the default) or `end`. `align="start"` anchors the card to the left
edge of a narrow trigger instead of centring it over the trigger.

Demo `examples/catalog/src/demos/hover-card/run.tsx`:

```tsx
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

const aligns = ["start", "center", "end"] as const;

/** `align` lines the card up with the start, center or end edge of its trigger. */
export default function Run() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {aligns.map((align) => (
        <HoverCard key={align}>
          <HoverCardTrigger asChild>
            <Button variant="outline" className="capitalize">
              {align}
            </Button>
          </HoverCardTrigger>
          <HoverCardContent align={align} className="w-56">
            Aligned to the {align} of the trigger.
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  );
}
```

#### Timing

`openDelay` defaults to 700 ms and `closeDelay` to 300 ms, tuned so a passing pointer does not
trigger the card. For a dense row of triggers, shorten both on the `HoverCard` so the preview keeps
up with the reader.

Demo `examples/catalog/src/demos/hover-card/timing.tsx`:

```tsx
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

/** Defaults are `openDelay` 700 and `closeDelay` 300; a dense row wants them shorter. */
export default function Timing() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <HoverCard>
        <HoverCardTrigger asChild>
          <Button variant="outline">Default delay</Button>
        </HoverCardTrigger>
        <HoverCardContent>Opens after 700 ms and closes after 300 ms.</HoverCardContent>
      </HoverCard>
      <HoverCard openDelay={100} closeDelay={100}>
        <HoverCardTrigger asChild>
          <Button variant="outline">Short delay</Button>
        </HoverCardTrigger>
        <HoverCardContent>Opens and closes after 100 ms.</HoverCardContent>
      </HoverCard>
    </div>
  );
}
```

### Guidelines

**Do**

- Make the trigger a link or button that is useful on its own, with the card as a bonus.
- Keep the content to a glanceable summary: a name, a role, two numbers.
- Shorten `openDelay` for dense rows and leave the defaults for isolated triggers.
- Use `side` so the card opens away from the content the reader will move to next.

**Don't**

- Don't put the only copy of important information or an action inside a card.
- Don't put interactive forms in one; the card closes when the pointer leaves it.
- Don't use it for a short label; a Tooltip is lighter and works on focus.
- Don't rely on it for touch users; it will not open for them.

### Accessibility

Radix opens the card on pointer hover and on keyboard focus, and closes it on blur. Touch input
never opens it, and the content is not announced to screen readers, so anything essential must
live elsewhere on the page.

| Key | Action |
| --- | --- |
| Tab | Focuses the trigger, which opens the card; moving away closes it. |
| Escape | Closes the card. |

## Related

- [Tooltip](tooltip.md): A short label that appears near its trigger on hover or focus. `TooltipProvider` owns the shared `delayDuration`, which defaults to `0` here, and the content inverts with the page.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
