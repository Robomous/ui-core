import { Checkbox, Input, Label } from "@robomous/ui-core";

/** A label tied to an input with `htmlFor`, and a label that wraps a checkbox. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="lb-ov-email">Email</Label>
        <Input id="lb-ov-email" type="email" placeholder="alex@example.com" />
      </div>
      <Label>
        <Checkbox defaultChecked />
        Send me updates
      </Label>
    </div>
  );
}
