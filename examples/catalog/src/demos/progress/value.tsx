import { Progress } from "@robomous/ui-core";

/** A single bar with a visible label and value; Progress has no label of its own. */
export default function Value() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span id="value-label">Uploading</span>
        <span className="text-muted-foreground tabular-nums">62%</span>
      </div>
      <Progress value={62} aria-labelledby="value-label" />
    </div>
  );
}
