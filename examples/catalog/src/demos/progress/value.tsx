import { Progress } from "@robomous/ui-core";

/** `label` draws the caption, names the progressbar and brings the percent into the header. */
export default function Value() {
  return (
    <div className="w-full max-w-sm">
      <Progress label="Uploading" value={62} />
    </div>
  );
}
