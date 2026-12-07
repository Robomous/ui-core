import { Button, toast } from "@robomous/ui-core";

function save() {
  return new Promise<string>((resolve) => setTimeout(() => resolve("Changes"), 1500));
}

/** `toast.promise` swaps a loading toast for a success or error one, decided by the promise it wraps. */
export default function ExportPromise() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.promise(save(), {
          loading: "Saving…",
          success: (name) => `${name} saved`,
          error: "Couldn't save changes",
        })
      }
    >
      Save
    </Button>
  );
}
