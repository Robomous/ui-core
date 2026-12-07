import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/**
 * `error` surfaces the failure under the input and keeps the modal open for a retry. Focus stays
 * in the modal while the request runs, and returns to the input when the failure arrives.
 */
export default function WithError() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function remove() {
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setError("Couldn't delete my-project. Try again.");
    }, 1200);
  }

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(null);
      }}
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
      loading={loading}
      error={error}
      onConfirm={remove}
    />
  );
}
