import { ScrollArea } from "@robomous/ui-core";

const items = Array.from({ length: 24 }, (_, index) => `Item ${index + 1}`);

/** Size the root with `h-*`; the content grows as tall as it needs to and the viewport scrolls it. */
export default function VerticalList() {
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
