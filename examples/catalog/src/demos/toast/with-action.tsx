import { Button, toast } from "@robomous/ui-core";

/** An action button on the toast itself, for the one place the reader will want to go next. */
export default function WithAction() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.success("Changes saved", {
          action: { label: "View", onClick: () => toast.info("Opening changes") },
        })
      }
    >
      Save changes
    </Button>
  );
}
