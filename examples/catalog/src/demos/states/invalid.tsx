import {
  Checkbox,
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";
import { useId } from "react";

/** `aria-invalid` paints the control, `data-invalid` the field, and a FieldError says what to do: the colour is never alone. */
export default function Invalid() {
  const id = useId();
  return (
    <FieldGroup className="w-full max-w-sm gap-5">
      <Field>
        <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
        <Input id={`${id}-name`} defaultValue="Alex Morgan" />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
        <Input
          id={`${id}-email`}
          defaultValue="alex.morgan"
          aria-invalid
          aria-describedby={`${id}-email-error`}
        />
        <FieldError id={`${id}-email-error`}>Enter a valid email address.</FieldError>
      </Field>
      <Field data-invalid orientation="horizontal">
        <Checkbox id={`${id}-terms`} aria-invalid aria-describedby={`${id}-terms-error`} />
        <FieldContent>
          <FieldLabel htmlFor={`${id}-terms`}>I accept the terms</FieldLabel>
          <FieldError id={`${id}-terms-error`}>Accept the terms to continue.</FieldError>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}
