import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Switch,
} from "@robomous/ui-core";

/** Stacked fields with a description, and a horizontal field where the control sits at the end. */
export default function Overview() {
  return (
    <FieldGroup className="w-full max-w-md">
      <Field>
        <FieldLabel htmlFor="f-ov-name">Full name</FieldLabel>
        <Input
          id="f-ov-name"
          placeholder="Alex Morgan"
          autoComplete="off"
          aria-describedby="f-ov-name-hint"
        />
        <FieldDescription id="f-ov-name-hint">As it appears on your account.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="f-ov-updates">Email updates</FieldLabel>
          <FieldDescription id="f-ov-updates-hint">Send me product news.</FieldDescription>
        </FieldContent>
        <Switch id="f-ov-updates" defaultChecked aria-describedby="f-ov-updates-hint" />
      </Field>
    </FieldGroup>
  );
}
