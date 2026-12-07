import { Button, SortableList, SortableListHandle, SortableListItem } from "@robomous/ui-core";
import { XIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

/** With `handle`, the grip is what moves the item, so the item can hold its own buttons, like Remove. */
export default function Handle() {
  const [order, setOrder] = useState(["1", "2", "3", "4"]);
  const list = useRef<HTMLUListElement>(null);
  // Removing an item takes the focused button with it: hand focus to the grip
  // now in its place, or the last one.
  const [focusAt, setFocusAt] = useState<number | null>(null);
  useEffect(() => {
    if (focusAt === null) return;
    const grips = list.current?.querySelectorAll<HTMLElement>("[data-slot=sortable-list-handle]");
    (grips?.[Math.min(focusAt, grips.length - 1)] ?? list.current)?.focus();
    setFocusAt(null);
  }, [focusAt]);

  return (
    <SortableList
      ref={list}
      tabIndex={order.length ? undefined : -1}
      aria-label="Items"
      handle
      value={order}
      onValueChange={setOrder}
      className="w-full max-w-xs"
    >
      {order.map((key) => (
        <SortableListItem key={key} value={key}>
          <SortableListHandle aria-label={`Reorder Item ${key}`} />
          <span className="flex-1">Item {key}</span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Remove Item ${key}`}
            onClick={() => {
              setFocusAt(order.indexOf(key));
              setOrder((current) => current.filter((item) => item !== key));
            }}
          >
            <XIcon />
          </Button>
        </SortableListItem>
      ))}
    </SortableList>
  );
}
