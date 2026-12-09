import { Button, SortableList, SortableListItem } from "@robomous/ui-core";
import { useState } from "react";

const INITIAL = ["1", "2", "3", "4"];

/** `value` and `onValueChange` put the order in your state, so the rest of the page can read it and reset it. */
export default function Controlled() {
  const [order, setOrder] = useState(INITIAL);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Button variant="outline" size="sm" className="self-start" onClick={() => setOrder(INITIAL)}>
        Reset
      </Button>
      <SortableList aria-label="Items" value={order} onValueChange={setOrder}>
        {order.map((key) => (
          <SortableListItem key={key} value={key}>
            Item {key}
          </SortableListItem>
        ))}
      </SortableList>
      <p className="text-muted-foreground">
        Order: {order.map((key) => `Item ${key}`).join(" › ")}
      </p>
    </div>
  );
}
