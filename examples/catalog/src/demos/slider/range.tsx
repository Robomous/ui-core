import { Slider } from "@robomous/ui-core";
import { useState } from "react";

/** Two values, two handles: the block between them is the range chosen, and the value reads "4–9". */
export default function Range() {
  const [span, setSpan] = useState([4, 9]);

  return (
    <div className="w-full max-w-sm">
      <Slider
        label="Columns"
        value={span}
        onValueChange={setSpan}
        min={1}
        max={12}
        minStepsBetweenThumbs={1}
      />
    </div>
  );
}
