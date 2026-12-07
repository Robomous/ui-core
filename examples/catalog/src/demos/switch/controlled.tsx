import { Label, Switch } from "@robomous/ui-core";
import { useState } from "react";

/** Control the switch with `checked` and `onCheckedChange` when something else on screen follows it. */
export default function Controlled() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Label htmlFor="controlled-switch">Airplane mode</Label>
        <Switch id="controlled-switch" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <p className="text-muted-foreground">Airplane mode is {enabled ? "on" : "off"}.</p>
    </div>
  );
}
