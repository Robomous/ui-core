import { Slider } from "@robomous/ui-core";
import { useState } from "react";

/**
 * One row is the whole control: the label names it, the block and its handle show where the value
 * sits, and the number at the end says it exactly, in `format`'s unit.
 */
export default function Overview() {
  const [volume, setVolume] = useState([60]);

  return (
    <div className="w-full max-w-sm">
      <Slider
        label="Volume"
        value={volume}
        onValueChange={setVolume}
        step={5}
        format={{ style: "unit", unit: "percent" }}
      />
    </div>
  );
}
