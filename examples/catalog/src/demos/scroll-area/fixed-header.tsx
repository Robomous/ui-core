import { ScrollArea, Separator } from "@robomous/ui-core";

const items = Array.from({ length: 20 }, (_, index) => `Item ${index + 1}`);

/** Keep what must stay visible outside the ScrollArea: a sibling above it never scrolls away. */
export default function FixedHeader() {
  return (
    <div className="flex w-56 flex-col rounded-lg border">
      <div className="flex items-baseline justify-between px-3 py-2">
        <span className="font-medium">Items</span>
        <span className="text-muted-foreground tabular-nums">{items.length} total</span>
      </div>
      <Separator />
      <ScrollArea aria-label="Items" className="h-48">
        <ul className="flex flex-col p-1">
          {items.map((item) => (
            <li key={item} className="rounded-md px-2 py-1.5">
              {item}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
