import { SortableList, SortableListItem } from "@robomous/ui-core";
import { LockIcon } from "@robomous/ui-core/icons";

/** A disabled item stays where it is and the others move past it. `disabled` on the list holds every item. */
export default function Disabled() {
  return (
    <SortableList aria-label="Export steps" className="w-full max-w-xs">
      <SortableListItem value="filter">Drop boxes under 0.5</SortableListItem>
      <SortableListItem value="merge">Merge overlapping boxes</SortableListItem>
      <SortableListItem value="rename">Rename classes</SortableListItem>
      <SortableListItem value="write" disabled>
        <span className="flex-1">Write COCO JSON</span>
        <LockIcon aria-hidden className="size-3.5 text-muted-foreground" />
      </SortableListItem>
    </SortableList>
  );
}
