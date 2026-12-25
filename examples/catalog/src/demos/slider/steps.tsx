import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const SIZES = ["XS", "S", "M", "L", "XL"];

/**
 * Twelve steps or fewer draw a dot each across the empty part of the trough; `stepLabels` names
 * each step, written and announced: "M", not "2".
 */
export default function Steps() {
  const [width, setWidth] = useState([3]);
  const [size, setSize] = useState([2]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Slider label="Width" value={width} onValueChange={setWidth} min={0} max={10} />
      <Slider
        label="Size"
        value={size}
        onValueChange={setSize}
        min={0}
        max={4}
        stepLabels={SIZES}
      />
    </div>
  );
}
