import { Button, SortableList, SortableListHandle, SortableListItem } from "@robomous/ui-core";
import { XIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

const STEPS: Record<string, string> = {
  decode: "Decode JPEG",
  resize: "Resize to 640 px",
  mosaic: "Mosaic",
  blur: "Motion blur",
};

/** With `handle`, the grip is what moves the item, so the item can hold its own buttons, like Remove. */
export default function Handle() {
  const [order, setOrder] = useState(Object.keys(STEPS));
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
      aria-label="Preprocessing steps"
      handle
      value={order}
      onValueChange={setOrder}
      className="w-full max-w-xs"
    >
      {order.map((key) => (
        <SortableListItem key={key} value={key}>
          <SortableListHandle aria-label={`Reorder ${STEPS[key]}`} />
          <span className="flex-1">{STEPS[key]}</span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Remove ${STEPS[key]}`}
            onClick={() => {
              setFocusAt(order.indexOf(key));
              setOrder((current) => current.filter((step) => step !== key));
            }}
          >
            <XIcon />
          </Button>
        </SortableListItem>
      ))}
    </SortableList>
  );
}
