import { Field, FieldDescription, FieldLabel, Input } from "@robomous/ui-core";

/** `readOnly` stays focusable and selectable, so the value can be copied; `disabled` cannot be. */
export default function ReadOnly() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="in-read-only">Account ID</FieldLabel>
      <Input
        id="in-read-only"
        readOnly
        value="acct-4821-0937"
        aria-describedby="in-read-only-hint"
      />
      <FieldDescription id="in-read-only-hint">Select the text to copy it.</FieldDescription>
    </Field>
  );
}
