import { useEffect, useRef, useState } from "react";
import { ResizeHandle } from "@robomous/ui-core";

const STORAGE_KEY = "rh-demo-inspector-width";

/** The width survives a reload: read it once the page has mounted, and save it in `onValueCommit`, once per drag or key press rather than on every frame. */
export default function PersistWidth() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(280);

  // Storage is read after mounting, so the server and the first client render agree.
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(STORAGE_KEY));
      if (saved > 0) setWidth(saved);
    } catch {
      // Storage can be unavailable (a private window, blocked site data): keep the default.
    }
  }, []);

  return (
    <div ref={rowRef} className="flex h-56 w-full overflow-hidden rounded-lg border">
      <div className="min-w-0 flex-1 p-5">
        <p className="font-medium">Canvas</p>
        <p className="text-muted-foreground">Resize the inspector, then reload the page.</p>
      </div>
      <ResizeHandle
        controls="rh-persist-inspector"
        aria-label="Resize inspector"
        side="start"
        value={width}
        onValueChange={setWidth}
        onValueCommit={(next) => {
          try {
            window.localStorage.setItem(STORAGE_KEY, String(next));
          } catch {
            // Nothing to do: the width still applies for this visit.
          }
        }}
        min={200}
        max={() => (rowRef.current?.clientWidth ?? Infinity) - 200}
        resetValue={280}
      />
      <aside
        id="rh-persist-inspector"
        aria-label="Inspector"
        style={{ width }}
        className="shrink-0 bg-muted/40 p-5"
      >
        <p className="font-medium">Inspector</p>
        <p className="text-muted-foreground tabular-nums">{width} pixels</p>
      </aside>
    </div>
  );
}
