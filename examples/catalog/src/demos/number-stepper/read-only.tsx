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
      <FieldLabel htmlFor="ns-read-only">Frames in this batch</FieldLabel>
      <NumberStepper id="ns-read-only" defaultValue={248} readOnly>
        <NumberStepperDecrement aria-label="Fewer frames" />
        <NumberStepperInput />
        <NumberStepperIncrement aria-label="More frames" />
      </NumberStepper>
    </Field>
  );
}
