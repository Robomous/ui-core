import { SortableList, SortableListItem } from "@robomous/ui-core";

const ITEMS = ["1", "2", "3", "4", "5"];

/** `orientation="horizontal"` lays the items in a row that wraps, and Left and Right move them. */
export default function Horizontal() {
  return (
    <SortableList aria-label="Items" orientation="horizontal" className="w-full max-w-md">
      {ITEMS.map((item) => (
        <SortableListItem key={item} value={item}>
          Item {item}
        </SortableListItem>
      ))}
    </SortableList>
  );
}
