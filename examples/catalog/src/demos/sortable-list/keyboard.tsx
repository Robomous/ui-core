import {
  Kbd,
  SortableList,
  SortableListItem,
  type SortableListAnnouncement,
} from "@robomous/ui-core";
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
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SortableList
        aria-label="Review queue"
        announce={(announcement) => {
          const sentence = SAY[announcement.type](announcement);
          setHeard(sentence);
          return sentence;
        }}
      >
        <SortableListItem value="b41">Batch 41 · dock A</SortableListItem>
        <SortableListItem value="b42">Batch 42 · dock B</SortableListItem>
        <SortableListItem value="b43">Batch 43 · yard</SortableListItem>
      </SortableList>
      <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground" aria-hidden>
        {heard}
      </p>
      <ul className="flex flex-col gap-1.5 text-xs text-muted-foreground">
        <li>
          <Kbd>Space</Kbd> picks the focused item up, and drops it.
        </li>
        <li>
          <Kbd>↑</Kbd> <Kbd>↓</Kbd> move it; <Kbd>Home</Kbd> <Kbd>End</Kbd> send it to either end.
        </li>
        <li>
          <Kbd>Esc</Kbd> puts it back where it was.
        </li>
      </ul>
    </div>
  );
}
