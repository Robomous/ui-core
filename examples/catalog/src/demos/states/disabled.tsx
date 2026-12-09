import {
  Button,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Switch,
} from "@robomous/ui-core";
import { useId } from "react";

/** Each disabled control keeps its label and says why it is unavailable; the enabled action beside them is the way forward. */
export default function Disabled() {
  const id = useId();
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
          <Input
            id={`${id}-name`}
            defaultValue="Alex Morgan"
            disabled
            aria-describedby={`${id}-name-hint`}
          />
          <FieldDescription id={`${id}-name-hint`}>
            Locked while the task is running.
          </FieldDescription>
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor={`${id}-notify`}>Notifications</FieldLabel>
            <FieldDescription id={`${id}-notify-hint`}>
              Set by your workspace policy.
            </FieldDescription>
          </FieldContent>
          <Switch
            id={`${id}-notify`}
            defaultChecked
            disabled
            aria-describedby={`${id}-notify-hint`}
          />
        </Field>
      </FieldGroup>
      <div className="flex gap-2">
        <Button variant="outline">Stop</Button>
        <Button disabled>Start</Button>
      </div>
    </div>
  );
}
