import {
  Button,
  SortableList,
  SortableListHandle,
  SortableListItem,
  SortableListRemove,
} from "@robomous/ui-core";
import { useState } from "react";

const INITIAL = ["1", "2", "3", "4"];

/**
 * With `handle`, the grip moves the item and a SortableListRemove removes it. The list is a grid:
 * one tab stop, the arrows between rows and between the grip and the ×, Delete to remove.
 */
export default function Handle() {
  const [order, setOrder] = useState(INITIAL);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <SortableList aria-label="Items" handle value={order} onValueChange={setOrder}>
        {order.map((key) => (
          <SortableListItem key={key} value={key}>
            <SortableListHandle aria-label={`Reorder Item ${key}`} />
            <span className="flex-1 truncate">Item {key}</span>
            <SortableListRemove
              aria-label={`Remove Item ${key}`}
              onClick={() => setOrder((current) => current.filter((item) => item !== key))}
            />
          </SortableListItem>
        ))}
      </SortableList>
      {order.length === 0 ? (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => setOrder(INITIAL)}
        >
          Restore items
        </Button>
      ) : null}
    </div>
  );
}
