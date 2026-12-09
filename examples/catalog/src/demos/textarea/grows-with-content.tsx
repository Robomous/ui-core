import { useState } from "react";
import { Field, FieldDescription, FieldLabel, Textarea } from "@robomous/ui-core";

/** `field-sizing-content` grows the box with what is typed, instead of scrolling inside a fixed height. */
export default function GrowsWithContent() {
  const [value, setValue] = useState("First line\nSecond line\nThird line");
  const lines = value.split("\n").length;

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="ta-grow">Notes</FieldLabel>
      <Textarea
        id="ta-grow"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-describedby="ta-grow-hint"
      />
      <FieldDescription id="ta-grow-hint" className="flex justify-between gap-2">
        <span>Add lines and the box grows with them.</span>
        <span className="tabular-nums">
          {lines} {lines === 1 ? "line" : "lines"}
        </span>
      </FieldDescription>
    </Field>
  );
}
