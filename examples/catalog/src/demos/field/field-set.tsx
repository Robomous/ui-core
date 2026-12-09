import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input,
} from "@robomous/ui-core";

/** `FieldSet` and `FieldLegend` are a real `<fieldset>` and `<legend>`; `FieldGroup` spaces what is inside, and `FieldSeparator` splits it. */
export default function FieldSetComposition() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Profile</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="fs-first">First name</FieldLabel>
          <Input id="fs-first" defaultValue="Alex" />
        </Field>
        <Field>
          <FieldLabel htmlFor="fs-last">Last name</FieldLabel>
          <Input id="fs-last" defaultValue="Morgan" />
        </Field>
        <FieldSeparator>Contact</FieldSeparator>
        <Field>
          <FieldLabel htmlFor="fs-email">Email</FieldLabel>
          <Input id="fs-email" type="email" placeholder="alex@example.com" />
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
