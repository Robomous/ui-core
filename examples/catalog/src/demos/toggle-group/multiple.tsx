import { ToggleGroup, ToggleGroupItem } from "@robomous/ui-core";
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** `type="multiple"` keeps each segment independent, and its value is an array of the ones that are on. */
export default function Multiple() {
  const [styles, setStyles] = useState(["bold"]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        type="multiple"
        variant="outline"
        value={styles}
        onValueChange={setStyles}
        aria-label="Text style"
      >
        <ToggleGroupItem value="bold">
          <BoldIcon data-icon="inline-start" />
          Bold
        </ToggleGroupItem>
        <ToggleGroupItem value="italic">
          <ItalicIcon data-icon="inline-start" />
          Italic
        </ToggleGroupItem>
        <ToggleGroupItem value="underline">
          <UnderlineIcon data-icon="inline-start" />
          Underline
        </ToggleGroupItem>
      </ToggleGroup>
      <span className="text-muted-foreground">On: {styles.join(", ") || "none"}</span>
    </div>
  );
}
