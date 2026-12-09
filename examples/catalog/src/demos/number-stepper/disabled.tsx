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

/** Disabled drops the field and both buttons to half opacity. The unit stays at full contrast: it is text, and still has to be read. */
export default function Disabled() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-disabled">Weight</FieldLabel>
      <NumberStepper id="ns-disabled" defaultValue={12} min={1} max={30} disabled>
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
