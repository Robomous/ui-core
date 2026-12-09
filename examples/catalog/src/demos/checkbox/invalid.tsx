import { Checkbox, Field, FieldContent, FieldError, FieldLabel } from "@robomous/ui-core";
import { useState } from "react";

/** `aria-invalid` paints the destructive ring; the message is the call site's, as in any Field. */
export default function Invalid() {
  const [accepted, setAccepted] = useState(false);
  const invalid = !accepted;

  return (
    <Field orientation="horizontal" data-invalid={invalid || undefined} className="max-w-sm">
      <Checkbox
        id="accept-terms"
        checked={accepted}
        onCheckedChange={(checked) => setAccepted(checked === true)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? "accept-terms-error" : undefined}
      />
      <FieldContent>
        <FieldLabel htmlFor="accept-terms">Accept terms and conditions</FieldLabel>
        {invalid && <FieldError id="accept-terms-error">You must accept to continue.</FieldError>}
      </FieldContent>
    </Field>
  );
}
