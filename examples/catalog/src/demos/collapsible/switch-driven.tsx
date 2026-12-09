import { Collapsible, CollapsibleContent, Input, Label, Switch } from "@robomous/ui-core";
import { useState } from "react";

/** Controlled with `open`, so any control can drive it: here a Switch reveals the field it enables. */
export default function SwitchDriven() {
  const [enabled, setEnabled] = useState(false);

  return (
    <Collapsible
      open={enabled}
      onOpenChange={setEnabled}
      className="flex w-full max-w-sm flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="collapsible-notifications">Notifications</Label>
        <Switch id="collapsible-notifications" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <CollapsibleContent className="flex flex-col gap-2">
        <Label htmlFor="collapsible-email">Email</Label>
        <Input id="collapsible-email" type="email" placeholder="name@example.com" />
      </CollapsibleContent>
    </Collapsible>
  );
}
