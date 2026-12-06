import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  toast,
} from "@robomous/ui-core";
import { useState } from "react";

/** No `DialogTrigger`: a button sets `open`, and focus still returns to it however the dialog closes. */
export default function FromState() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-mono text-sm font-medium">pallet-detection</span>
        <span className="truncate text-muted-foreground tabular-nums">
          12 annotations not yet saved
        </span>
      </div>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Discard changes
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discard 12 annotations?</DialogTitle>
            <DialogDescription>
              They go back to the last saved version of pallet-detection. Saved annotations are not
              touched.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep editing</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                setOpen(false);
                toast("Changes discarded");
              }}
            >
              Discard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
