import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** A bounded count the reader nudges or types. Arrow keys step by 5, Shift by 25; the buttons name what they change. */
export default function Overview() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-images">Images per job</FieldLabel>
      <NumberStepper id="ns-images" defaultValue={25} min={1} max={500} step={5} largeStep={25}>
        <NumberStepperDecrement aria-label="Fewer images per job" />
        <NumberStepperInput aria-describedby="ns-images-hint" />
        <NumberStepperIncrement aria-label="More images per job" />
      </NumberStepper>
      <FieldDescription id="ns-images-hint">Between 1 and 500, in steps of 5.</FieldDescription>
    </Field>
  );
}
