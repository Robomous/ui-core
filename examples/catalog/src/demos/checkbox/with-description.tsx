import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@robomous/ui-core";

/** Inside a horizontal `Field`, the box aligns to the first line of a label with a description. */
export default function WithDescription() {
  return (
    <FieldGroup className="w-full max-w-sm gap-4">
      <Field orientation="horizontal">
        <Checkbox id="notify-email" defaultChecked aria-describedby="notify-email-hint" />
        <FieldContent>
          <FieldLabel htmlFor="notify-email">Email notifications</FieldLabel>
          <FieldDescription id="notify-email-hint">
            Get a message when something needs your attention, and a summary at the end of the week.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="notify-sms" aria-describedby="notify-sms-hint" />
        <FieldContent>
          <FieldLabel htmlFor="notify-sms">Text messages</FieldLabel>
          <FieldDescription id="notify-sms-hint">Only for urgent alerts.</FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  );
}
