import { Field, FieldError, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** `data-invalid` on Field, `aria-invalid` on the control, and a FieldError (`role="alert"`) tied back with `aria-describedby`. Only the invalid field changes. */
export default function Invalid() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="f-name">Name</FieldLabel>
        <Input id="f-name" defaultValue="Alex Morgan" />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="f-email">Email</FieldLabel>
        <Input
          id="f-email"
          defaultValue="alex@example"
          aria-invalid
          aria-describedby="f-email-error"
        />
        <FieldError id="f-email-error">Enter a full address, like alex@example.com.</FieldError>
      </Field>
    </FieldGroup>
  );
}
