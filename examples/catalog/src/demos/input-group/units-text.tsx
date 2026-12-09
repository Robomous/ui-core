import {
  Field,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";

/** `InputGroupText` is plain, non-interactive copy: a unit after the value or a prefix before it. */
export default function UnitsText() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="ig-weight">Weight</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="ig-weight"
            type="number"
            defaultValue={20}
            className="tabular-nums"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="ig-site">Website</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="ig-site" placeholder="example.com" />
        </InputGroup>
      </Field>
    </FieldGroup>
  );
}
