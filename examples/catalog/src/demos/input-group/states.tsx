import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";

/** Invalid turns the whole piece's line, and its focus ring, destructive; disabled fades the fill and the line and dims the control. */
export default function States() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field data-invalid>
        <FieldLabel htmlFor="ig-state-invalid">Site</FieldLabel>
        <InputGroup>
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id="ig-state-invalid"
            defaultValue="almacen norte"
            aria-invalid
            aria-describedby="ig-state-invalid-error"
          />
        </InputGroup>
        <FieldError id="ig-state-invalid-error">A host name has no spaces.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="ig-state-disabled">Site, locked</FieldLabel>
        <InputGroup>
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="ig-state-disabled" defaultValue="almacen-norte" disabled />
          <InputGroupAddon align="inline-end">
            <InputGroupButton disabled>Verify</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </FieldGroup>
  );
}
