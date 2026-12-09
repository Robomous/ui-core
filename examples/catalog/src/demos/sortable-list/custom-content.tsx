import { Badge, SortableList, SortableListItem } from "@robomous/ui-core";
import { FileIcon } from "@robomous/ui-core/icons";

const ITEMS = [
  { id: "1", name: "Item 1", badge: true },
  { id: "2", name: "Item 2" },
  { id: "3", name: "Item 3" },
];

/**
 * An item holds whatever describes it, such as an icon, text and a Badge, but no control of its own.
 * `itemLabel` gives it a short name to announce, instead of all of its text.
 */
export default function CustomContent() {
  return (
    <SortableList
      aria-label="Items"
      itemLabel={(value) => `Item ${value}`}
      className="w-full max-w-sm"
    >
      {ITEMS.map(({ id, name, badge }) => (
        <SortableListItem key={id} value={id} className="py-2">
          <FileIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate">{name}</span>
            <span className="text-xs text-muted-foreground">Description</span>
          </div>
          {badge ? <Badge variant="secondary">New</Badge> : null}
        </SortableListItem>
      ))}
    </SortableList>
  );
}
