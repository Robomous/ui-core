import { Progress } from "@robomous/ui-core";

/** A caption, the overall percent in the header, and every stage named with its own share. */
export default function Overview() {
  return (
    <div className="w-full max-w-md">
      <Progress
        label="Processing batch 0412"
        value={58}
        stages={["Capture", "Detection", "Review", "Report"]}
      />
    </div>
  );
}
