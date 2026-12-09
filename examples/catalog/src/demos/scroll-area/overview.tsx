import { ScrollArea } from "@robomous/ui-core";

const items = Array.from({ length: 20 }, (_, index) => `Item ${index + 1}`);

/** A box of fixed size; the viewport inside it scrolls whatever does not fit. */
export default function Overview() {
  return (
    <ScrollArea aria-label="Items" className="h-48 w-56 rounded-lg border">
      <ul className="flex flex-col gap-1 p-2">
        {items.map((item) => (
          <li key={item} className="px-2 py-1">
            {item}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
