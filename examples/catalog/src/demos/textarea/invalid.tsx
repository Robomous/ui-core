import { useState } from "react";
import { Field, FieldError, FieldLabel, Textarea } from "@robomous/ui-core";

/** `aria-invalid` styles the invalid state; the error is tied to the control and clears once the rule is met. */
export default function Invalid() {
  const [reason, setReason] = useState("Too short.");
  const invalid = reason.trim().length < 20;

  return (
    <Field data-invalid={invalid} className="w-full max-w-sm">
      <FieldLabel htmlFor="ta-reason">Reason</FieldLabel>
      <Textarea
        id="ta-reason"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? "ta-reason-error" : undefined}
      />
      {invalid && <FieldError id="ta-reason-error">Enter at least 20 characters.</FieldError>}
    </Field>
  );
}
