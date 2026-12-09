import { Field, FieldContent, FieldError, FieldLabel, Switch } from "@robomous/ui-core";

/** `aria-invalid` styles the destructive ring, as on every other control. */
export default function Invalid() {
  return (
    <Field orientation="horizontal" data-invalid className="max-w-sm">
      <FieldContent>
        <FieldLabel htmlFor="switch-invalid">Enable feature</FieldLabel>
        <FieldError id="switch-invalid-error">Finish setting up your account first.</FieldError>
      </FieldContent>
      <Switch id="switch-invalid" aria-invalid aria-describedby="switch-invalid-error" />
    </Field>
  );
}
