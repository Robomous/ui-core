import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  RadioGroup,
  RadioGroupItem,
} from "@robomous/ui-core";
import { useState } from "react";

const plans = [
  { value: "basic", title: "Basic", description: "A short sentence about this option." },
  { value: "pro", title: "Pro", description: "A short sentence about this option." },
  { value: "team", title: "Team", description: "A short sentence about this option." },
];

/** A `FieldLabel` that wraps the whole `Field` becomes the card: it takes the border, the hover and the tint of the checked option. */
export default function Cards() {
  const [plan, setPlan] = useState("basic");

  return (
    <FieldSet className="w-full max-w-md">
      <FieldLegend variant="label">Plan</FieldLegend>
      <RadioGroup value={plan} onValueChange={setPlan}>
        {plans.map((p) => (
          <FieldLabel key={p.value} htmlFor={`rg-card-${p.value}`}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{p.title}</FieldTitle>
                <FieldDescription>{p.description}</FieldDescription>
              </FieldContent>
              <RadioGroupItem value={p.value} id={`rg-card-${p.value}`} />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
