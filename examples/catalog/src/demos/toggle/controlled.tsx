import { Toggle } from "@robomous/ui-core";
import { BellIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** `pressed` and `onPressedChange` let the Toggle drive other state. */
export default function Controlled() {
  const [watching, setWatching] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline" pressed={watching} onPressedChange={setWatching}>
        <BellIcon data-icon="inline-start" />
        Watch
      </Toggle>
      <span className="text-muted-foreground">
        {watching ? "You'll be notified of changes." : "You won't be notified."}
      </span>
    </div>
  );
}
