import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";

const options = ["Option 1", "Option 2", "Option 3"];

/** `aria-invalid` on each item rings it in the destructive colour while the checked state still reads through; the `FieldError` below says why. */
export default function Invalid() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend variant="label">Choose one</FieldLegend>
      <RadioGroup defaultValue="option-1" aria-describedby="rg-invalid-error">
        {options.map((option, index) => (
          <Field key={option} orientation="horizontal">
            <RadioGroupItem value={`option-${index + 1}`} id={`rg-invalid-${index}`} aria-invalid />
            <FieldLabel htmlFor={`rg-invalid-${index}`}>{option}</FieldLabel>
          </Field>
        ))}
      </RadioGroup>
      <FieldError id="rg-invalid-error">Option 1 is not available for your account.</FieldError>
    </FieldSet>
  );
}
