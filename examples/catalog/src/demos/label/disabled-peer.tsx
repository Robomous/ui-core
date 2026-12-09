import { Input, Label } from "@robomous/ui-core";

/** The control carries `peer` and comes first in the DOM, so its label dims with it; `flex-col-reverse` puts each label back on top. */
export default function DisabledPeer() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="flex flex-col-reverse gap-2">
        <Input id="lb-peer-enabled" defaultValue="Alex Morgan" className="peer" />
        <Label htmlFor="lb-peer-enabled">Enabled</Label>
      </div>
      <div className="flex flex-col-reverse gap-2">
        <Input id="lb-peer-disabled" defaultValue="Alex Morgan" disabled className="peer" />
        <Label htmlFor="lb-peer-disabled">Disabled</Label>
      </div>
    </div>
  );
}
