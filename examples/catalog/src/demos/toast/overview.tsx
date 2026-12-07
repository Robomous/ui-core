import { Button, toast } from "@robomous/ui-core";

/** A confirmation of something the reader just did: a title that names it, then it leaves. */
export default function Overview() {
  return (
    <Button variant="outline" onClick={() => toast.success("Changes saved")}>
      Show toast
    </Button>
  );
}
