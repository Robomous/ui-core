import { Checkbox, Input, Label } from "@robomous/ui-core";

/** A label can also wrap its control: no `id` or `htmlFor` to keep in step, and the whole block is the click target. */
export default function Wrapping() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Label className="flex-col items-start gap-2">
        Quantity
        <Input type="number" defaultValue={1} min={1} max={10} className="tabular-nums" />
      </Label>
      <Label>
        <Checkbox defaultChecked />
        Option 1
      </Label>
      <Label>
        <Checkbox />
        Option 2
      </Label>
    </div>
  );
}
