import * as React from "react";
import { cn } from "@/lib/utils";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid w-full gap-3", className)}
      {...props}
    />
  );
}

/**
 * The control is a 24px button with the 16px circle drawn inside it, because WCAG 2.5.8 measures
 * the element that takes the press. A negative margin gives the 4px back to the layout, so the
 * circle sits where it always did. `className` lands on the button, so it takes layout (margin,
 * alignment); the circle is drawn from the button's state.
 *
 * Chosen, the circle fills with `selection`, and a hover over it (or over its `Field`) mixes 10%
 * of `foreground` into the fill (darker in light, lighter in dark); an unchosen circle does not
 * change on hover. Invalid, an unchosen circle takes a destructive edge and a chosen one keeps its
 * fill; both wear the destructive ring, and their focus glow turns destructive. Focus is the soft
 * focus in the selection blue: the edge turns `selection` and `focus-ring-selection` glows outside
 * it. A press gives the circle a little (none under reduced motion).
 */
function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  // The unchecked box is the only thing that says a control is there, so its
  // edge clears 3:1 against the page (WCAG 1.4.11): muted ink at 80%, not the
  // input hairline, which is 1.25:1 on white.
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative -m-1 flex size-6 shrink-0 items-center justify-center outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span
        data-slot="radio-group-circle"
        className="pointer-events-none relative flex size-4 shrink-0 rounded-full border border-muted-foreground/80 transition-transform duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-enabled/radio-group-item:group-active/radio-group-item:scale-92 dark:group-data-unchecked/radio-group-item:bg-input/30 group-data-checked/radio-group-item:border-selection group-data-checked/radio-group-item:bg-selection group-data-checked/radio-group-item:text-selection-foreground group-enabled/radio-group-item:group-hover/radio-group-item:group-data-checked/radio-group-item:border-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-enabled/radio-group-item:group-hover/radio-group-item:group-data-checked/radio-group-item:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-hover/field:group-enabled/radio-group-item:group-data-checked/radio-group-item:border-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-hover/field:group-enabled/radio-group-item:group-data-checked/radio-group-item:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-focus-visible/radio-group-item:border-selection group-focus-visible/radio-group-item:focus-ring-selection group-aria-invalid/radio-group-item:group-data-unchecked/radio-group-item:border-destructive group-aria-invalid/radio-group-item:ring-2 group-aria-invalid/radio-group-item:ring-destructive/20 dark:group-aria-invalid/radio-group-item:group-data-unchecked/radio-group-item:border-destructive/50 dark:group-aria-invalid/radio-group-item:ring-destructive/40 group-aria-invalid/radio-group-item:group-focus-visible/radio-group-item:ring-3 group-aria-invalid/radio-group-item:group-focus-visible/radio-group-item:ring-destructive/30 dark:group-aria-invalid/radio-group-item:group-focus-visible/radio-group-item:ring-destructive/30 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:group-data-unchecked/radio-group-item:border-muted-foreground/80"
      >
        {/* Always mounted, so choosing is a transition and not an animation that would replay on
            every mount: the dot scales in from 0.6 with opacity in 150ms when the item turns
            checked, and is gone on the same frame when another is chosen. */}
        <RadioGroupPrimitive.Indicator
          forceMount
          data-slot="radio-group-indicator"
          className="flex size-4 items-center justify-center"
        >
          <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 scale-60 rounded-full bg-selection-foreground opacity-0 group-data-checked/radio-group-item:scale-100 group-data-checked/radio-group-item:opacity-100 group-data-checked/radio-group-item:transition-[scale,opacity] group-data-checked/radio-group-item:duration-150 group-data-checked/radio-group-item:ease-[cubic-bezier(0.23,1,0.32,1)]" />
        </RadioGroupPrimitive.Indicator>
      </span>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
