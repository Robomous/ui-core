import { ResizeHandle } from "@robomous/ui-core";

/** A disabled handle keeps its line but takes no pointer and no focus, and says so with `aria-disabled`. */
export default function Disabled() {
  return (
    <div className="flex h-40 w-full overflow-hidden rounded-lg border">
      <div className="min-w-0 flex-1 p-5">
        <p className="font-medium">Preview</p>
        <p className="text-muted-foreground">The layout is locked while the export runs.</p>
      </div>
      <ResizeHandle
        controls="rh-disabled-details"
        aria-label="Resize details"
        side="start"
        disabled
        defaultValue={220}
        min={160}
        max={400}
      />
      <aside
        id="rh-disabled-details"
        aria-label="Details"
        style={{ width: 220 }}
        className="shrink-0 bg-muted/40 p-5"
      >
        <p className="font-medium">Details</p>
      </aside>
    </div>
  );
}
