import { Button, toast } from "@robomous/ui-core";

/** `cancel` and `action` together: a Dismiss and an Undo where the X would be, and no X. */
export default function Undo() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast("Item removed.", {
          cancel: { label: "Dismiss", onClick: () => {} },
          action: { label: "Undo", onClick: () => toast("Item restored") },
        })
      }
    >
      Remove
    </Button>
  );
}
