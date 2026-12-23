import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { CheckIcon, MinusIcon } from "lucide-react";

/**
 * `checked="indeterminate"` is `data-state="indeterminate"`, which shadcn's `data-checked` variant
 * does not match, so the fill is written for "not unchecked": an indeterminate box is filled like a
 * checked one, with a dash instead of the tick, so a partly chosen select-all never reads as fully
 * chosen.
 *
 * Checked, the box fills with `selection`, and a hover over it (or over its `Field`) mixes 10% of
 * `foreground` into the fill (darker in light, lighter in dark); an unchecked box does not change
 * on hover. Invalid, an unchecked box takes a destructive edge and a checked one keeps its fill;
 * both wear the destructive ring, and their focus glow turns destructive. Focus is the soft focus
 * in the selection blue: the edge turns `selection` and `focus-ring-selection` glows outside it. A
 * press gives the box a little (pointer and Space; none under reduced motion).
 *
 * The control is a 24px button with the 16px box drawn inside it, because WCAG 2.5.8 measures the
 * element that takes the press. A negative margin gives the 4px back to the layout, so the box
 * sits where it always did. `className` lands on the button, so it takes layout (margin,
 * alignment); the box is drawn from the button's state.
 */
function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  // The unchecked box is the only thing that says a control is there, so its
  // edge clears 3:1 against the page (WCAG 1.4.11): muted ink at 80%, not the
  // input hairline, which is 1.25:1 on white.
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group/checkbox relative -m-1 flex size-6 shrink-0 items-center justify-center outline-none group-has-disabled/field:opacity-50 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span
        data-slot="checkbox-box"
        className="pointer-events-none flex size-4 shrink-0 items-center justify-center rounded-mark border border-muted-foreground/80 transition-transform duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-enabled/checkbox:group-active/checkbox:scale-92 dark:group-data-unchecked/checkbox:bg-input/30 group-not-data-unchecked/checkbox:border-selection group-not-data-unchecked/checkbox:bg-selection group-not-data-unchecked/checkbox:text-selection-foreground group-enabled/checkbox:group-hover/checkbox:group-not-data-unchecked/checkbox:border-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-enabled/checkbox:group-hover/checkbox:group-not-data-unchecked/checkbox:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-hover/field:group-enabled/checkbox:group-not-data-unchecked/checkbox:border-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-hover/field:group-enabled/checkbox:group-not-data-unchecked/checkbox:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] group-focus-visible/checkbox:border-selection group-focus-visible/checkbox:focus-ring-selection group-aria-invalid/checkbox:group-data-unchecked/checkbox:border-destructive group-aria-invalid/checkbox:ring-2 group-aria-invalid/checkbox:ring-destructive/20 dark:group-aria-invalid/checkbox:group-data-unchecked/checkbox:border-destructive/50 dark:group-aria-invalid/checkbox:ring-destructive/40 group-aria-invalid/checkbox:group-focus-visible/checkbox:ring-3 group-aria-invalid/checkbox:group-focus-visible/checkbox:ring-destructive/30 dark:group-aria-invalid/checkbox:group-focus-visible/checkbox:ring-destructive/30 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:group-data-unchecked/checkbox:border-muted-foreground/80"
      >
        {/* Always mounted, so checking is a transition and not an animation that would replay on
            every mount: the tick is clipped away while unchecked and revealed from the left in
            150ms when the state turns checked or indeterminate. Unchecking clips it on the same
            frame. The state is already set when the reveal starts, so nothing waits for it. */}
        <CheckboxPrimitive.Indicator
          forceMount
          data-slot="checkbox-indicator"
          className="grid place-content-center text-current transition-[clip-path] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [clip-path:inset(0_0_0_0)] data-unchecked:[clip-path:inset(0_100%_0_0)] data-unchecked:transition-none [&>svg]:size-3.5"
        >
          <CheckIcon className="group-data-[state=indeterminate]/checkbox:hidden" />
          <MinusIcon className="hidden group-data-[state=indeterminate]/checkbox:block" />
        </CheckboxPrimitive.Indicator>
      </span>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
