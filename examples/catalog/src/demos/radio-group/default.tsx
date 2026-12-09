import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";

const options = [
  { value: "standard", label: "Standard", hint: "Arrives in 5 to 7 days." },
  { value: "express", label: "Express", hint: "Arrives in 2 days." },
  { value: "pickup", label: "Pickup", hint: "Ready in the store today." },
];

/** When each option needs an explanation, give it a `FieldDescription` and tie it to the item with `aria-describedby`; the `FieldSet` legend names the whole question. */
export default function Default() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend variant="label">Delivery</FieldLegend>
      <RadioGroup defaultValue="standard">
        {options.map((option) => (
          <Field key={option.value} orientation="horizontal">
            <RadioGroupItem
              value={option.value}
              id={`delivery-${option.value}`}
              aria-describedby={`delivery-${option.value}-hint`}
            />
            <FieldContent>
              <FieldLabel htmlFor={`delivery-${option.value}`}>{option.label}</FieldLabel>
              <FieldDescription id={`delivery-${option.value}-hint`}>
                {option.hint}
              </FieldDescription>
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
