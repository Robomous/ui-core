import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";
import { useState } from "react";

const sizes = ["Small", "Medium", "Large"];

/** The group is a grid; `flex` in `className` lays a short list of options out in a row. */
export default function Inline() {
  const [size, setSize] = useState("Medium");

  return (
    <div className="flex flex-col gap-3">
      <RadioGroup value={size} onValueChange={setSize} aria-label="Size" className="flex gap-6">
        {sizes.map((name) => (
          <div key={name} className="flex items-center gap-2">
            <RadioGroupItem value={name} id={`rg-size-${name}`} />
            <Label htmlFor={`rg-size-${name}`}>{name}</Label>
          </div>
        ))}
      </RadioGroup>
      <p className="text-muted-foreground">Selected: {size}</p>
    </div>
  );
}
