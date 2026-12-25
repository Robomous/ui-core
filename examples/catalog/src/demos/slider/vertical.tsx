import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const CHANNELS = [
  { id: "low", label: "Low", initial: 55 },
  { id: "mid", label: "Mid", initial: 30 },
  { id: "high", label: "High", initial: 70 },
];

/** Vertical: the label on top, the value at the foot, the block rising from the bottom; Up raises it. */
export default function Vertical() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(CHANNELS.map((channel) => [channel.id, [channel.initial]])),
  );

  return (
    <div className="flex h-48 gap-2">
      {CHANNELS.map((channel) => (
        <Slider
          key={channel.id}
          label={channel.label}
          orientation="vertical"
          value={values[channel.id]}
          onValueChange={(next) => setValues((current) => ({ ...current, [channel.id]: next }))}
        />
      ))}
    </div>
  );
}
