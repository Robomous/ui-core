import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const PERCENT = { style: "unit", unit: "percent" } as const;
const ROWS = [
  { id: "volume", label: "Volume", initial: 100 },
  { id: "brightness", label: "Brightness", initial: 69 },
  { id: "opacity", label: "Opacity", initial: 80 },
];

/** Three settings, one row each: the block shows how much, the number says exactly. */
export default function Settings() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(ROWS.map((row) => [row.id, [row.initial]])),
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {ROWS.map((row) => (
        <Slider
          key={row.id}
          label={row.label}
          value={values[row.id]}
          onValueChange={(next) => setValues((current) => ({ ...current, [row.id]: next }))}
          format={PERCENT}
        />
      ))}
    </div>
  );
}
