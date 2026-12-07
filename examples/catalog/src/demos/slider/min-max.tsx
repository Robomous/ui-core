import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/** `min`, `max` and `step` bound the track; labelling the ends says what the extremes mean. */
export default function MinMax() {
  const [value, setValue] = useState([10]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-min-max-label">Quantity</Label>
        <span className="font-medium tabular-nums">{value[0]}</span>
      </div>
      <Slider
        aria-labelledby="slider-min-max-label"
        value={value}
        onValueChange={setValue}
        min={1}
        max={30}
        step={1}
      />
      <div className="flex justify-between text-muted-foreground">
        <span>1 (min)</span>
        <span>30 (max)</span>
      </div>
    </div>
  );
}
