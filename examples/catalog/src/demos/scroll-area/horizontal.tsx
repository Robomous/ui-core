import { Badge, ScrollArea, ScrollBar } from "@robomous/ui-core";

const items = Array.from({ length: 16 }, (_, index) => `Item ${index + 1}`);

/** A horizontal ScrollBar tracks the viewport's x-axis; children must not shrink or they will wrap instead of overflowing. */
export default function Horizontal() {
  return (
    <ScrollArea aria-label="Items" fade="x" className="w-72 whitespace-nowrap">
      <div className="flex gap-2 pb-3">
        {items.map((item) => (
          <Badge key={item} variant="secondary" className="shrink-0">
            {item}
          </Badge>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
