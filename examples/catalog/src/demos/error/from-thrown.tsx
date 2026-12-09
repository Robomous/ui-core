import { Button, ErrorMessage } from "@robomous/ui-core";
import { useState } from "react";

async function save() {
  await new Promise((resolve) => setTimeout(resolve, 600));
  throw new Error("Couldn't save your changes. The server rejected the request.");
}

/** `error` accepts a thrown `Error` as is, so a catch block can hand it straight over. */
export default function FromThrown() {
  const [error, setError] = useState<Error | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setError(null);
          save().catch(setError);
        }}
      >
        Save changes
      </Button>
      {error ? <ErrorMessage error={error} /> : null}
    </div>
  );
}
