import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";

/** A segment at the default 28px and at `size="lg"` (32px), and the whole piece's line destructive when the control is invalid. */
export default function Segments() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="ig-seg-default">Payload</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="ig-seg-default"
            inputMode="decimal"
            defaultValue="1200"
            className="tabular-nums"
          />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="ig-seg-lg">Payload, large</FieldLabel>
        <InputGroup size="lg">
          <InputGroupInput
            id="ig-seg-lg"
            inputMode="decimal"
            defaultValue="1200"
            className="tabular-nums"
          />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="ig-seg-invalid">Maximum payload</FieldLabel>
        <InputGroup size="lg">
          <InputGroupInput
            id="ig-seg-invalid"
            inputMode="decimal"
            defaultValue="1800"
            aria-invalid
            aria-describedby="ig-seg-invalid-error"
            className="tabular-nums"
          />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldError id="ig-seg-invalid-error">The Kiva K2 carries up to 1500 kg.</FieldError>
      </Field>
    </FieldGroup>
  );
}
