import { useState } from "react";
import {
  Button,
  Field,
  FieldLabel,
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "@robomous/ui-core";

/** The value is `number | null`, and `null` is an empty field. `onValueChange` fires on every edit that parses; `onValueCommitted` once per step, or when Enter or blur settles a typed value. */
export default function Controlled() {
  const [value, setValue] = useState<number | null>(8);
  const [committed, setCommitted] = useState<number | null>(8);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Field>
        <FieldLabel htmlFor="ns-batch">Batch size</FieldLabel>
        <NumberStepper
          id="ns-batch"
          value={value}
          onValueChange={setValue}
          onValueCommitted={setCommitted}
          min={1}
          max={64}
        >
          <NumberStepperDecrement aria-label="Smaller batch" />
          <NumberStepperInput />
          <NumberStepperIncrement aria-label="Larger batch" />
        </NumberStepper>
      </Field>
      <p className="text-muted-foreground tabular-nums">
        Value: {value === null ? "empty" : value}. Applied:{" "}
        {committed === null ? "empty" : committed}.
      </p>
      <Button
        variant="outline"
        className="self-start"
        onClick={() => {
          setValue(8);
          setCommitted(8);
        }}
      >
        Reset to 8
      </Button>
    </div>
  );
}
