import { Snippet } from "@robomous/ui-core";
import { useState } from "react";

/** `copyLabel` names the button by what it copies; `onCopyError` runs when the clipboard refused. */
export default function LabelsAndErrors() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Snippet
        className="w-full"
        text="npm install"
        copyLabel="Copy the install command"
        onCopyError={() => setFailed(true)}
      />
      {failed ? (
        <p className="text-destructive">Could not copy. Select the command and copy it by hand.</p>
      ) : null}
    </div>
  );
}
