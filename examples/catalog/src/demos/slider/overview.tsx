import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

/**
 * A continuous value with a live readout: the thumb is the control, the number is the exact value.
 * While the thumb is dragged or focused, its bubble shows the value too, in `format`'s unit.
 */
export default function Overview() {
  const [volume, setVolume] = useState([60]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-volume-label">Volume</Label>
        <span className="text-muted-foreground tabular-nums">{volume[0]}%</span>
      </div>
      <Slider
        aria-labelledby="slider-volume-label"
        value={volume}
        onValueChange={setVolume}
        step={5}
        format={{ style: "unit", unit: "percent" }}
      />
    </div>
  );
}
