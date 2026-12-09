import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/** The reader types the resource's name to unlock the confirm button; the band names what cannot be undone. */
export default function Overview() {
  const [open, setOpen] = useState(false);

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Delete Project</Button>}
      title="Delete Project"
      description={
        <>
          <b>my-project</b> and everything in it will be permanently deleted.
        </>
      }
      irreversibleDescription="Deleting my-project cannot be undone."
      verificationPhrase="my-project"
      verificationLabel="project name"
      confirmLabel="Delete Project"
      onConfirm={() => setOpen(false)}
    />
  );
}
