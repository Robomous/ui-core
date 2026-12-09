import { ScrollArea, SortableList, SortableListHandle, SortableListItem } from "@robomous/ui-core";

const ITEMS = Array.from({ length: 24 }, (_, index) => {
  const n = String(index + 1).padStart(2, "0");
  return { id: n, name: `Item ${n}` };
});

/** Dragging near the top or bottom edge of a ScrollArea scrolls it. With `handle`, a finger on an item still scrolls the list. */
export default function LongList() {
  return (
    <ScrollArea aria-label="Scrollable items" className="h-64 w-full max-w-xs rounded-lg border">
      <SortableList aria-label="Items" handle className="p-2">
        {ITEMS.map(({ id, name }) => (
          <SortableListItem key={id} value={id}>
            <SortableListHandle aria-label={`Reorder ${name}`} />
            {name}
          </SortableListItem>
        ))}
      </SortableList>
    </ScrollArea>
  );
}
