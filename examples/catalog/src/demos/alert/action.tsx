import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from "@robomous/ui-core";
import { TriangleAlertIcon } from "@robomous/ui-core/icons";

/** `AlertAction` sits top-right; the alert gains the padding to clear it on its own. */
export default function Action() {
  return (
    <Alert variant="warning" className="w-full max-w-md">
      <TriangleAlertIcon />
      <AlertTitle>Connection lost</AlertTitle>
      <AlertDescription>We could not reach the server.</AlertDescription>
      <AlertAction>
        <Button variant="secondary" size="sm">
          Retry
        </Button>
      </AlertAction>
    </Alert>
  );
}
