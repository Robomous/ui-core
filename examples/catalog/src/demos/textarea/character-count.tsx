import { useState } from "react";
import { Field, FieldDescription, FieldLabel, Textarea } from "@robomous/ui-core";

const LIMIT = 100;

/** A limit is `maxLength` on the control plus a live count beside the hint. */
export default function CharacterCount() {
  const [value, setValue] = useState(
    "A short summary of the change, written to be read in a list of many.",
  );
  const nearLimit = LIMIT - value.length <= 20;

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="ta-summary">Summary</FieldLabel>
      <Textarea
        id="ta-summary"
        value={value}
        maxLength={LIMIT}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Summarise the change."
        aria-describedby="ta-summary-hint"
      />
      <FieldDescription id="ta-summary-hint" className="flex justify-between gap-2">
        <span>Keep it short.</span>
        <span className={nearLimit ? "text-warning tabular-nums" : "tabular-nums"}>
          {value.length}/{LIMIT}
        </span>
      </FieldDescription>
    </Field>
  );
}
