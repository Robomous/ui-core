import { SortableList, SortableListItem, type SortableListAnnouncement } from "@robomous/ui-core";
import { useState } from "react";

const SAY: Record<SortableListAnnouncement["type"], (a: SortableListAnnouncement) => string> = {
  grab: (a) => `Picked up ${a.label}, position ${a.position} of ${a.total}.`,
  move: (a) => `${a.label}, position ${a.position} of ${a.total}.`,
  drop: (a) => `Dropped ${a.label} at position ${a.position} of ${a.total}.`,
  cancel: (a) => `Moved ${a.label} back to position ${a.position} of ${a.total}.`,
};

/** Every step is announced. `announce` writes the sentence, here the same English the list says by default, shown as well as spoken. */
export default function Keyboard() {
  const [heard, setHeard] = useState("Focus an item and press Space.");

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <SortableList
        aria-label="Items"
        announce={(announcement) => {
          const sentence = SAY[announcement.type](announcement);
          setHeard(sentence);
          return sentence;
        }}
      >
        <SortableListItem value="1">Item 1</SortableListItem>
        <SortableListItem value="2">Item 2</SortableListItem>
        <SortableListItem value="3">Item 3</SortableListItem>
      </SortableList>
      <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground" aria-hidden>
        {heard}
      </p>
    </div>
  );
}
