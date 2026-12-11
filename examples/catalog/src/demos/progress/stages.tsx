import { Progress } from "@robomous/ui-core";

const STAGES = ["Capture", "Detection", "Review", "Report"];

/** Done stages take a check, the current one shows its own percent, the rest wait in muted ink. */
export default function Stages() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress label="Batch 0412" value={12} stages={STAGES} />
      <Progress label="Batch 0413" value={71} stages={STAGES} />
      <Progress label="Batch 0414" value={100} stages={STAGES} />
    </div>
  );
}
