import {
  Button,
  DestructiveActionModal,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import { ChevronDownIcon, CopyIcon, Trash2Icon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A destructive item only opens the confirmation; the modal lives beside the menu, since the item unmounts on select. */
export default function Destructive() {
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            Actions
            <ChevronDownIcon data-icon="inline-end" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-44" align="start">
          <DropdownMenuItem>
            <CopyIcon />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DestructiveActionModal
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete File"
        description={
          <>
            <b>report.pdf</b> will be permanently deleted.
          </>
        }
        irreversibleDescription="Deleting report.pdf cannot be undone."
        verificationPhrase="report.pdf"
        verificationLabel="file name"
        confirmLabel="Delete File"
        onConfirm={() => setConfirming(false)}
      />
    </>
  );
}
