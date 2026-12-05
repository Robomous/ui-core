import { Button, SortableList, SortableListItem } from "@robomous/ui-core";
import { useState } from "react";

const CLASSES: Record<string, string> = {
  person: "person",
  forklift: "forklift",
  "pallet-jack": "pallet jack",
  pallet: "pallet",
  box: "box",
};
const INITIAL = ["person", "forklift", "pallet-jack", "pallet", "box"];

/** `value` and `onValueChange` put the order in your state, so the rest of the page can read it and reset it. */
export default function Controlled() {
  const [order, setOrder] = useState(INITIAL);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <div className="flex items-center justify-between">
        <p id="mask-precedence" className="font-medium">
          Mask precedence
        </p>
        <Button variant="ghost" size="sm" onClick={() => setOrder(INITIAL)}>
          Reset
        </Button>
      </div>
      <SortableList aria-labelledby="mask-precedence" value={order} onValueChange={setOrder}>
        {order.map((key) => (
          <SortableListItem key={key} value={key}>
            {CLASSES[key]}
          </SortableListItem>
        ))}
      </SortableList>
      <p className="text-muted-foreground">
        Where masks overlap, the export keeps{" "}
        <span className="text-foreground">{order.map((key) => CLASSES[key]).join(" › ")}</span>.
      </p>
    </div>
  );
}
