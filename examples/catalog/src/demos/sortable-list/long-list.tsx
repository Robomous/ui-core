import { ScrollArea, SortableList, SortableListHandle, SortableListItem } from "@robomous/ui-core";

const FRAMES = Array.from({ length: 24 }, (_, index) => {
  const n = String(index * 30 + 120).padStart(5, "0");
  return { id: `f${n}`, name: `dock-a_${n}.jpg` };
});

/** Dragging near the top or bottom edge of a ScrollArea scrolls it. With `handle`, a finger on an item still scrolls the list. */
export default function LongList() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <p id="frame-order" className="font-medium">
        Annotation order · 24 frames
      </p>
      <ScrollArea aria-label="Frames" className="h-64 rounded-lg border">
        <SortableList aria-labelledby="frame-order" handle className="p-2">
          {FRAMES.map(({ id, name }) => (
            <SortableListItem key={id} value={id} className="font-mono text-xs">
              <SortableListHandle aria-label={`Reorder ${name}`} />
              {name}
            </SortableListItem>
          ))}
        </SortableList>
      </ScrollArea>
    </div>
  );
}
