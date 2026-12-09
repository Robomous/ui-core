import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";
import { useState } from "react";

const options = ["Option 1", "Option 2", "Option 3"];

/** One choice out of a few; the group is controlled with `value` and `onValueChange`. */
export default function Overview() {
  const [value, setValue] = useState(options[0]);

  return (
    <RadioGroup value={value} onValueChange={setValue} aria-label="Options">
      {options.map((option, index) => (
        <div key={option} className="flex items-center gap-2">
          <RadioGroupItem value={option} id={`rg-ov-${index}`} />
          <Label htmlFor={`rg-ov-${index}`}>{option}</Label>
        </div>
      ))}
    </RadioGroup>
  );
}
