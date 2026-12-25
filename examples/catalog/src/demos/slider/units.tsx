import { Slider } from "@robomous/ui-core";
import { useState } from "react";

const ROWS = [
  {
    id: "radius",
    label: "Corner radius",
    min: 0,
    max: 24,
    initial: 8,
    text: (v: number) => `${v} px`,
  },
  { id: "blur", label: "Blur", min: 0, max: 40, initial: 12, text: (v: number) => `${v} px` },
  {
    id: "gain",
    label: "Gain",
    min: -24,
    max: 12,
    initial: 3,
    text: (v: number) => `${v > 0 ? "+" : ""}${v} dB`,
  },
];

/**
 * Units `Intl.NumberFormat` has no name for, pixels and decibels, written by `valueText`: shown in
 * the row and announced as each thumb's `aria-valuetext`.
 */
export default function Units() {
  const [values, setValues] = useState(() =>
    Object.fromEntries(ROWS.map((row) => [row.id, [row.initial]])),
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {ROWS.map((row) => (
        <Slider
          key={row.id}
          label={row.label}
          min={row.min}
          max={row.max}
          value={values[row.id]}
          onValueChange={(next) => setValues((current) => ({ ...current, [row.id]: next }))}
          valueText={row.text}
        />
      ))}
    </div>
  );
}
