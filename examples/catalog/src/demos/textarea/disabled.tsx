import { Field, FieldLabel, Textarea } from "@robomous/ui-core";

/** Disabled keeps the arrow cursor and drops the opacity; nothing responds to focus or input. */
export default function Disabled() {
  return (
    <Field data-disabled className="w-full max-w-sm">
      <FieldLabel htmlFor="ta-disabled">Notes</FieldLabel>
      <Textarea id="ta-disabled" defaultValue="These notes are locked." disabled />
    </Field>
  );
}
