import { Badge, Button, DestructiveActionModal, toast } from "@robomous/ui-core";
import { useState } from "react";

/** No `trigger`: a button of your own sets `open`, and focus returns to it when the modal closes, confirm included. */
export default function FromButton() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          edge-gateway <Badge variant="success">Online</Badge>
        </span>
        <span className="text-muted-foreground tabular-nums">Up 12 days · 6 robots connected</span>
      </div>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Restart
      </Button>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        title="Restart Gateway"
        description={
          <>
            The 6 robots on <b>edge-gateway</b> lose their connection for about a minute and
            reconnect on their own.
          </>
        }
        verificationPhrase="edge-gateway"
        verificationLabel="gateway name"
        confirmLabel="Restart Gateway"
        onConfirm={() => {
          setOpen(false);
          toast("edge-gateway restarting");
        }}
      />
    </div>
  );
}
