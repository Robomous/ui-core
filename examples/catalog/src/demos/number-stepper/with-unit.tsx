import {
  Field,
  FieldLabel,
  InputGroupAddon,
  InputGroupText,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** A unit is a child, composed with `InputGroupAddon` and `InputGroupText`: copy beside the number, never part of what is typed. */
export default function WithUnit() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-unit">Weight</FieldLabel>
      <NumberStepper id="ns-unit" defaultValue={2.5} min={0} max={10} step={0.5} largeStep={1}>
        <NumberStepperDecrement aria-label="Decrease weight" />
        <NumberStepperInput />
        <InputGroupAddon align="inline-end">
          <InputGroupText>kg</InputGroupText>
        </InputGroupAddon>
        <NumberStepperIncrement aria-label="Increase weight" />
      </NumberStepper>
    </Field>
  );
}
