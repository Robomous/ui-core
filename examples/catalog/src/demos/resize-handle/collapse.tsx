import { useEffect, useRef, useState } from "react";
import { Button, ResizeHandle } from "@robomous/ui-core";
import { HistoryIcon, InfoIcon } from "@robomous/ui-core/icons";

const files = ["annotations.json", "frames.csv", "labels.txt", "readme.md"];

/** `collapsible` puts a round button at the head of the line: it collapses the details to a rail and brings them back at the width they had. Enter on the handle does the same. */
export default function Collapse() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(240);
  const [collapsed, setCollapsed] = useState(false);
  // A rail button that opens the panel leaves with the rail: focus goes to the handle instead.
  const [reopened, setReopened] = useState(false);
  useEffect(() => {
    if (!reopened) return;
    document.getElementById("rh-collapse-handle")?.focus();
    setReopened(false);
  }, [reopened]);
  const open = () => {
    setCollapsed(false);
    setReopened(true);
  };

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
        id="rh-collapse-handle"
        controls="rh-collapse-details"
        aria-label="Resize details"
        side="start"
        value={width}
        onValueChange={setWidth}
        min={160}
        max={() => (rowRef.current?.clientWidth ?? Infinity) - 160}
        resetValue={240}
        collapsible
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        collapseLabel="Collapse details"
        expandLabel="Expand details"
      />
      <aside
        id="rh-collapse-details"
        aria-label="Details"
        style={{ width: collapsed ? undefined : width }}
        className="flex shrink-0 flex-col gap-1 bg-muted/40 p-5 data-collapsed:w-12 data-collapsed:items-center data-collapsed:px-0"
        data-collapsed={collapsed ? "" : undefined}
      >
        {collapsed ? (
          <>
            <Button variant="ghost" size="icon" aria-label="Show file info" onClick={open}>
              <InfoIcon />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Show history" onClick={open}>
              <HistoryIcon />
            </Button>
          </>
        ) : (
          <>
            <p className="font-medium">annotations.json</p>
            <p className="text-muted-foreground tabular-nums">This pane is {width} pixels wide.</p>
          </>
        )}
      </aside>
    </div>
  );
}
