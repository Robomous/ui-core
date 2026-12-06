import {
  Field,
  FieldDescription,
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
      <FieldLabel htmlFor="ns-disabled">Sampling rate</FieldLabel>
      <NumberStepper id="ns-disabled" defaultValue={12} min={1} max={30} disabled>
        <NumberStepperDecrement aria-label="Lower the sampling rate" />
        <NumberStepperInput aria-describedby="ns-disabled-hint" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>fps</InputGroupText>
        </InputGroupAddon>
        <NumberStepperIncrement aria-label="Raise the sampling rate" />
      </NumberStepper>
      <FieldDescription id="ns-disabled-hint">
        Set by the camera profile on cam-02, Aisle 14.
      </FieldDescription>
    </Field>
  );
}
