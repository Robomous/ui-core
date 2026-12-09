import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** Exactly one option is active, so the empty value from pressing the active one is ignored. */
export default function Overview() {
  const [align, setAlign] = useState("left");

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={align}
      onValueChange={(next) => {
        if (next) setAlign(next);
      }}
      aria-label="Text alignment"
    >
      <ToggleGroupItem value="left">
        <AlignLeftIcon data-icon="inline-start" />
        Left
      </ToggleGroupItem>
      <ToggleGroupItem value="center">
        <AlignCenterIcon data-icon="inline-start" />
        Center
      </ToggleGroupItem>
      <ToggleGroupItem value="right">
        <AlignRightIcon data-icon="inline-start" />
        Right
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
