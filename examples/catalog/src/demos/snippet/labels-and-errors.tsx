import { Snippet, toast } from "@robomous/ui-core";

/** `copyLabel` names each button by what it copies; `onCopyError` runs when the clipboard refused, so the reader is told. */
export default function LabelsAndErrors() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Snippet
        className="w-full"
        text="robomous login"
        copyLabel="Copy the login command"
        onCopyError={() => toast.error("Could not copy. Select the command and copy it by hand.")}
      />
      <Snippet
        className="w-full"
        text="robomous fleet status --site monterrey-dc-2"
        copyLabel="Copy the status command"
        onCopyError={() => toast.error("Could not copy. Select the command and copy it by hand.")}
      />
    </div>
  );
}
