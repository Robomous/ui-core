import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

const SPEED = { style: "unit", unit: "meter-per-second", maximumFractionDigits: 1 } as const;
const PERCENT = { style: "unit", unit: "percent" } as const;

/** `format` and `locale` write the bubble, and the thumb's `aria-valuetext`, with Intl.NumberFormat. */
export default function Format() {
  const [speed, setSpeed] = useState([1.6]);
  const [reserve, setReserve] = useState([20]);
  const speedText = new Intl.NumberFormat("es-ES", SPEED).format(speed[0]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-8 pt-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label id="slider-format-speed-label">Top speed</Label>
          <span className="font-medium tabular-nums">{speedText}</span>
        </div>
        <Slider
          aria-labelledby="slider-format-speed-label"
          value={speed}
          onValueChange={setSpeed}
          min={0.2}
          max={3}
          step={0.1}
          locale="es-ES"
          format={SPEED}
        />
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label id="slider-format-reserve-label">Battery reserve</Label>
          <span className="font-medium tabular-nums">{reserve[0]}%</span>
        </div>
        <Slider
          aria-labelledby="slider-format-reserve-label"
          value={reserve}
          onValueChange={setReserve}
          step={5}
          locale="en-US"
          format={PERCENT}
        />
      </div>
    </div>
  );
}
