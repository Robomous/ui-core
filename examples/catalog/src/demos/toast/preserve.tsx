import { Button, toast } from "@robomous/ui-core";

/** `duration: Infinity` keeps a toast until it is closed, for something the reader must act on. */
export default function Preserve() {
  return (
    <Button
      variant="outline"
      onClick={() => toast.warning("Your session is about to expire.", { duration: Infinity })}
    >
      Show persistent toast
    </Button>
  );
}
