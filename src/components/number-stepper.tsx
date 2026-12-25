"use client";

import * as React from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react";
import { MinusIcon, PlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { InputGroup, InputGroupButton, InputGroupInput } from "./input-group.js";

/**
 * A single-line number field with a decrement and an increment button, a step, bounds, and parsing
 * that follows the locale. It is Base UI's `NumberField` drawn as an `InputGroup`, so a unit or a
 * label is a child composed with `InputGroupAddon` and `InputGroupText`.
 *
 * The root takes the primitive's props as they are: `value` / `defaultValue` and `onValueChange` /
 * `onValueCommitted` (the number, or `null` when the field is empty), `min`, `max`, `step`,
 * `smallStep`, `largeStep`, `snapOnStep`, `allowOutOfRange`, `format` (`Intl.NumberFormatOptions`,
 * for a percentage or a unit), `locale`, `disabled`, `readOnly`, `required`, `name` and `id`. `id`
 * is the id of the input, so a `<label htmlFor>` names it. `className` lands on the root. The
 * field does not fill its column: the control is as wide as its content, `[ - | 12 | + ]`, and the
 * root is capped at `max-w-44` (11rem); the input is sized by its value between 5ch and 11ch. To
 * fill a column, give the root `max-w-none *:grow` and the input `flex-1 max-w-none`. Uncontrolled,
 * a form reset puts the value back to
 * `defaultValue`; controlled, the parent owns the reset.
 */
function NumberStepper({
  className,
  children,
  value: valueProp,
  defaultValue,
  onValueChange,
  form,
  ref,
  step = 1,
  smallStep = 0.1,
  largeStep = 10,
  snapOnStep = false,
  allowOutOfRange = false,
  allowWheelScrub = false,
  ...props
}: NumberFieldPrimitive.Root.Props) {
  // The primitive resets nothing on `form.reset()`. The uncontrolled value is therefore held here
  // and handed down as a controlled one, so a reset can put it back to `defaultValue`.
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  // Stable between renders, or React would detach and attach the caller's `ref` on every render.
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const [draft, setDraft] = React.useState<number | null>(defaultValue ?? null);
  const controlled = valueProp !== undefined;

  React.useEffect(() => {
    if (controlled) return;
    const owner =
      form === undefined ? rootRef.current?.closest("form") : document.getElementById(form);
    if (!(owner instanceof HTMLFormElement)) return;
    const reset = () => setDraft(defaultValue ?? null);
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [controlled, defaultValue, form]);

  return (
    <NumberFieldPrimitive.Root
      data-slot="number-stepper"
      ref={setRef}
      value={controlled ? valueProp : draft}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!controlled && !details.isCanceled) setDraft(next);
      }}
      form={form}
      step={step}
      smallStep={smallStep}
      largeStep={largeStep}
      snapOnStep={snapOnStep}
      allowOutOfRange={allowOutOfRange}
      allowWheelScrub={allowWheelScrub}
      className={cn("flex w-fit max-w-44 min-w-0", className)}
      {...props}
    >
      <NumberFieldPrimitive.Group
        render={
          <InputGroup
            variant="outline"
            className="w-auto has-[[data-slot=number-stepper-input]:focus-visible]:border-focus-edge has-[[data-slot=number-stepper-input]:focus-visible]:focus-ring-field has-[[data-slot=number-stepper-input][aria-invalid=true]:focus-visible]:ring-3 has-[[data-slot=number-stepper-input][aria-invalid=true]:focus-visible]:ring-destructive/30"
          />
        }
      >
        {children}
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  );
}

/**
 * The text field. Name it with `aria-label`, or with a `<label htmlFor>` that matches the root's
 * `id`. Set `aria-invalid` and `aria-describedby` at the call site; the group draws the invalid
 * ring. Arrow Up and Arrow Down step, with Shift by `largeStep` and with Alt by `smallStep`; Home
 * and End jump to `min` and `max` when they are set. Enter and blur commit what was typed. It is
 * sized by its value, between 5ch and 11ch; give it `flex-1` and `max-w-none` to make it fill.
 */
function NumberStepperInput({ className, onKeyDown, ...props }: NumberFieldPrimitive.Input.Props) {
  return (
    <NumberFieldPrimitive.Input
      data-slot="number-stepper-input"
      render={<InputGroupInput />}
      className={cn(
        "w-auto max-w-[11ch] min-w-[5ch] flex-initial text-center tabular-nums field-sizing-content",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // Base UI commits a typed value on blur only; Enter is left to the browser. Committing on
        // Enter too means `onValueCommitted` fires, a value out of range is clamped in the text,
        // and a surrounding form submits what the field shows. Blurring and focusing the input
        // again is the one way to run the primitive's own commit from outside it.
        if (
          event.key === "Enter" &&
          !event.defaultPrevented &&
          !event.nativeEvent.isComposing &&
          // Safari reports the Enter that ends an IME composition with `isComposing` false and
          // `which` 229 (https://bugs.webkit.org/show_bug.cgi?id=165004); Base UI tests the same.
          event.which !== 229 &&
          !event.currentTarget.readOnly
        ) {
          const input = event.currentTarget;
          input.blur();
          input.focus();
        }
      }}
      {...props}
    />
  );
}

/**
 * What the two buttons share: a full-height, 28px-wide cell of the group, split from the value by a
 * hairline (the side is added per button). Hover is instant, because it fires constantly; only the
 * press moves, and it moves the icon (100ms), not the cell.
 */
const CELL =
  "h-full w-7 border-0 transition-none active:not-aria-[haspopup]:translate-y-0 active:bg-foreground/10 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:transition-transform [&_svg]:duration-100 active:[&_svg]:scale-85 border-input";

/**
 * The button that lowers the value by one `step`, and the one a pointer can hold to repeat. It is
 * not a tab stop (the primitive gives it `tabIndex={-1}`): keyboard users step with the arrow keys
 * in the input. It disables itself at `min`. The icon is a minus, replaceable through `children`.
 * It is a full-height cell of the group (28px, `Input`'s height), split from the value by a
 * hairline; its hover is instant, and a press shrinks the icon over 100ms. The invalid state is
 * the group's alone: the buttons keep their hairline and take no `aria-invalid`.
 */
function NumberStepperDecrement({
  className,
  children,
  "aria-label": ariaLabel = "Decrease",
  ...props
}: NumberFieldPrimitive.Decrement.Props) {
  return (
    <NumberFieldPrimitive.Decrement
      data-slot="number-stepper-decrement"
      aria-label={ariaLabel}
      render={<InputGroupButton size="icon-sm" />}
      className={cn(
        CELL,
        "rounded-s-[max(0px,var(--radius-control)-1px)] rounded-e-none border-e",
        className,
      )}
      {...props}
    >
      {children ?? <MinusIcon strokeWidth={2.25} className="pointer-events-none size-3.5" />}
    </NumberFieldPrimitive.Decrement>
  );
}

/**
 * The button that raises the value by one `step`, and the one a pointer can hold to repeat. It is
 * not a tab stop (the primitive gives it `tabIndex={-1}`): keyboard users step with the arrow keys
 * in the input. It disables itself at `max`. The icon is a plus, replaceable through `children`.
 * It is a full-height cell like the decrement, split from the value by a hairline. It sits last in
 * the group, so an inline-end `InputGroupAddon` (a unit) placed before it in the tree reads between
 * the value and the button.
 */
function NumberStepperIncrement({
  className,
  children,
  "aria-label": ariaLabel = "Increase",
  ...props
}: NumberFieldPrimitive.Increment.Props) {
  return (
    <NumberFieldPrimitive.Increment
      data-slot="number-stepper-increment"
      aria-label={ariaLabel}
      render={<InputGroupButton size="icon-sm" />}
      className={cn(
        CELL,
        "order-last rounded-s-none rounded-e-[max(0px,var(--radius-control)-1px)] border-s",
        className,
      )}
      {...props}
    >
      {children ?? <PlusIcon strokeWidth={2.25} className="pointer-events-none size-3.5" />}
    </NumberFieldPrimitive.Increment>
  );
}

export { NumberStepper, NumberStepperDecrement, NumberStepperIncrement, NumberStepperInput };
