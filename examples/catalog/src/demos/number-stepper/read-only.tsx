import {
  Field,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** Read only: the field takes focus and can be selected and copied, and the value does not change, by key or by button. */
export default function ReadOnly() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-read-only">Quantity</FieldLabel>
      <NumberStepper id="ns-read-only" defaultValue={248} readOnly>
        <NumberStepperDecrement aria-label="Decrease quantity" />
        <NumberStepperInput />
        <NumberStepperIncrement aria-label="Increase quantity" />
      </NumberStepper>
    </Field>
  );
}
