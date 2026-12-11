import { Button, DestructiveActionModal } from "@robomous/ui-core";
import { WarehouseIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** The resource is drawn as an object before the gate: its name, where it lives and what goes with it. The reader types the name to unlock the confirm button. */
export default function Overview() {
  const [open, setOpen] = useState(false);

  return (
    <DestructiveActionModal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Delete Project</Button>}
      title="Delete Project"
      description="The project and everything in it are deleted for everyone on the team."
      resource={{
        icon: <WarehouseIcon />,
        detail: "Warehouse North · Monterrey",
        environment: "prod",
        counts: [
          { label: "Robots", value: 12 },
          { label: "Flows", value: 34 },
          { label: "Telemetry", value: "30 d" },
        ],
      }}
      irreversibleDescription="Deleting a project cannot be undone."
      verificationPhrase="warehouse-north"
      verificationLabel="project name"
      confirmLabel="Delete Project"
      onConfirm={() => setOpen(false)}
    />
  );
}
