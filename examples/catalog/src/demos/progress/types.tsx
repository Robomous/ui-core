import { Progress } from "@robomous/ui-core";

const STAGES = ["Capture", "Detection", "Review", "Report"];

/** One value, three drawings: a track, a cell per stage, and a ring for a row. */
export default function Types() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress type="bar" label="Bar" value={64} stages={STAGES} />
      <Progress type="segments" label="Segments" value={64} stages={STAGES} />
      <Progress type="circle" label="Circle" value={64} />
    </div>
  );
}
