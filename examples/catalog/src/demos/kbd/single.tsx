import { Kbd } from "@robomous/ui-core";

/** A real `<kbd>`, sized to sit inline with body text rather than as a boxed control. */
export default function Single() {
  return (
    <p className="text-muted-foreground">
      Press <Kbd>Enter</Kbd> to confirm or <Kbd>Esc</Kbd> to cancel.
    </p>
  );
}
