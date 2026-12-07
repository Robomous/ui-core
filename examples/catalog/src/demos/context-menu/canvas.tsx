import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@robomous/ui-core";
import { MapPinIcon } from "@robomous/ui-core/icons";
import { useRef, useState } from "react";

/** The menu opens where the pointer was, so the trigger records that point first and the item reads it back. */
export default function Canvas() {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const point = useRef({ x: 0, y: 0 });

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ContextMenu>
        <ContextMenuTrigger
          className="flex h-36 items-center justify-center rounded-lg border border-dashed text-muted-foreground select-none"
          onContextMenu={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            point.current = {
              x: Math.round(event.clientX - rect.left),
              y: Math.round(event.clientY - rect.top),
            };
          }}
        >
          Right-click anywhere
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuItem onSelect={() => setPosition(point.current)}>
            <MapPinIcon />
            Show position
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="text-muted-foreground tabular-nums">
        {position ? `Clicked at ${position.x}, ${position.y}` : "No position yet"}
      </p>
    </div>
  );
}
