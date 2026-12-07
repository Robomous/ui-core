import { ScrollArea } from "@robomous/ui-core";

const items = Array.from({ length: 24 }, (_, index) => `Item ${index + 1}`);

/** `fade="none"` gives the region hard edges instead of the fade. */
export default function NoFade() {
  return (
    <ScrollArea aria-label="Items" fade="none" className="h-48 w-56 rounded-lg border">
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
