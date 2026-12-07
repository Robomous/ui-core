import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/** No `trigger`: a button of your own sets `open`, and focus returns to it when the modal closes, confirm included. */
export default function FromButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Restart
      </Button>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        title="Restart Server"
        description={
          <>
            <b>my-server</b> is unavailable for about a minute while it restarts.
          </>
        }
        verificationPhrase="my-server"
        verificationLabel="server name"
        confirmLabel="Restart Server"
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}
