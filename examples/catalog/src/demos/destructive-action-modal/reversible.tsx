import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { useState } from "react";

/** A reversible action keeps the typed gate and drops the band: the friction is still warranted. */
export default function Reversible() {
  const [open, setOpen] = useState(false);

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Pause Sync</Button>}
      title="Pause Sync"
      description="Syncing stops until you resume it from settings."
      verificationPhrase="pause sync"
      confirmLabel="Pause Sync"
      onConfirm={() => setOpen(false)}
    />
  );
}
