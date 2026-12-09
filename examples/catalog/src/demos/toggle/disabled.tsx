import { Toggle } from "@robomous/ui-core";

/** A disabled Toggle keeps the state it had: off stays off, on stays on, and neither responds to a press. */
export default function Disabled() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" disabled>
        Off
      </Toggle>
      <Toggle variant="outline" defaultPressed disabled>
        On
      </Toggle>
    </div>
  );
}
