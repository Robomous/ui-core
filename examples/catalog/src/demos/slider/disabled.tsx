import { Slider } from "@robomous/ui-core";

/** Disabled: the thumb leaves the tab order and the whole row dims, its value still written. */
export default function Disabled() {
  return (
    <div className="w-full max-w-sm">
      <Slider
        label="Volume"
        defaultValue={[40]}
        format={{ style: "unit", unit: "percent" }}
        disabled
      />
    </div>
  );
}
