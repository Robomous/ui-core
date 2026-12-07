import { Progress } from "@robomous/ui-core";

/** `value` fills the bar by its share of `max`: 42 of 120 is 35%. */
export default function Overview() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span id="overview-label">Progress</span>
        <span className="text-muted-foreground tabular-nums">42 of 120</span>
      </div>
      <Progress value={42} max={120} aria-labelledby="overview-label" />
    </div>
  );
}
