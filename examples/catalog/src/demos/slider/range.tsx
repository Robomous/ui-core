import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** Two values, two thumbs: the filled track between them is the selection. */
export default function Range() {
  const [range, setRange] = useState([20, 80]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-range-label">Range</Label>
        <span className="font-medium tabular-nums">
          {range[0]}–{range[1]}%
        </span>
      </div>
      <Slider
        aria-labelledby="slider-range-label"
        value={range}
        onValueChange={setRange}
        step={5}
        minStepsBetweenThumbs={2}
        format={{ style: "unit", unit: "percent" }}
      />
    </div>
  );
}
