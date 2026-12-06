import * as React from "react";
import { cn } from "cn";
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
        className="pointer-events-none relative flex size-4 shrink-0 rounded-full border border-muted-foreground/80 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:group-not-data-checked/radio-group-item:border-muted-foreground/80 group-focus-visible/radio-group-item:border-ring group-focus-visible/radio-group-item:ring-3 group-focus-visible/radio-group-item:ring-ring/50 group-aria-invalid/radio-group-item:border-destructive group-aria-invalid/radio-group-item:ring-3 group-aria-invalid/radio-group-item:ring-destructive/20 group-aria-invalid/radio-group-item:group-aria-checked/radio-group-item:border-primary dark:bg-input/30 dark:group-aria-invalid/radio-group-item:border-destructive/50 dark:group-aria-invalid/radio-group-item:ring-destructive/40 group-data-checked/radio-group-item:border-primary group-data-checked/radio-group-item:bg-primary group-data-checked/radio-group-item:text-primary-foreground group-has-[:focus-visible]/field-label:group-data-checked/radio-group-item:border-primary dark:group-data-checked/radio-group-item:bg-primary"
      >
        <RadioGroupPrimitive.Indicator
          data-slot="radio-group-indicator"
          className="flex size-4 items-center justify-center"
        >
          <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground" />
        </RadioGroupPrimitive.Indicator>
      </span>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
