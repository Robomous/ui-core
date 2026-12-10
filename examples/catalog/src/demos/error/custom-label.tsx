import { ErrorMessage } from "@robomous/ui-core";

/** `label` adds a visible lead-in, for a page where more than one operation can fail. */
export default function CustomLabel() {
  return (
    <div className="flex flex-col gap-3">
      <ErrorMessage label="Upload">report.pdf is larger than 10 MB.</ErrorMessage>
      <ErrorMessage label="Export">The batch is still running. Try again in a minute.</ErrorMessage>
    </div>
  );
}
