import { Button } from "@robomous/ui-core";

/** A secondary and a primary action side by side. */
export default function Overview() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline">Cancel</Button>
      <Button>Save changes</Button>
    </div>
  );
}
