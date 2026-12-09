import { Badge } from "@robomous/ui-core";
import { CircleCheckIcon, ClockIcon, TriangleAlertIcon } from "@robomous/ui-core/icons";

/** An icon backs the colour with a shape; `data-icon` tells the badge which side to pad. */
export default function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success">
        <CircleCheckIcon data-icon="inline-start" />
        Success
      </Badge>
      <Badge variant="warning">
        <TriangleAlertIcon data-icon="inline-start" />
        Warning
      </Badge>
      <Badge variant="quiet">
        <ClockIcon data-icon="inline-start" />
        Quiet
      </Badge>
    </div>
  );
}
