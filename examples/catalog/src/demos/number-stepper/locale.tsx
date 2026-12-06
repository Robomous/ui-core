import {
  Field,
  FieldDescription,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** `locale` decides how the text is read and shown: here a decimal comma and a dot for thousands. The value is still the number 1250.5. */
export default function Locale() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-payload">Nutzlast (kg)</FieldLabel>
      <NumberStepper
        id="ns-payload"
        locale="de-DE"
        defaultValue={1250.5}
        min={0}
        step={0.5}
        largeStep={50}
      >
        <NumberStepperDecrement aria-label="Weniger" />
        <NumberStepperInput aria-describedby="ns-payload-hint" />
        <NumberStepperIncrement aria-label="Mehr" />
      </NumberStepper>
      <FieldDescription id="ns-payload-hint">Type 1.250,5 or 1250,5.</FieldDescription>
    </Field>
  );
}
