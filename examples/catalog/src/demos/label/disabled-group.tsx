import { Input, Label } from "@robomous/ui-core";

/** When the label comes first, put `group` and `data-disabled="true"` on a shared parent and the label dims from there. */
export default function DisabledGroup() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="group flex flex-col gap-2">
        <Label htmlFor="lb-enabled">Enabled</Label>
        <Input id="lb-enabled" defaultValue="Alex Morgan" />
      </div>
      <div className="group flex flex-col gap-2" data-disabled="true">
        <Label htmlFor="lb-disabled">Disabled</Label>
        <Input id="lb-disabled" defaultValue="Alex Morgan" disabled />
      </div>
    </div>
  );
}
