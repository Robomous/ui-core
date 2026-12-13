import { AsciiLoader } from "@robomous/ui-core";

/** A deploy transcript: finished lines are plain text, and each line still running carries a loader. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-md min-w-0 flex-col gap-1 rounded-lg bg-muted/50 p-3 font-mono text-xs/6">
      <p className="text-muted-foreground">$ robomous deploy warehouse-north</p>
      <p className="flex gap-2">
        <span className="text-muted-foreground">ok</span>
        <span className="min-w-0 flex-1 truncate">build warehouse-north@418</span>
        <span className="text-muted-foreground tabular-nums">41.2s</span>
      </p>
      <p className="flex gap-2">
        <span className="text-muted-foreground">ok</span>
        <span className="min-w-0 flex-1 truncate">tests · 212 of 212</span>
        <span className="text-muted-foreground tabular-nums">18.7s</span>
      </p>
      <p className="flex min-w-0">
        <AsciiLoader>Uploading image to zone-c</AsciiLoader>
      </p>
      <p className="flex min-w-0">
        <AsciiLoader variant="bar" value={74}>
          Inspection B-0412
        </AsciiLoader>
      </p>
      <p className="flex min-w-0">
        <AsciiLoader variant="bar">Waiting for AMR-07</AsciiLoader>
      </p>
    </div>
  );
}
