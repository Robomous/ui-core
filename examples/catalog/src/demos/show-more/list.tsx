import { ShowMore, ShowMoreTrigger } from "@robomous/ui-core";
import { useState } from "react";

const items = Array.from({ length: 6 }, (_, index) => `Item ${index + 1}`);

/** Without `ShowMoreContent`, the trigger drives a list the caller slices itself. */
export default function List() {
  const [open, setOpen] = useState(false);
  const shown = open ? items : items.slice(0, 3);

  return (
    <ShowMore open={open} onOpenChange={setOpen} className="w-full max-w-md">
      <ul className="flex flex-col divide-y">
        {shown.map((item) => (
          <li key={item} className="py-2.5">
            {item}
          </li>
        ))}
      </ul>
      <ShowMoreTrigger moreLabel={`Show ${items.length - 3} more`} lessLabel="Show fewer" />
    </ShowMore>
  );
}
