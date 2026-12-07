import { Label, Slider } from "@robomous/ui-core";
import { useState } from "react";

const CHANNELS = [
  { id: "low", label: "Low", initial: 55 },
  { id: "mid", label: "Mid", initial: 30 },
  { id: "high", label: "High", initial: 70 },
];

/** `orientation="vertical"` fills the height it is given, so the parent sets it; Up raises the value. */
export default function Vertical() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(CHANNELS.map((channel) => [channel.id, [channel.initial]])),
  );

  return (
    <div className="flex gap-5">
      {CHANNELS.map((channel) => (
        <div key={channel.id} className="flex flex-col items-center gap-3">
          <span className="font-medium tabular-nums">{values[channel.id][0]}</span>
          <div className="h-40">
            <Slider
              aria-labelledby={`slider-${channel.id}-label`}
              orientation="vertical"
              value={values[channel.id]}
              onValueChange={(next) => setValues((current) => ({ ...current, [channel.id]: next }))}
            />
          </div>
          <Label id={`slider-${channel.id}-label`}>{channel.label}</Label>
        </div>
      ))}
    </div>
  );
}
