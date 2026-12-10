import { useRef, useState } from "react";
import { ResizeHandle } from "@robomous/ui-core";

/** `orientation="horizontal"` resizes a height, with Up and Down. The console sits after the handle, so `side="start"`. */
export default function Horizontal() {
  const columnRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(112);

  return (
    <div ref={columnRef} className="flex h-72 w-full flex-col overflow-hidden rounded-lg border">
      <div className="min-h-0 flex-1 p-5">
        <p className="font-medium">Editor</p>
        <p className="text-muted-foreground">The console below keeps the height you give it.</p>
      </div>
      <ResizeHandle
        orientation="horizontal"
        side="start"
        controls="rh-horizontal-console"
        aria-label="Resize console"
        value={height}
        onValueChange={setHeight}
        min={64}
        max={() => (columnRef.current?.clientHeight ?? Infinity) - 64}
        resetValue={112}
        getValueText={(size) => `${size} pixels tall`}
      />
      <section
        id="rh-horizontal-console"
        aria-label="Console"
        style={{ height }}
        className="shrink-0 overflow-auto bg-muted/40 p-5 font-mono text-sm"
      >
        <p>build finished in 1.2 s</p>
      </section>
    </div>
  );
}
