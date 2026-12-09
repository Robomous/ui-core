import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Switch,
} from "@robomous/ui-core";

/** Each row applies the moment it is flipped, so there is no Save button and each one is a switch. */
export default function Overview() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="overview-notifications">Notifications</FieldLabel>
          <FieldDescription id="overview-notifications-hint">
            Get a message when something needs your attention.
          </FieldDescription>
        </FieldContent>
        <Switch
          id="overview-notifications"
          defaultChecked
          aria-describedby="overview-notifications-hint"
        />
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="overview-digest">Weekly digest</FieldLabel>
          <FieldDescription id="overview-digest-hint">
            A summary sent every Monday.
          </FieldDescription>
        </FieldContent>
        <Switch id="overview-digest" aria-describedby="overview-digest-hint" />
      </Field>
    </FieldGroup>
  );
}
