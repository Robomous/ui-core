import { Button, toast } from "@robomous/ui-core";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "@robomous/ui-core/icons";

/** Four intents beyond a plain `toast()`: each supplies its own icon, and there is no `variant` prop to reach for instead. */
export default function Intents() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" onClick={() => toast.success("Changes saved")}>
        <CircleCheckIcon data-icon="inline-start" />
        toast.success
      </Button>
      <Button variant="outline" onClick={() => toast.info("A new version is available")}>
        <InfoIcon data-icon="inline-start" />
        toast.info
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Storage is almost full")}>
        <TriangleAlertIcon data-icon="inline-start" />
        toast.warning
      </Button>
      <Button variant="outline" onClick={() => toast.error("Couldn't save changes")}>
        <CircleAlertIcon data-icon="inline-start" />
        toast.error
      </Button>
    </div>
  );
}
