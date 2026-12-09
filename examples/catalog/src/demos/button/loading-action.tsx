import { Button, Spinner } from "@robomous/ui-core";
import { useState } from "react";

/** The same state driven by a request: press to start it, the button settles when it ends. */
export default function LoadingAction() {
  const [pending, setPending] = useState(false);

  return (
    <Button
      className="min-w-32"
      disabled={pending}
      onClick={() => {
        setPending(true);
        setTimeout(() => setPending(false), 1800);
      }}
    >
      {pending ? <Spinner data-icon="inline-start" /> : null}
      {pending ? "Saving…" : "Save changes"}
    </Button>
  );
}
