import { SortableList, SortableListItem } from "@robomous/ui-core";

/** A disabled item stays where it is and the others move past it. `disabled` on the list holds every item. */
export default function Disabled() {
  return (
    <SortableList aria-label="Items" className="w-full max-w-xs">
      <SortableListItem value="1">Item 1</SortableListItem>
      <SortableListItem value="2">Item 2</SortableListItem>
      <SortableListItem value="3">Item 3</SortableListItem>
      <SortableListItem value="4" disabled>
        Disabled item
      </SortableListItem>
    </SortableList>
  );
}
