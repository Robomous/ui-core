import { Label, RadioGroup, RadioGroupItem } from "@robomous/ui-core";

/** `disabled` on one `RadioGroupItem` removes just that option; its `Label` dims with it through `peer`. Put `disabled` on the `RadioGroup` to lock them all. */
export default function Disabled() {
  return (
    <div className="flex flex-wrap gap-12">
      <RadioGroup defaultValue="option-1" aria-label="One option disabled">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-1" id="rg-dis-1" />
          <Label htmlFor="rg-dis-1">Option 1</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-2" id="rg-dis-2" />
          <Label htmlFor="rg-dis-2">Option 2</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-3" id="rg-dis-3" disabled />
          <Label htmlFor="rg-dis-3">Option 3 (unavailable)</Label>
        </div>
      </RadioGroup>
      <RadioGroup defaultValue="option-2" disabled aria-label="Whole group disabled">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-1" id="rg-dis-all-1" />
          <Label htmlFor="rg-dis-all-1">Option 1</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-2" id="rg-dis-all-2" />
          <Label htmlFor="rg-dis-all-2">Option 2</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="option-3" id="rg-dis-all-3" />
          <Label htmlFor="rg-dis-all-3">Option 3</Label>
        </div>
      </RadioGroup>
    </div>
  );
}
