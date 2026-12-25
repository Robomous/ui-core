import { Field, FieldError, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** `aria-invalid` draws the destructive edge; `aria-describedby` reaches the thumb, which says why. */
export default function Invalid() {
  const [reserve, setReserve] = useState([5]);
  const invalid = reserve[0] < 10;

  return (
    <Field data-invalid={invalid || undefined} className="w-full max-w-sm">
      <Slider
        label="Battery reserve"
        value={reserve}
        onValueChange={setReserve}
        step={5}
        format={{ style: "unit", unit: "percent" }}
        aria-invalid={invalid}
        aria-describedby="slider-invalid-error"
      />
      <FieldError id="slider-invalid-error">
        {invalid ? "Keep at least 10% in reserve for the return trip." : null}
      </FieldError>
    </Field>
  );
}
