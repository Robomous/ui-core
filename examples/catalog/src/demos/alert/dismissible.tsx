import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from "@robomous/ui-core";
import { InfoIcon, XIcon } from "@robomous/ui-core/icons";
import { useEffect, useRef, useState } from "react";

/**
 * A notice the reader can put away: the close button lives in `AlertAction`, the state in your
 * component. The button that was pressed unmounts with the alert, so focus is moved to the one
 * that takes its place instead of falling back to the page.
 */
export default function Dismissible() {
  const [open, setOpen] = useState(true);
  const moved = useRef(false);
  const dismiss = useRef<HTMLButtonElement>(null);
  const restore = useRef<HTMLButtonElement>(null);

  // Only after the reader has pressed something: the demo must not take focus on load.
  useEffect(() => {
    if (!moved.current) return;
    (open ? dismiss : restore).current?.focus();
  }, [open]);

  return (
    <div className="flex min-h-20 w-full max-w-md flex-col items-center justify-center">
      {open ? (
        <Alert variant="info">
          <InfoIcon />
          <AlertTitle>New feature</AlertTitle>
          <AlertDescription>You can now pin items to the top of the list.</AlertDescription>
          <AlertAction>
            <Button
              ref={dismiss}
              variant="ghost"
              size="icon-xs"
              aria-label="Dismiss"
              onClick={() => {
                moved.current = true;
                setOpen(false);
              }}
            >
              <XIcon />
            </Button>
          </AlertAction>
        </Alert>
      ) : (
        <Button
          ref={restore}
          variant="outline"
          size="sm"
          onClick={() => {
            moved.current = true;
            setOpen(true);
          }}
        >
          Show notice again
        </Button>
      )}
    </div>
  );
}
