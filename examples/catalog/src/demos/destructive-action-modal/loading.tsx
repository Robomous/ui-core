import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/** `loading` holds both buttons and spins on the primary while the request is in flight. */
export default function Loading() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  function revoke() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOpen(false);
    }, 1800);
  }

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Revoke API Key</Button>}
      title="Revoke API Key"
      description={
        <>
          Requests signed with <b>production</b> start failing at once.
        </>
      }
      irreversibleDescription="Revoking production cannot be undone."
      verificationPhrase="production"
      verificationLabel="key name"
      confirmLabel="Revoke API Key"
      loading={loading}
      onConfirm={revoke}
    />
  );
}
