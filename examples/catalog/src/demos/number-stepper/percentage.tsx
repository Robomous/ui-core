import {
  Field,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** `format` takes `Intl.NumberFormatOptions`. The value stays a fraction (0.8) while the field shows 80%, so there is no factor to apply. */
export default function Percentage() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="ns-percent">Opacity</FieldLabel>
      <NumberStepper
        id="ns-percent"
        defaultValue={0.8}
        min={0}
        max={1}
        step={0.05}
        largeStep={0.1}
        format={{ style: "percent" }}
      >
        <NumberStepperDecrement aria-label="Decrease opacity" />
        <NumberStepperInput />
        <NumberStepperIncrement aria-label="Increase opacity" />
      </NumberStepper>
    </Field>
  );
}
