import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import { CircleAlertIcon } from "@robomous/ui-core/icons";

/** An icon, a title that states the condition and a description with the next step. */
export default function Overview() {
  return (
    <Alert variant="destructive" className="w-full max-w-lg">
      <CircleAlertIcon />
      <AlertTitle>Sync failed</AlertTitle>
      <AlertDescription>
        Your changes were not saved. Check your connection and try again.
      </AlertDescription>
    </Alert>
  );
}
