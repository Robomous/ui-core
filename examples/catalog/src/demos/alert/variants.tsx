import { Alert, AlertDescription, AlertTitle } from "@robomous/ui-core";
import {
  CalendarClockIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "@robomous/ui-core/icons";

/** A neutral default, then four status roles: each colours its icon and nothing else. */
export default function Variants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Alert>
        <CalendarClockIcon />
        <AlertTitle>Default</AlertTitle>
        <AlertDescription>A neutral notice with a muted icon.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Info</AlertTitle>
        <AlertDescription>Something worth knowing.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <CircleCheckIcon />
        <AlertTitle>Success</AlertTitle>
        <AlertDescription>Something finished as expected.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>Something needs attention soon.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Destructive</AlertTitle>
        <AlertDescription>Something failed and needs action.</AlertDescription>
      </Alert>
    </div>
  );
}
