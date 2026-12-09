import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@robomous/ui-core";

/** A checked and an unchecked option; each choice waits for the form to be saved. */
export default function Overview() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field orientation="horizontal">
        <Checkbox id="overview-terms" defaultChecked aria-describedby="overview-terms-hint" />
        <FieldContent>
          <FieldLabel htmlFor="overview-terms">Accept terms and conditions</FieldLabel>
          <FieldDescription id="overview-terms-hint">
            You agree to the terms of service and the privacy policy.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="overview-updates" />
        <FieldLabel htmlFor="overview-updates">Send me product updates</FieldLabel>
      </Field>
    </FieldGroup>
  );
}
