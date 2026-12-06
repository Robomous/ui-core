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
      <FieldLabel htmlFor="ns-speed">Maximum speed</FieldLabel>
      <NumberStepper id="ns-speed" defaultValue={1.2} min={0} max={3} step={0.1} largeStep={0.5}>
        <NumberStepperDecrement aria-label="Slower" />
        <NumberStepperInput />
        <InputGroupAddon align="inline-end">
          <InputGroupText>m/s</InputGroupText>
        </InputGroupAddon>
        <NumberStepperIncrement aria-label="Faster" />
      </NumberStepper>
    </Field>
  );
}
