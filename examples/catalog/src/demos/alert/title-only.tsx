import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import { CircleCheckIcon } from "@robomous/ui-core/icons";

/** Not every part is required: a title alone for a one-line fact, a description alone for plain prose. */
export default function TitleOnly() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Alert variant="success">
        <CircleCheckIcon />
        <AlertTitle>Changes saved</AlertTitle>
      </Alert>
      <Alert>
        <AlertDescription>A description alone reads as a plain note.</AlertDescription>
      </Alert>
    </div>
  );
}
