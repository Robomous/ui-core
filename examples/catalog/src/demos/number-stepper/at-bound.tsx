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
      <FieldLabel htmlFor="ns-grippers">Grippers per cell</FieldLabel>
      <NumberStepper id="ns-grippers" defaultValue={8} min={1} max={8}>
        <NumberStepperDecrement aria-label="Fewer grippers" />
        <NumberStepperInput aria-describedby="ns-grippers-hint" />
        <NumberStepperIncrement aria-label="More grippers" />
      </NumberStepper>
      <FieldDescription id="ns-grippers-hint">A cell holds at most 8.</FieldDescription>
    </Field>
  );
}
