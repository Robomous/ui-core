import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const SPEED = { style: "unit", unit: "meter-per-second", maximumFractionDigits: 1 } as const;
const PERCENT = { style: "unit", unit: "percent" } as const;

/** `format` and `locale` write the value, and the thumb's `aria-valuetext`, with Intl.NumberFormat. */
export default function Format() {
  const [speed, setSpeed] = useState([1.6]);
  const [reserve, setReserve] = useState([20]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Slider
        label="Top speed"
        value={speed}
        onValueChange={setSpeed}
        min={0.2}
        max={3}
        step={0.1}
        locale="es-ES"
        format={SPEED}
      />
      <Slider
        label="Battery reserve"
        value={reserve}
        onValueChange={setReserve}
        step={5}
        locale="en-US"
        format={PERCENT}
      />
    </div>
  );
}
