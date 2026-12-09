import { Field, FieldDescription, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** A visible label and a description tied to the control with `aria-describedby`. */
export default function Default() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="in-username">Username</FieldLabel>
        <Input
          id="in-username"
          placeholder="alex-morgan"
          autoComplete="off"
          aria-describedby="in-username-hint"
        />
        <FieldDescription id="in-username-hint">Letters, numbers and hyphens.</FieldDescription>
      </Field>
    </FieldGroup>
  );
}
