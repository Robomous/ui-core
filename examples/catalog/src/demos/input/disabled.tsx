import { Field, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** Disabled keeps the arrow cursor and drops the opacity; nothing responds to focus or input. */
export default function Disabled() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="in-editable">Editable</FieldLabel>
        <Input id="in-editable" defaultValue="Alex Morgan" />
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="in-disabled">Disabled</FieldLabel>
        <Input id="in-disabled" defaultValue="Alex Morgan" disabled />
      </Field>
    </FieldGroup>
  );
}
