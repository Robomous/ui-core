import { Checkbox, Label } from "@robomous/ui-core";
import { useState } from "react";

const options = ["Option 1", "Option 2", "Option 3"];

/** A select-all reads `aria-checked="mixed"` while only some of its rows are chosen. */
export default function Indeterminate() {
  const [chosen, setChosen] = useState<string[]>([options[0]]);
  const all = chosen.length === options.length ? true : chosen.length > 0 ? "indeterminate" : false;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Checkbox
          id="select-all"
          checked={all}
          onCheckedChange={(checked) => setChosen(checked === true ? options : [])}
        />
        <Label htmlFor="select-all">Select all</Label>
      </div>
      <div className="flex flex-col gap-3 pl-6">
        {options.map((option, index) => (
          <div key={option} className="flex items-center gap-3">
            <Checkbox
              id={`select-${index}`}
              checked={chosen.includes(option)}
              onCheckedChange={(checked) =>
                setChosen((current) =>
                  checked === true ? [...current, option] : current.filter((id) => id !== option),
                )
              }
            />
            <Label htmlFor={`select-${index}`}>{option}</Label>
          </div>
        ))}
      </div>
    </div>
  );
}
