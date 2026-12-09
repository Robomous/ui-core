import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@robomous/ui-core";

/** Disabled, checked and unchecked; the label and description dim with the box. */
export default function Disabled() {
  return (
    <FieldGroup className="w-full max-w-sm gap-4">
      <Field orientation="horizontal" data-disabled>
        <Checkbox id="disabled-off" disabled aria-describedby="disabled-off-hint" />
        <FieldContent>
          <FieldLabel htmlFor="disabled-off">Unchecked</FieldLabel>
          <FieldDescription id="disabled-off-hint">
            This option is not available on your plan.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal" data-disabled>
        <Checkbox id="disabled-on" disabled defaultChecked aria-describedby="disabled-on-hint" />
        <FieldContent>
          <FieldLabel htmlFor="disabled-on">Checked</FieldLabel>
          <FieldDescription id="disabled-on-hint">
            Required by your organization. Ask an admin to change it.
          </FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}
