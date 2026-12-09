import { ErrorMessage, Field, FieldLabel, Input } from "@robomous/ui-core";

/** Under a control, tied to it with `aria-describedby` so the input announces it on focus. */
export default function InAField() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input id="email" defaultValue="alex.morgan" aria-invalid aria-describedby="email-error" />
      <ErrorMessage id="email-error">Enter a valid email address.</ErrorMessage>
    </Field>
  );
}
