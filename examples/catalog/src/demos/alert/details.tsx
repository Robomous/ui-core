import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import { InfoIcon } from "@robomous/ui-core/icons";

/** A description can hold paragraphs and links; the alert spaces the paragraphs and underlines the links. */
export default function Details() {
  return (
    <Alert variant="info" className="w-full max-w-md">
      <InfoIcon />
      <AlertTitle>Your plan changes soon</AlertTitle>
      <AlertDescription>
        <p>The new pricing applies from the next billing cycle.</p>
        <p>
          Review what changes before then. <a href="#plans">Compare plans</a>
        </p>
      </AlertDescription>
    </Alert>
  );
}
