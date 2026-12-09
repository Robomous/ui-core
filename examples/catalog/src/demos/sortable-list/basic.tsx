import { SortableList, SortableListItem } from "@robomous/ui-core";

/** Each item is a SortableListItem with a stable `value`. Drag one, or focus it and press Space, an arrow and Space. */
export default function Basic() {
  return (
    <SortableList aria-label="Items" className="w-full max-w-xs">
      <SortableListItem value="1">Item 1</SortableListItem>
      <SortableListItem value="2">Item 2</SortableListItem>
      <SortableListItem value="3">Item 3</SortableListItem>
      <SortableListItem value="4">Item 4</SortableListItem>
    </SortableList>
  );
}
