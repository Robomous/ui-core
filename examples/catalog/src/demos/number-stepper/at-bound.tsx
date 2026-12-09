import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** At `max` the increment button disables itself, and so does a press-and-hold that reaches it. The arrow keys stop there too. */
export default function AtBound() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-bound">Quantity</FieldLabel>
      <NumberStepper id="ns-bound" defaultValue={10} min={1} max={10}>
        <NumberStepperDecrement aria-label="Decrease quantity" />
        <NumberStepperInput aria-describedby="ns-bound-hint" />
        <NumberStepperIncrement aria-label="Increase quantity" />
      </NumberStepper>
      <FieldDescription id="ns-bound-hint">At most 10.</FieldDescription>
    </Field>
  );
}
