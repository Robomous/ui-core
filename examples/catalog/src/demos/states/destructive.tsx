import { Alert, AlertDescription, AlertTitle, Button } from "@robomous/ui-core";
import { CircleAlertIcon } from "@robomous/ui-core/icons";

/** Reversible stays outline; only the action that ends something wears destructive. A failure is reported by an Alert whose icon carries the role. */
export default function Destructive() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline">Archive</Button>
        <Button variant="destructive">Delete</Button>
      </div>
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Couldn't delete the item</AlertTitle>
        <AlertDescription>It is still in use. Try again when it is free.</AlertDescription>
      </Alert>
    </div>
  );
}
