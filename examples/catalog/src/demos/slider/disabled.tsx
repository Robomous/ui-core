import { Label, Slider } from "@robomous/ui-core";

/** Disabled: the thumb leaves the tab order and the whole control dims. */
export default function Disabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label id="slider-disabled-label">Volume</Label>
        <span className="font-medium tabular-nums">40%</span>
      </div>
      <Slider aria-labelledby="slider-disabled-label" defaultValue={[40]} disabled />
    </div>
  );
}
