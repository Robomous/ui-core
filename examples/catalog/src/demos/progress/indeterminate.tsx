import { Progress } from "@robomous/ui-core";

const STAGES = ["Capture", "Detection", "Review", "Report"];

/** No value yet: each type loops, the header says so in words, and no stage is lit. */
export default function Indeterminate() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress type="bar" label="Bar" value={null} stages={STAGES} />
      <Progress type="segments" label="Segments" value={null} stages={STAGES} />
      <Progress type="circle" label="Circle" value={null} />
    </div>
  );
}
