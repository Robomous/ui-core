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
  const [workers, setWorkers] = useState<number | null>(48);
  const invalid = workers !== null && workers > 32;

  return (
    <Field data-invalid={invalid} className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-workers">Annotation workers</FieldLabel>
      <NumberStepper id="ns-workers" value={workers} onValueChange={setWorkers} min={1} max={64}>
        <NumberStepperDecrement aria-label="Fewer workers" />
        <NumberStepperInput
          aria-invalid={invalid}
          aria-describedby={invalid ? "ns-workers-error" : undefined}
        />
        <NumberStepperIncrement aria-label="More workers" />
      </NumberStepper>
      {invalid && (
        <FieldError id="ns-workers-error">The Starter plan allows up to 32 workers.</FieldError>
      )}
    </Field>
  );
}
