import { useRef } from "react";
import { ResizeHandle } from "@robomous/ui-core";

const folders = ["Inbox", "Datasets", "Models", "Exports", "Archive"];

/** A panel before the handle: `side="end"`. Uncontrolled, and the width is written to the panel's style directly, so nothing re-renders while dragging. */
export default function SideEnd() {
  const navRef = useRef<HTMLElement>(null);

  return (
    <div className="flex h-56 w-full overflow-hidden rounded-lg border">
      <nav
        ref={navRef}
        id="rh-side-end-folders"
        aria-label="Folders"
        style={{ width: 200 }}
        className="shrink-0 overflow-auto bg-muted/40 p-3"
      >
        <ul>
          {folders.map((folder) => (
            <li key={folder} className="truncate px-2 py-1.5">
              {folder}
            </li>
          ))}
        </ul>
      </nav>
      <ResizeHandle
        controls="rh-side-end-folders"
        aria-label="Resize folders"
        side="end"
        defaultValue={200}
        onValueChange={(next) => {
          if (navRef.current) navRef.current.style.width = `${next}px`;
        }}
        min={140}
        max={360}
      />
      <div className="min-w-0 flex-1 p-5">
        <p className="font-medium">Inbox</p>
        <p className="text-muted-foreground">Drag the edge to the right to widen the folders.</p>
      </div>
    </div>
  );
}
