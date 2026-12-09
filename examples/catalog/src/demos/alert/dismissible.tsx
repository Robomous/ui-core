import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from "@robomous/ui-core";
import { InfoIcon, XIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** A notice the reader can put away: the close button lives in `AlertAction`, the state in your component. */
export default function Dismissible() {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex min-h-20 w-full max-w-md flex-col items-center justify-center">
      {open ? (
        <Alert variant="info">
          <InfoIcon />
          <AlertTitle>New feature</AlertTitle>
          <AlertDescription>You can now pin items to the top of the list.</AlertDescription>
          <AlertAction>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Dismiss"
              onClick={() => setOpen(false)}
            >
              <XIcon />
            </Button>
          </AlertAction>
        </Alert>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          Show notice again
        </Button>
      )}
    </div>
  );
}
