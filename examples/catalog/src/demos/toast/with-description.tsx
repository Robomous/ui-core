import { Button, toast } from "@robomous/ui-core";

/** `description` adds a second line under the title, for detail that does not belong in the title itself. */
export default function WithDescription() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.error("Couldn't save changes", {
          description: "Check your connection and try again.",
        })
      }
    >
      Show toast
    </Button>
  );
}
