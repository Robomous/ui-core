import { useRef, useState } from "react";
import { ResizeHandle } from "@robomous/ui-core";

const files = ["annotations.json", "frames.csv", "labels.txt", "readme.md"];

/** A detail pane beside a list. The handle sits on the pane's start edge: drag it, or focus it and use the arrows, Home, End and Enter. */
export default function Overview() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(240);

  return (
    <div ref={rowRef} className="flex h-64 w-full overflow-hidden rounded-lg border">
      <ul aria-label="Files" className="min-w-0 flex-1 overflow-auto p-5">
        {files.map((file) => (
          <li key={file} className="truncate py-1.5 font-mono text-sm">
            {file}
          </li>
        ))}
      </ul>
      <ResizeHandle
        controls="rh-overview-details"
        aria-label="Resize details"
        side="start"
        value={width}
        onValueChange={setWidth}
        min={160}
        max={() => (rowRef.current?.clientWidth ?? Infinity) - 160}
        resetValue={240}
      />
      <aside
        id="rh-overview-details"
        aria-label="Details"
        style={{ width }}
        className="flex shrink-0 flex-col gap-1 bg-muted/40 p-5"
      >
        <p className="font-medium">annotations.json</p>
        <p className="text-muted-foreground tabular-nums">This pane is {width} pixels wide.</p>
      </aside>
    </div>
  );
}
