import * as React from "react";
import { cn } from "cn";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { CheckIcon, MinusIcon } from "lucide-react";

/**
 * `checked="indeterminate"` is `data-state="indeterminate"`, which shadcn's `data-checked` variant
 * does not match, so it is spelled as a bracket here: filled like checked, with a dash instead of
 * the tick, so a partly chosen select-all never reads as fully chosen.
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
        className="pointer-events-none flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-muted-foreground/80 transition-shadow group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:group-not-data-checked/checkbox:border-muted-foreground/80 group-focus-visible/checkbox:border-ring group-focus-visible/checkbox:ring-2 group-focus-visible/checkbox:ring-ring/30 group-aria-invalid/checkbox:border-destructive group-aria-invalid/checkbox:ring-2 group-aria-invalid/checkbox:ring-destructive/20 group-aria-invalid/checkbox:group-aria-checked/checkbox:border-primary dark:bg-input/30 dark:group-aria-invalid/checkbox:border-destructive/50 dark:group-aria-invalid/checkbox:ring-destructive/40 group-data-checked/checkbox:border-primary group-data-checked/checkbox:bg-primary group-data-checked/checkbox:text-primary-foreground group-has-[:focus-visible]/field-label:group-data-checked/checkbox:border-primary dark:group-data-checked/checkbox:bg-primary group-data-[state=indeterminate]/checkbox:border-primary group-data-[state=indeterminate]/checkbox:bg-primary group-data-[state=indeterminate]/checkbox:text-primary-foreground dark:group-data-[state=indeterminate]/checkbox:bg-primary"
      >
        <CheckboxPrimitive.Indicator
          data-slot="checkbox-indicator"
          className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
        >
          <CheckIcon className="group-data-[state=indeterminate]/checkbox:hidden" />
          <MinusIcon className="hidden group-data-[state=indeterminate]/checkbox:block" />
        </CheckboxPrimitive.Indicator>
      </span>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
