import { useState } from "react";
import {
  Field,
  FieldError,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** The call site sets `data-invalid`, `aria-invalid` and `aria-describedby`; the group draws the ring and the text carries the reason. */
export default function Invalid() {
  const [quantity, setQuantity] = useState<number | null>(48);
  const invalid = quantity !== null && quantity > 32;

  return (
    <Field data-invalid={invalid} className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-invalid">Quantity</FieldLabel>
      <NumberStepper id="ns-invalid" value={quantity} onValueChange={setQuantity} min={1} max={64}>
        <NumberStepperDecrement aria-label="Decrease quantity" />
        <NumberStepperInput
          aria-invalid={invalid}
          aria-describedby={invalid ? "ns-invalid-error" : undefined}
        />
        <NumberStepperIncrement aria-label="Increase quantity" />
      </NumberStepper>
      {invalid && <FieldError id="ns-invalid-error">Enter a quantity of 32 or less.</FieldError>}
    </Field>
  );
}
